"""Injects db, config and the current user row into every handler."""
from __future__ import annotations

from typing import Any, Awaitable, Callable

from aiogram import BaseMiddleware
from aiogram.types import TelegramObject, User as TgUser

from .config import Config
from .db import Database


class ContextMiddleware(BaseMiddleware):
    def __init__(self, db: Database, cfg: Config):
        self.db = db
        self.cfg = cfg

    async def __call__(self, handler: Callable[[TelegramObject, dict[str, Any]], Awaitable[Any]],
                       event: TelegramObject, data: dict[str, Any]) -> Any:
        data["db"] = self.db
        data["cfg"] = self.cfg
        tg: TgUser | None = data.get("event_from_user")
        if tg and not tg.is_bot:
            data["user"] = await self.db.touch_user(tg.id, tg.username, tg.first_name)
            data["is_admin"] = tg.id in self.cfg.admins
        else:
            data["user"] = None
            data["is_admin"] = False
        return await handler(event, data)
