"""A fake Telegram session: the real dispatcher runs, Bot API calls are recorded instead of sent."""
from __future__ import annotations

import itertools
import time
from datetime import datetime, timezone

import pytest
from aiogram import Bot
from aiogram.client.default import DefaultBotProperties
from aiogram.client.session.base import BaseSession
from aiogram.enums import ParseMode
from aiogram.methods import SendMediaGroup, TelegramMethod
from aiogram.types import CallbackQuery, Chat, Message, PreCheckoutQuery, SuccessfulPayment, Update, User as TgUser

from reduxbot.app import build_dispatcher
from reduxbot.catalog import seed_examples
from reduxbot.config import Config
from reduxbot.db import Database

ADMIN = 1000
USER = 2000


class FakeSession(BaseSession):
    def __init__(self):
        super().__init__()
        self.calls: list[TelegramMethod] = []
        self.ids = itertools.count(100)

    async def make_request(self, bot, method, timeout=None):
        self.calls.append(method)
        now = datetime.now(timezone.utc)
        chat_id = getattr(method, "chat_id", None) or USER
        chat = Chat(id=int(chat_id), type="private")
        if isinstance(method, SendMediaGroup):
            return [Message(message_id=next(self.ids), date=now, chat=chat) for _ in method.media]
        rt = method.__returning__
        if type(method).__name__ == "GetMe":
            return TgUser(id=1, is_bot=True, first_name="Bot", username="test_bot")
        if rt is bool or rt == "bool":
            return True
        try:
            if issubclass(rt, Message):
                return Message(message_id=next(self.ids), date=now, chat=chat, text=getattr(method, "text", None))
        except TypeError:
            pass
        if "Message" in str(rt):  # Message | bool for edit_* methods
            return Message(message_id=next(self.ids), date=now, chat=chat, text=getattr(method, "text", None))
        if "MessageId" in str(rt):
            from aiogram.types import MessageId
            return MessageId(message_id=next(self.ids))
        return True

    async def close(self):
        pass

    async def stream_content(self, *a, **k):  # pragma: no cover
        yield b""

    def of(self, name: str):
        return [c for c in self.calls if type(c).__name__ == name]

    def texts(self):
        return [getattr(c, "text", None) or getattr(c, "caption", None) or "" for c in self.calls]

    def last_text(self):
        for c in reversed(self.calls):
            t = getattr(c, "text", None)
            if t:
                return t
        return ""

    def last_markup(self):
        for c in reversed(self.calls):
            m = getattr(c, "reply_markup", None)
            if m is not None:
                return m
        return None


class Harness:
    def __init__(self, bot, dp, db, session, cfg):
        self.bot, self.dp, self.db, self.s, self.cfg = bot, dp, db, session, cfg
        self.uid = itertools.count(1)

    def tg(self, uid):
        return TgUser(id=uid, is_bot=False, first_name=f"U{uid}", username=f"u{uid}")

    async def send(self, text: str = None, uid: int = USER, **extra):
        msg = Message(message_id=next(self.uid), date=datetime.now(timezone.utc),
                      chat=Chat(id=uid, type="private"), from_user=self.tg(uid), text=text, **extra)
        await self.dp.feed_update(self.bot, Update(update_id=next(self.uid), message=msg))

    async def press(self, data: str, uid: int = USER, **extra):
        msg = Message(message_id=5, date=datetime.now(timezone.utc), chat=Chat(id=uid, type="private"),
                      **(extra or {"text": "screen"}))
        cb = CallbackQuery(id=str(next(self.uid)), from_user=self.tg(uid), chat_instance="x", message=msg, data=data)
        await self.dp.feed_update(self.bot, Update(update_id=next(self.uid), callback_query=cb))

    async def precheckout(self, payload: str, amount: int, uid: int = USER, currency="XTR"):
        q = PreCheckoutQuery(id=str(next(self.uid)), from_user=self.tg(uid), currency=currency,
                             total_amount=amount, invoice_payload=payload)
        await self.dp.feed_update(self.bot, Update(update_id=next(self.uid), pre_checkout_query=q))

    async def pay(self, payload: str, amount: int, charge: str, uid: int = USER):
        sp = SuccessfulPayment(currency="XTR", total_amount=amount, invoice_payload=payload,
                               telegram_payment_charge_id=charge, provider_payment_charge_id="")
        await self.send(None, uid, successful_payment=sp)

    def buttons(self):
        m = self.s.last_markup()
        return [b for row in (m.inline_keyboard if m else []) for b in row]

    def button(self, starts: str):
        for b in self.buttons():
            if b.text.startswith(starts) or starts in b.text:
                return b.callback_data
        raise AssertionError(f"no button {starts!r} in {[b.text for b in self.buttons()]}")


@pytest.fixture
async def h():
    cfg = Config(token="1:x", admins=frozenset({ADMIN}), price=100, days=7, support="@help", db_path=":memory:")
    db = Database(":memory:")
    await db.connect()
    await seed_examples(db)
    session = FakeSession()
    bot = Bot("123456:TEST", session=session, default=DefaultBotProperties(parse_mode=ParseMode.HTML))
    dp = build_dispatcher(db, cfg)
    yield Harness(bot, dp, db, session, cfg)
    for r in dp.sub_routers:  # module-level routers can only have one parent
        r._parent_router = None
    await db.close()


@pytest.fixture
def now():
    return int(time.time())
