"""Screenshots, likes, top and new mods, share links and promo codes."""
import asyncio
import sqlite3
import time

import pytest
from aiogram.types import PhotoSize

from conftest import ADMIN, USER
from reduxbot.db import Database
from reduxbot.handlers import promo
from reduxbot.premium import DAY


@pytest.fixture(autouse=True)
def no_old_tries():
    promo._wrong.clear()


def photo(fid="PH"):
    return [PhotoSize(file_id=fid, file_unique_id=fid, width=100, height=100)]


async def test_old_database_gets_new_columns(tmp_path):
    path = tmp_path / "old.db"
    con = sqlite3.connect(path)
    con.execute("CREATE TABLE mods (id INTEGER PRIMARY KEY AUTOINCREMENT, category TEXT NOT NULL, title TEXT NOT NULL, "
                "description TEXT NOT NULL DEFAULT '', file_id TEXT, file_name TEXT, url TEXT, weight INTEGER NOT NULL DEFAULT 1, "
                "premium INTEGER NOT NULL DEFAULT 0, install TEXT NOT NULL DEFAULT '', example INTEGER NOT NULL DEFAULT 0, "
                "created_at INTEGER NOT NULL)")
    con.execute("INSERT INTO mods(category, title, file_id, created_at) VALUES('hud', 'Old', 'F', 1)")
    con.commit()
    con.close()
    for _ in range(2):  # the second start must not fail either
        db = Database(str(path))
        await db.connect()
        m = await db.get_mod(1)
        assert m.title == "Old" and m.file_id == "F" and m.photo_id is None
        await db.close()


async def test_card_with_screenshot_opens_and_closes(h):
    mid = await h.db.add_mod("graphics", "Sunset", "desc", file_id="F", photo_id="PH")
    await h.press(f"mod:{mid}:view:0")
    p = h.s.of("SendPhoto")[-1]
    assert p.photo == "PH" and "Sunset" in p.caption and len(h.s.of("DeleteMessage")) == 1
    await h.press(h.button("Назад"), photo=photo())
    assert len(h.s.of("DeleteMessage")) == 2 and "Графика" in h.s.last_text()


async def test_likes_downloads_and_top(h):
    a = await h.db.add_mod("graphics", "Alpha", file_id="FA")
    b = await h.db.add_mod("graphics", "Beta", file_id="FB")
    await h.press("nav:top")
    assert "никто не голосовал" in h.s.last_text()
    for _ in range(3):  # one person counts once
        await h.press(f"mod:{a}:get:0")
    assert await h.db.mod_stats(a) == (0, 1, False)
    await h.press(f"mod:{b}:like:0")
    assert h.button("❤️ 1")
    assert [m.title for m, _, _ in await h.db.top_mods()] == ["Beta", "Alpha"]
    await h.press("nav:top")
    await h.press(h.button("Beta"))
    assert h.button("Назад") == "nav:top"
    await h.press(f"mod:{b}:like:0")  # a second tap removes the like
    assert [m.title for m, _, _ in await h.db.top_mods()] == ["Alpha"]
    await h.press("nav:new")
    assert [x.text[:5] for x in h.buttons()][:2] == ["Beta ", "Alpha"]


async def test_locked_mod_is_not_counted_as_downloaded(h):
    mid = await h.db.add_mod("hud", "Locked", file_id="F", premium=True)
    await h.press(f"mod:{mid}:get:0")
    assert await h.db.mod_stats(mid) == (0, 0, False)


async def test_share_link_opens_the_mod(h):
    mid = await h.db.add_mod("graphics", "Shared", file_id="F")
    await h.press(f"mod:{mid}:view:0")
    url = next(x.url for x in h.buttons() if "Поделиться" in x.text)
    assert f"test_bot%3Fstart%3Dmod_{mid}" in url
    await h.send(f"/start mod_{mid}")
    assert "Shared" in h.s.last_text()
    await h.send("/start mod_99999")
    assert "больше нет" in h.s.last_text()


async def test_admin_adds_screenshot(h):
    await h.press("adm:addcat:hud", uid=ADMIN)
    for text in ("Shot", "-", "https://example.com/a.zip"):
        await h.send(text, uid=ADMIN)
    await h.press("adm:w:1", uid=ADMIN)
    await h.press("adm:p:0", uid=ADMIN)
    await h.send("-", uid=ADMIN)
    await h.send("что?", uid=ADMIN)
    assert "именно как фото" in h.s.last_text()
    await h.send(None, uid=ADMIN, photo=photo("NEW"))
    m = (await h.db.new_mods())[0]
    assert m.title == "Shot" and m.photo_id == "NEW"
    await h.press(f"adm:mod:{m.id}", uid=ADMIN)
    await h.press(h.button("Сменить скриншот"), uid=ADMIN)
    await h.send(None, uid=ADMIN, photo=photo("NEWER"))
    assert (await h.db.get_mod(m.id)).photo_id == "NEWER"
    await h.press(f"adm:photo:{m.id}", uid=USER)
    assert (await h.db.get_mod(m.id)).photo_id == "NEWER"


async def test_promo_from_admin_to_user(h):
    await h.press("adm:promonew:", uid=ADMIN)
    await h.send("ящер сто", uid=ADMIN)
    assert "Не понял" in h.s.last_text()
    await h.send("Ящёр 1 2 7", uid=ADMIN)
    assert "ЯЩЕР" in h.s.last_text()
    await h.press("nav:promo")
    await h.send("  ящер ")
    assert "сработал" in h.s.last_text()
    until = (await h.db.get_user(USER)).premium_until
    assert abs(until - time.time() - DAY) < 5
    await h.send("/promo ЯЩЕР")
    assert "уже вводил" in h.s.last_text() and (await h.db.get_user(USER)).premium_until == until
    await h.press("adm:promo:", uid=ADMIN)
    assert "1/2" in h.s.last_text()


async def test_promo_link_limit_and_expiry(h):
    now = int(time.time())
    await h.db.add_promo("EP1", 1, 1, now + DAY)
    await h.db.add_promo("OLD", 1, 9, now - 1)
    got = await asyncio.gather(*(h.db.redeem("EP1", uid) for uid in range(10, 15)))
    assert sorted(s for s, _, _ in got) == ["full"] * 4 + ["ok"]
    await h.send("/start promo_EP1")
    assert "разобрали" in h.s.last_text()
    await h.send("/start promo_OLD")
    assert "закончился" in h.s.last_text()
    assert not (await h.db.get_user(USER)).premium()


async def test_guessing_codes_is_stopped(h):
    await h.db.add_promo("REAL", 1, 9, int(time.time()) + DAY)
    for i in range(5):
        await h.send(f"/promo nope{i}")
    await h.send("/promo REAL")
    assert "Слишком много" in h.s.last_text() and not (await h.db.get_user(USER)).premium()


async def test_user_cannot_create_promo(h):
    await h.press("adm:promonew:")
    await h.send("HACK 365 100 7")
    assert not await h.db.promos()
