"""Free catalog: categories, mod cards and downloads."""
from __future__ import annotations

import time
from html import escape

from aiogram import Bot, F, Router
from aiogram.types import CallbackQuery, InlineKeyboardButton

from ..catalog import BY_KEY, CATEGORIES, WEIGHTS, cat_label
from ..config import Config
from ..db import Database, Mod, User
from ..ui import HOME, CatCb, ModCb, Nav, btn, kb, show
from .premium import paywall

router = Router(name="catalog")
PAGE = 8


def mod_card(m: Mod) -> str:
    lines = [f"<b>{escape(m.title)}</b>", f"{cat_label(m.category)} · {WEIGHTS.get(m.weight, '')}"]
    if m.premium:
        lines[1] += " · 💎 премиум"
    if m.description:
        lines += ["", escape(m.description)]
    if m.install:
        lines += ["", f"🧰 <b>Установка:</b> {escape(m.install)}"]
    return "\n".join(lines)


@router.callback_query(Nav.filter(F.to == "catalog"))
async def cb_catalog(cb: CallbackQuery, db: Database) -> None:
    counts = await db.category_counts()
    rows = [[btn(f"{c.emoji} {c.title} · {counts.get(c.key, 0)}", CatCb(key=c.key))] for c in CATEGORIES]
    rows.append([HOME()])
    total = sum(counts.values())
    await show(cb, f"📦 <b>Каталог редуксов</b>\n\nВсего модов: {total}. Выбери категорию.", kb(*rows))


@router.callback_query(CatCb.filter())
async def cb_category(cb: CallbackQuery, callback_data: CatCb, db: Database) -> None:
    cat = BY_KEY.get(callback_data.key)
    if not cat:
        await cb.answer("Категория не найдена", show_alert=True)
        return
    mods = await db.mods_in(cat.key)
    page = max(0, min(callback_data.page, (len(mods) - 1) // PAGE if mods else 0))
    chunk = mods[page * PAGE:(page + 1) * PAGE]
    rows = [[btn(f"{'💎 ' if m.premium else ''}{m.title} {WEIGHTS[m.weight][:1]}", ModCb(id=m.id, page=page))]
            for m in chunk]
    nav = []
    if page > 0:
        nav.append(btn("◀", CatCb(key=cat.key, page=page - 1)))
    if (page + 1) * PAGE < len(mods):
        nav.append(btn("▶", CatCb(key=cat.key, page=page + 1)))
    if nav:
        rows.append(nav)
    rows.append([btn("◀ Категории", Nav(to="catalog")), HOME()])
    body = f"{cat.emoji} <b>{cat.title}</b>\n{cat.hint}\n\n"
    body += "🟢 лёгкий · 🟡 средний · 🔴 тяжёлый для ПК" if mods else "Здесь пока пусто."
    await show(cb, body, kb(*rows))


@router.callback_query(ModCb.filter(F.act == "view"))
async def cb_mod(cb: CallbackQuery, callback_data: ModCb, db: Database) -> None:
    m = await db.get_mod(callback_data.id)
    if not m:
        await cb.answer("Мод удалён", show_alert=True)
        return
    rows = []
    if m.file_id:
        rows.append([btn("📥 Скачать", ModCb(id=m.id, act="get", page=callback_data.page))])
    elif m.url and not m.premium:
        rows.append([InlineKeyboardButton(text="🔗 Открыть ссылку", url=m.url)])
    elif m.url:
        rows.append([btn("🔗 Получить ссылку", ModCb(id=m.id, act="get", page=callback_data.page))])
    rows.append([btn("◀ Назад", CatCb(key=m.category, page=callback_data.page)), HOME()])
    await show(cb, mod_card(m), kb(*rows))


@router.callback_query(ModCb.filter(F.act == "get"))
async def cb_get(cb: CallbackQuery, callback_data: ModCb, db: Database, user: User, cfg: Config, bot: Bot) -> None:
    m = await db.get_mod(callback_data.id)
    if not m:
        await cb.answer("Мод удалён", show_alert=True)
        return
    if m.premium and not user.premium(int(time.time())):
        await paywall(cb, user, cfg, "Этот мод")
        return
    await cb.answer("Отправляю…")
    await send_mod(bot, user.id, m)


async def send_mod(bot: Bot, chat_id: int, m: Mod) -> bool:
    """Send one mod as a file or a link. Returns False if it has neither."""
    caption = f"<b>{escape(m.title)}</b>"
    if m.install:
        caption += f"\n🧰 {escape(m.install)}"
    if m.file_id:
        await bot.send_document(chat_id, m.file_id, caption=caption[:1024])
        return True
    if m.url:
        await bot.send_message(chat_id, caption, reply_markup=kb([InlineKeyboardButton(text="🔗 Скачать", url=m.url)]))
        return True
    return False
