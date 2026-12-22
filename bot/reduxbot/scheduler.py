"""Background loop: a reminder a day before premium ends, and a notice when it has ended."""
from __future__ import annotations

import asyncio
import logging
import time

from aiogram import Bot
from aiogram.exceptions import TelegramBadRequest, TelegramForbiddenError

from .config import Config
from .db import Database
from .premium import DAY, fmt_date, fmt_left
from .ui import BuyCb, Nav, btn, kb

log = logging.getLogger(__name__)


async def tick(bot: Bot, db: Database, cfg: Config, now: int | None = None) -> tuple[int, int]:
    now = now or int(time.time())
    sent_rem = sent_exp = 0
    buy = kb([btn(f"⭐ Продлить на {cfg.days} дн. · {cfg.price} ⭐", BuyCb(days=cfg.days))],
             [btn("🏠 Меню", Nav(to="menu"))])
    for row in await db.due_reminders(now, DAY):
        uid, until = row["id"], row["premium_until"]
        text = (f"⏳ Премиум закончится через {fmt_left(until, now)} ({fmt_date(until)}).\n"
                f"Продли сейчас: дни добавятся к оставшимся, ничего не сгорит.")
        if await _send(bot, db, uid, text, buy):
            sent_rem += 1
        await db.set_reminded(uid, until)
    for row in await db.due_expired(now):
        uid, until = row["id"], row["premium_until"]
        text = ("💎 Премиум закончился. Конструктор и подбор настроек закрыты, каталог остаётся бесплатным.\n"
                "Сохранённые сборки и твой ПК никуда не делись: продли, и всё снова откроется.")
        if await _send(bot, db, uid, text, buy):
            sent_exp += 1
        await db.set_expired_notified(uid, until)
    return sent_rem, sent_exp


async def _send(bot: Bot, db: Database, uid: int, text: str, markup) -> bool:
    try:
        await bot.send_message(uid, text, reply_markup=markup)
        return True
    except TelegramForbiddenError:
        await db.mark_blocked(uid)
    except TelegramBadRequest as e:
        log.warning("reminder to %s failed: %s", uid, e)
    return False


async def run(bot: Bot, db: Database, cfg: Config, every: int = 300) -> None:
    while True:
        try:
            await tick(bot, db, cfg)
        except Exception:
            log.exception("scheduler tick failed")
        await asyncio.sleep(every)
