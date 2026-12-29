"""Dispatcher assembly, kept separate from __main__ so tests can build the same bot."""
from __future__ import annotations

import logging

from aiogram import Dispatcher, F, Router
from aiogram.fsm.storage.memory import MemoryStorage
from aiogram.types import CallbackQuery, ErrorEvent

from .config import Config
from .db import Database
from .handlers import admin, builder, catalog, common, picker, premium, promo
from .middlewares import ContextMiddleware

log = logging.getLogger(__name__)


def build_dispatcher(db: Database, cfg: Config) -> Dispatcher:
    dp = Dispatcher(storage=MemoryStorage())
    dp.update.outer_middleware(ContextMiddleware(db, cfg))
    # The bot serves private chats only. In a group, /admin would print revenue to the room and
    # buttons would open personal flows for anyone who taps them, so those updates are dropped here.
    dp.message.filter(F.chat.type == "private")
    dp.callback_query.filter(F.message.chat.type == "private")
    dp.include_routers(admin.router, premium.router, promo.router, picker.router, builder.router, catalog.router, common.router)

    fallback = Router(name="fallback")

    @fallback.callback_query()
    async def stale_button(cb: CallbackQuery) -> None:
        await cb.answer("Кнопка устарела. Открой /menu", show_alert=True)

    @fallback.message(F.chat.type == "private", F.text)
    async def unknown(message) -> None:
        await message.answer("Не понял 🙂 Открой меню: /menu")

    dp.include_router(fallback)

    @dp.errors()
    async def on_error(event: ErrorEvent) -> bool:
        log.exception("update failed: %s", event.exception, exc_info=event.exception)
        upd = event.update
        try:
            if upd.callback_query:
                await upd.callback_query.answer("Что-то пошло не так, попробуй ещё раз", show_alert=True)
            elif upd.message:
                await upd.message.answer("Что-то пошло не так. Попробуй ещё раз или открой /menu")
        except Exception:
            pass
        return True

    return dp
