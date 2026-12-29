"""Promo codes: free premium days for a code from a video. Admins create the codes in /admin."""
from __future__ import annotations

import re
import time

from aiogram import F, Router
from aiogram.filters import Command, CommandObject, CommandStart
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.types import CallbackQuery, Message

from ..db import Database
from ..premium import fmt_date, plural
from ..ui import HOME, Nav, btn, kb, show

router = Router(name="promo")
TRIES, PAUSE = 5, 600  # after 5 wrong codes the user waits 10 minutes, so codes cannot be guessed by brute force
_wrong: dict[int, list[float]] = {}

ERRORS = {
    "unknown": "Такого промокода нет. Проверь буквы и попробуй ещё раз.",
    "expired": "Этот промокод уже закончился.",
    "used": "Ты уже вводил этот промокод.",
    "full": "Промокод разобрали: лимит активаций закончился.",
}


class Promo(StatesGroup):
    code = State()


def clean_code(text: str) -> str | None:
    """Codes ignore case and treat Ё as Е."""
    code = text.strip().upper().replace("Ё", "Е")
    return code if re.fullmatch(r"[A-ZА-Я0-9_-]{3,24}", code) else None


async def redeem(message: Message, state: FSMContext, db: Database, text: str) -> None:
    uid, now = message.from_user.id, time.time()
    recent = [t for t in _wrong.get(uid, []) if now - t < PAUSE]
    if len(recent) >= TRIES:
        await state.clear()
        await message.answer("Слишком много неверных кодов. Попробуй через 10 минут.", reply_markup=kb([HOME()]))
        return
    code = clean_code(text)
    status, days, until = await db.redeem(code, uid) if code else ("unknown", 0, 0)
    if status == "unknown":
        _wrong[uid] = recent + [now]
        await message.answer(ERRORS[status], reply_markup=kb([HOME()]))
        return
    await state.clear()
    if status != "ok":
        await message.answer(ERRORS[status], reply_markup=kb([btn("💎 Премиум", Nav(to="premium"))], [HOME()]))
        return
    _wrong.pop(uid, None)
    await message.answer(
        f"🎉 <b>Промокод сработал!</b>\n\n+{days} {plural(days, 'день', 'дня', 'дней')} премиума, действует до "
        f"{fmt_date(until)}. Открыты конструктор и подбор настроек.",
        reply_markup=kb([btn("🛠 Собрать свой редукс", Nav(to="builder"))],
                        [btn("🎯 Подбор настроек под ПК", Nav(to="picker"))], [HOME()]))


async def ask(event, state: FSMContext) -> None:
    await state.clear()
    await state.set_state(Promo.code)
    await show(event, "🎟 <b>Промокод</b>\n\nПришли код сообщением. Большие и маленькие буквы не важны.", kb([HOME()]))


@router.message(CommandStart(deep_link=True, magic=F.args.startswith("promo_")))
async def cmd_start_promo(message: Message, command: CommandObject, state: FSMContext, db: Database) -> None:
    await redeem(message, state, db, command.args[6:])


@router.message(Command("promo"))
async def cmd_promo(message: Message, command: CommandObject, state: FSMContext, db: Database) -> None:
    if command.args:
        await redeem(message, state, db, command.args)
    else:
        await ask(message, state)


@router.callback_query(Nav.filter(F.to == "promo"))
async def cb_promo(cb: CallbackQuery, state: FSMContext) -> None:
    await ask(cb, state)


@router.message(Promo.code, F.text, ~F.text.startswith("/"))
async def on_code(message: Message, state: FSMContext, db: Database) -> None:
    await redeem(message, state, db, message.text)
