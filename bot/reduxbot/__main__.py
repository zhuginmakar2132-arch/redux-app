"""Run: python -m reduxbot"""
from __future__ import annotations

import asyncio
import logging

from aiogram import Bot
from aiogram.client.default import DefaultBotProperties
from aiogram.enums import ParseMode
from aiogram.types import BotCommand

from . import scheduler
from .app import build_dispatcher
from .catalog import seed_examples
from .config import load_config
from .db import Database


async def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
    cfg = load_config()
    db = Database(cfg.db_path)
    await db.connect()
    if cfg.seed_examples and (n := await seed_examples(db)):
        logging.info("added %s example mods; replace them in /admin", n)

    bot = Bot(cfg.token, default=DefaultBotProperties(parse_mode=ParseMode.HTML))
    dp = build_dispatcher(db, cfg)
    await bot.set_my_commands([
        BotCommand(command="menu", description="Главное меню"),
        BotCommand(command="premium", description=f"Премиум · {cfg.price} ⭐"),
        BotCommand(command="promo", description="Ввести промокод"),
        BotCommand(command="profile", description="Профиль и сборки"),
        BotCommand(command="help", description="Как пользоваться"),
        BotCommand(command="paysupport", description="Вопросы по оплате"),
        BotCommand(command="terms", description="Условия"),
    ])
    task = asyncio.create_task(scheduler.run(bot, db, cfg))
    try:
        await bot.delete_webhook(drop_pending_updates=False)
        await dp.start_polling(bot, allowed_updates=dp.resolve_used_update_types())
    finally:
        task.cancel()
        await db.close()
        await bot.session.close()


if __name__ == "__main__":
    asyncio.run(main())
