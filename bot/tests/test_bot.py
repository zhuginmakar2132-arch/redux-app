import time

from reduxbot.handlers.premium import make_payload
from reduxbot.premium import DAY
from reduxbot.scheduler import tick

from conftest import ADMIN, USER


async def test_start_shows_menu(h):
    await h.send("/start")
    assert "Редуксы Majestic RP" in h.s.last_text()
    labels = [b.text for b in h.buttons()]
    assert any("Каталог" in t for t in labels) and any("🔒" in t for t in labels)
    assert not any("Админка" in t for t in labels)


async def test_builder_and_picker_are_paywalled(h):
    await h.send("/start")
    await h.press(h.button("Собрать свой"))
    assert "входит в Премиум" in h.s.last_text()
    await h.press("nav:picker")
    assert "входит в Премиум" in h.s.last_text()


async def test_invoice_is_stars(h):
    await h.press("nav:premium")
    await h.press(h.button("Купить"))
    inv = h.s.of("SendInvoice")[-1]
    assert inv.currency == "XTR" and inv.prices[0].amount == 100
    assert inv.payload == make_payload(USER, 7, 100)
    assert inv.reply_markup.inline_keyboard[0][0].pay is True


async def test_precheckout_accepts_only_valid_orders(h):
    await h.precheckout(make_payload(USER, 7, 100), 100)
    assert h.s.of("AnswerPreCheckoutQuery")[-1].ok is True
    await h.precheckout(make_payload(USER, 7, 100), 1)
    assert h.s.of("AnswerPreCheckoutQuery")[-1].ok is False
    await h.precheckout(make_payload(USER + 1, 7, 100), 100)
    assert h.s.of("AnswerPreCheckoutQuery")[-1].ok is False


async def test_payment_grants_week_once_and_stacks(h):
    p = make_payload(USER, 7, 100)
    t0 = int(time.time())
    await h.pay(p, 100, "ch1")
    u = await h.db.get_user(USER)
    assert abs(u.premium_until - (t0 + 7 * DAY)) < 5
    assert "Премиум активирован" in h.s.last_text() or any("Премиум активирован" in t for t in h.s.texts())
    assert any(getattr(c, "chat_id", None) == ADMIN for c in h.s.of("SendMessage"))  # admin notified
    await h.pay(p, 100, "ch1")  # duplicate delivery
    assert (await h.db.get_user(USER)).premium_until == u.premium_until
    await h.pay(p, 100, "ch2")
    assert abs((await h.db.get_user(USER)).premium_until - (t0 + 14 * DAY)) < 5


async def _premium(h):
    await h.send("/start")
    await h.db.add_premium_days(USER, 7)


async def test_builder_full_flow(h):
    await _premium(h)
    mid = await h.db.add_mod("graphics", "Real Mod", "desc", file_id="FILE1", weight=1)
    await h.db.add_mod("sounds", "Sound Mod", file_id="FILE2")
    await h.press("nav:builder")
    assert "шаг 1 из 9" in h.s.last_text()
    await h.press(h.button("Real Mod"))
    assert "шаг 2" in h.s.last_text()
    for _ in range(2):  # weather, weapons
        await h.press(h.button("Пропустить"))
    await h.press(h.button("Sound Mod"))
    await h.press(h.button("К итогу"))
    assert "Real Mod" in h.s.last_text() and "Sound Mod" in h.s.last_text()
    await h.press(h.button("Получить сборку"))
    groups = h.s.of("SendMediaGroup")
    assert groups and {m.media for m in groups[-1].media} == {"FILE1", "FILE2"}
    assert "готова" in h.s.last_text()
    builds = await h.db.user_builds(USER)
    assert len(builds) == 1 and mid in builds[0].mod_ids
    # download again from saved builds
    await h.press(f"sb:{builds[0].id}:get")
    assert len(h.s.of("SendMediaGroup")) == 2


async def test_picker_full_flow(h):
    await _premium(h)
    await h.press("nav:picker")
    assert "Видеокарта" in h.s.last_text()
    await h.send("rtx 3060")
    assert "RTX 3060" in h.s.last_text()
    await h.press(h.button("Да"))
    assert "Процессор" in h.s.last_text()
    await h.send("i5-10400f")
    for step in ("16 ГБ", "SSD", "Компьютер", "1920×1080", "144", "Баланс"):
        await h.press(h.button(step))
    text = h.s.last_text()
    assert "Настройки GTA V под твой ПК" in text and "Качество текстур" in text and "Core i5-10400F" in text
    assert len(text) < 4096
    u = await h.db.get_user(USER)
    assert u.pc["gpu"] == "RTX 3060" and u.pc["hz"] == 144
    await h.press(h.button("Красота"))
    assert (await h.db.get_user(USER)).pc["goal"] == "quality"
    await h.press(h.button("Сохранить файлом"))
    assert h.s.of("SendDocument")
    # builder launched from the picker knows the weight limit
    await h.press(h.button("Собрать редукс под этот ПК"))
    assert "Твоему ПК подходят моды" in h.s.last_text()


async def test_picker_manual_buttons_and_command_escape(h):
    await _premium(h)
    await h.press("nav:picker")
    await h.press(h.button("AMD"))
    await h.press(h.button("RX 400"))
    await h.press(h.button("RX 580"))
    assert "Процессор" in h.s.last_text()
    await h.send("/menu")  # a command must leave the text step
    assert "Редуксы Majestic RP" in h.s.last_text()


async def test_admin_refund_and_access(h):
    await h.pay(make_payload(USER, 7, 100), 100, "chX")
    await h.send("/refund chX", uid=USER)  # not an admin
    assert not h.s.of("RefundStarPayment")
    await h.send("/start", uid=ADMIN)
    await h.send("/refund chX", uid=ADMIN)
    r = h.s.of("RefundStarPayment")[-1]
    assert r.user_id == USER and r.telegram_payment_charge_id == "chX"
    assert not (await h.db.get_user(USER)).premium()
    await h.send("/refund chX", uid=ADMIN)
    assert "уже возвращён" in h.s.last_text()
    assert (await h.db.stats())["stars"] == 0


async def test_admin_add_mod_wizard(h):
    await h.send("/admin", uid=ADMIN)
    assert "Админка" in h.s.last_text()
    await h.press("adm:add:", uid=ADMIN)
    await h.press("adm:addcat:crosshair", uid=ADMIN)
    await h.send("Neon dot", uid=ADMIN)
    await h.send("-", uid=ADMIN)
    await h.send("https://example.com/mod.zip", uid=ADMIN)
    await h.press("adm:w:1", uid=ADMIN)
    await h.press("adm:p:1", uid=ADMIN)
    await h.send("Распакуй в папку игры", uid=ADMIN)
    await h.send("-", uid=ADMIN)  # no screenshot
    mods = await h.db.mods_in("crosshair")
    m = next(m for m in mods if m.title == "Neon dot")
    assert m.premium and m.url == "https://example.com/mod.zip"
    assert m.install == "Распакуй в папку игры" and m.photo_id is None


async def test_admin_grant(h):
    await h.send("/start")
    await h.send("/grant @u2000 3", uid=ADMIN)
    assert (await h.db.get_user(USER)).premium()


async def test_scheduler_reminds_once_then_expires(h):
    await h.send("/start")
    now = int(time.time())
    await h.db.add_premium_days(USER, 1, now=now - 3600)  # ends in 23 h
    assert await tick(h.bot, h.db, h.cfg, now) == (1, 0)
    assert await tick(h.bot, h.db, h.cfg, now) == (0, 0)
    assert await tick(h.bot, h.db, h.cfg, now + DAY) == (0, 1)
    assert await tick(h.bot, h.db, h.cfg, now + DAY) == (0, 0)


async def test_free_catalog_and_premium_mod_lock(h):
    await h.send("/start")
    mid = await h.db.add_mod("hud", "Locked", file_id="F9", premium=True)
    await h.press("nav:catalog")
    assert "Каталог редуксов" in h.s.last_text()
    await h.press(f"mod:{mid}:get:0")
    assert "входит в Премиум" in h.s.last_text()
    await h.db.add_premium_days(USER, 7)
    await h.press(f"mod:{mid}:get:0")
    assert h.s.of("SendDocument")[-1].document == "F9"
