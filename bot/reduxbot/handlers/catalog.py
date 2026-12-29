"""Free catalog: categories, top and new mods, mod cards with screenshots, likes, share links and downloads."""
from __future__ import annotations

import contextlib
import time
from html import escape
from urllib.parse import quote

from aiogram import Bot, F, Router
from aiogram.exceptions import TelegramBadRequest
from aiogram.filters import CommandObject, CommandStart
from aiogram.fsm.context import FSMContext
from aiogram.types import CallbackQuery, InlineKeyboardButton, Message

from ..catalog import BY_KEY, CATEGORIES, WEIGHTS, cat_label
from ..config import Config
from ..db import Database, Mod, User
from ..ui import FROM_NEW, FROM_TOP, HOME, CatCb, ModCb, Nav, btn, kb, show
from .premium import paywall

router = Router(name="catalog")
PAGE = 8


def mod_card(m: Mod, downloads: int = 0) -> str:
    lines = [f"<b>{escape(m.title)}</b>", f"{cat_label(m.category)} · {WEIGHTS.get(m.weight, '')}"]
    if m.premium:
        lines[1] += " · 💎 премиум"
    if downloads:
        lines.append(f"📥 Скачали: {downloads}")
    if m.description:
        lines += ["", escape(m.description)]
    if m.install:
        lines += ["", f"🧰 <b>Установка:</b> {escape(m.install)}"]
    return "\n".join(lines)


@router.callback_query(Nav.filter(F.to == "catalog"))
async def cb_catalog(cb: CallbackQuery, db: Database) -> None:
    counts = await db.category_counts()
    rows = [[btn(f"{c.emoji} {c.title} · {counts.get(c.key, 0)}", CatCb(key=c.key))] for c in CATEGORIES]
    rows.append([btn("🔥 Топ", Nav(to="top")), btn("🆕 Новинки", Nav(to="new"))])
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


@router.callback_query(Nav.filter(F.to == "top"))
async def cb_top(cb: CallbackQuery, db: Database) -> None:
    top = await db.top_mods()
    rows = [[btn(f"{i}. {m.title} · ❤️ {likes} · 📥 {downs}", ModCb(id=m.id, page=FROM_TOP))]
            for i, (m, likes, downs) in enumerate(top, 1)]
    rows.append([btn("📦 Каталог", Nav(to="catalog")), HOME()])
    text = "🔥 <b>Топ редуксов</b>\n\n" + (
        "Место зависит от лайков, при равенстве от скачиваний. Лайк ставится в карточке мода." if top else
        "Пока никто не голосовал. Открой мод в каталоге и поставь ❤️, он появится здесь первым.")
    await show(cb, text, kb(*rows))


@router.callback_query(Nav.filter(F.to == "new"))
async def cb_new(cb: CallbackQuery, db: Database) -> None:
    mods = await db.new_mods()
    rows = [[btn(f"{'💎 ' if m.premium else ''}{m.title} {WEIGHTS[m.weight][:1]}", ModCb(id=m.id, page=FROM_NEW))]
            for m in mods]
    rows.append([btn("📦 Каталог", Nav(to="catalog")), HOME()])
    await show(cb, "🆕 <b>Новинки</b>\n\n" + ("Последние добавленные моды, свежие сверху." if mods else "Здесь пока пусто."),
               kb(*rows))


async def card_kb(bot: Bot, db: Database, m: Mod, uid: int, page: int):
    likes, _, liked = await db.mod_stats(m.id, uid)
    rows = []
    if m.file_id:
        rows.append([btn("📥 Скачать", ModCb(id=m.id, act="get", page=page))])
    elif m.url and not m.premium:
        rows.append([InlineKeyboardButton(text="🔗 Открыть ссылку", url=m.url)])
    elif m.url:
        rows.append([btn("🔗 Получить ссылку", ModCb(id=m.id, act="get", page=page))])
    link = f"https://t.me/{(await bot.me()).username}?start=mod_{m.id}"
    share = f"https://t.me/share/url?url={quote(link, safe='')}&text={quote(m.title)}"
    rows.append([btn(f"{'❤️' if liked else '🤍'} {likes}", ModCb(id=m.id, act="like", page=page)),
                 InlineKeyboardButton(text="↗️ Поделиться", url=share)])
    back = {FROM_TOP: Nav(to="top"), FROM_NEW: Nav(to="new")}.get(page) or CatCb(key=m.category, page=max(0, page))
    rows.append([btn("◀ Назад", back), HOME()])
    return kb(*rows)


async def show_mod(event: Message | CallbackQuery, bot: Bot, db: Database, m: Mod, uid: int, page: int = 0) -> None:
    text, markup = mod_card(m, (await db.mod_stats(m.id))[1]), await card_kb(bot, db, m, uid, page)
    if m.photo_id:
        try:
            await bot.send_photo(uid, m.photo_id, caption=text, reply_markup=markup)
        except TelegramBadRequest:  # a dead file_id must not make the mod impossible to open
            await show(event, text, markup)
            return
        if isinstance(event, CallbackQuery):
            with contextlib.suppress(TelegramBadRequest):
                await event.answer()
            if isinstance(event.message, Message):
                with contextlib.suppress(TelegramBadRequest):
                    await event.message.delete()
        return
    await show(event, text, markup)


@router.message(CommandStart(deep_link=True, magic=F.args.regexp(r"^mod_[0-9]{1,9}$")))
async def cmd_start_mod(message: Message, command: CommandObject, db: Database, bot: Bot, state: FSMContext) -> None:
    await state.clear()
    m = await db.get_mod(int(command.args[4:]))
    if not m:
        await message.answer("Этого мода больше нет. Посмотри другие:",
                             reply_markup=kb([btn("📦 Каталог редуксов", Nav(to="catalog"))], [HOME()]))
        return
    await show_mod(message, bot, db, m, message.from_user.id)


@router.callback_query(ModCb.filter(F.act == "view"))
async def cb_mod(cb: CallbackQuery, callback_data: ModCb, db: Database, bot: Bot) -> None:
    m = await db.get_mod(callback_data.id)
    if not m:
        await cb.answer("Мод удалён", show_alert=True)
        return
    await show_mod(cb, bot, db, m, cb.from_user.id, callback_data.page)


@router.callback_query(ModCb.filter(F.act == "like"))
async def cb_like(cb: CallbackQuery, callback_data: ModCb, db: Database, bot: Bot) -> None:
    m = await db.get_mod(callback_data.id)
    if not m:
        await cb.answer("Мод удалён", show_alert=True)
        return
    liked = await db.toggle_like(m.id, cb.from_user.id)
    await cb.answer("❤️ Лайк засчитан" if liked else "Лайк убран")
    if isinstance(cb.message, Message):
        with contextlib.suppress(TelegramBadRequest):
            await cb.message.edit_reply_markup(reply_markup=await card_kb(bot, db, m, cb.from_user.id, callback_data.page))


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
    if await send_mod(bot, user.id, m):
        await db.add_download(m.id, user.id)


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
