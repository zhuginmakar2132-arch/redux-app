"""Callback data, keyboards and the screen helper shared by all handlers."""
from __future__ import annotations

import contextlib
from html import escape

from aiogram.exceptions import TelegramBadRequest
from aiogram.filters.callback_data import CallbackData
from aiogram.types import CallbackQuery, InlineKeyboardButton as B, InlineKeyboardMarkup, Message
from aiogram.utils.keyboard import InlineKeyboardBuilder

from .db import User
from .premium import fmt_date, fmt_left


class Nav(CallbackData, prefix="nav"):
    to: str


class CatCb(CallbackData, prefix="cat"):
    key: str
    page: int = 0


class ModCb(CallbackData, prefix="mod"):
    id: int
    act: str = "view"  # view | get | like
    page: int = 0  # page in the category, or FROM_TOP / FROM_NEW


FROM_TOP, FROM_NEW = -1, -2


class BuildCb(CallbackData, prefix="bld"):
    act: str  # pick | skip | back | page | sum | jump | edit | finish | cancel | start
    val: int = 0


class SavedCb(CallbackData, prefix="sb"):
    id: int
    act: str = "view"  # view | get | del | delok


class PickCb(CallbackData, prefix="pk"):
    act: str
    val: str = ""


class BuyCb(CallbackData, prefix="buy"):
    days: int


class AdmCb(CallbackData, prefix="adm"):
    act: str
    val: str = ""


def kb(*rows: list[B]) -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(inline_keyboard=[list(r) for r in rows])


def btn(text: str, cb: CallbackData) -> B:
    return B(text=text, callback_data=cb.pack())


HOME = lambda: btn("🏠 Меню", Nav(to="menu"))  # noqa: E731


def premium_line(user: User, now: int) -> str:
    if user.premium(now):
        return f"💎 Премиум до {fmt_date(user.premium_until)} (осталось {fmt_left(user.premium_until, now)})"
    return "💎 Премиума нет"


def main_menu(user: User, now: int, price: int, is_admin: bool) -> tuple[str, InlineKeyboardMarkup]:
    name = escape(user.first_name or "игрок")
    text = (
        f"🎮 <b>Редуксы Majestic RP</b>\n\n"
        f"Привет, {name}! Здесь можно скачать редуксы из каталога, собрать свой и подобрать "
        f"настройки GTA V под свой ПК.\n\n{premium_line(user, now)}"
    )
    lock = "" if user.premium(now) else " 🔒"
    b = InlineKeyboardBuilder()
    b.row(btn("📦 Каталог редуксов", Nav(to="catalog")))
    b.row(btn("🔥 Топ", Nav(to="top")), btn("🆕 Новинки", Nav(to="new")))
    b.row(btn(f"🛠 Собрать свой редукс{lock}", Nav(to="builder")))
    b.row(btn(f"🎯 Подбор настроек под ПК{lock}", Nav(to="picker")))
    b.row(btn("💎 Премиум" if user.premium(now) else f"💎 Премиум · {price} ⭐", Nav(to="premium")),
          btn("👤 Профиль", Nav(to="profile")))
    b.row(btn("❓ Помощь", Nav(to="help")))
    if is_admin:
        b.row(btn("🛡 Админка", AdmCb(act="home")))
    return text, b.as_markup()


async def show(event: Message | CallbackQuery, text: str, markup: InlineKeyboardMarkup | None = None) -> Message | None:
    """Edit the screen in place when the user pressed a button, otherwise send a new message."""
    if isinstance(event, CallbackQuery):
        msg = event.message
        with contextlib.suppress(TelegramBadRequest):
            await event.answer()
        if isinstance(msg, Message) and msg.text is not None:
            try:
                return await msg.edit_text(text, reply_markup=markup, disable_web_page_preview=True)
            except TelegramBadRequest as e:
                if "message is not modified" in str(e):
                    return msg
        if isinstance(msg, Message):
            if msg.photo:  # a mod card with a screenshot: replace it, so cards do not pile up in the chat
                with contextlib.suppress(TelegramBadRequest):
                    await msg.delete()
            return await msg.answer(text, reply_markup=markup, disable_web_page_preview=True)
        return await event.bot.send_message(event.from_user.id, text, reply_markup=markup, disable_web_page_preview=True)
    return await event.answer(text, reply_markup=markup, disable_web_page_preview=True)
