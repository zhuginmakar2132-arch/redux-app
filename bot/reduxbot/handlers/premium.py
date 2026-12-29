"""Premium: the offer screen, the Stars invoice, payment checks, refunds and the paywall."""
from __future__ import annotations

import logging
import time
from html import escape

from aiogram import Bot, F, Router
from aiogram.filters import Command
from aiogram.types import CallbackQuery, InlineKeyboardButton, LabeledPrice, Message, PreCheckoutQuery

from ..config import Config
from ..db import Database, User
from ..premium import fmt_date, fmt_left, plural
from ..ui import HOME, BuyCb, Nav, btn, kb, show

log = logging.getLogger(__name__)
router = Router(name="premium")

FEATURES = (
    "🛠 <b>Конструктор редукса</b>: собираешь свой из 9 категорий, бот присылает все файлы разом\n"
    "🎯 <b>Точный подбор настроек GTA V</b> под видеокарту, процессор, память, диск и монитор\n"
    "📂 <b>Сохранённые сборки</b>: скачать снова в любой момент\n"
    "⭐ <b>Премиум-моды</b> в каталоге"
)


def make_payload(uid: int, days: int, price: int) -> str:
    return f"premium:{uid}:{days}:{price}"


def parse_payload(payload: str) -> tuple[int, int, int] | None:
    parts = payload.split(":")
    if len(parts) != 4 or parts[0] != "premium" or not all(p.isdigit() for p in parts[1:]):
        return None
    return int(parts[1]), int(parts[2]), int(parts[3])


def check_order(payload: str, currency: str, amount: int, payer_id: int, cfg: Config) -> str | None:
    """Return an error text for the payer, or None if the order is valid."""
    parsed = parse_payload(payload)
    if not parsed:
        return "Неизвестный заказ. Открой «Премиум» и оплати заново."
    uid, days, price = parsed
    if uid != payer_id:
        return "Этот счёт выставлен другому пользователю. Открой «Премиум» у себя и оплати свой счёт."
    if currency != "XTR" or amount != price or price != cfg.price or days != cfg.days:
        return "Цена или срок изменились. Открой «Премиум» заново, там актуальный счёт."
    return None


def offer_text(user: User, cfg: Config, now: int) -> str:
    days = f"{cfg.days} {plural(cfg.days, 'день', 'дня', 'дней')}"
    if user.premium(now):
        status = (f"✅ Активен до <b>{fmt_date(user.premium_until)}</b>, осталось {fmt_left(user.premium_until, now)}.\n"
                  f"Продление добавит {days} к оставшемуся сроку.")
    else:
        status = "Сейчас премиума нет."
    return f"💎 <b>Премиум · {cfg.price} ⭐ на {days}</b>\n\n{FEATURES}\n\n{status}\n\nОплата разовая, автосписаний нет."


def offer_kb(user: User, cfg: Config, now: int):
    label = f"⭐ Продлить на {cfg.days} дн. · {cfg.price} ⭐" if user.premium(now) else f"⭐ Купить за {cfg.price} ⭐"
    return kb([btn(label, BuyCb(days=cfg.days))], [btn("🎟 Ввести промокод", Nav(to="promo"))], [HOME()])


async def paywall(event, user: User, cfg: Config, feature: str) -> None:
    """Shown instead of a premium feature for users without premium."""
    now = int(time.time())
    text = (f"🔒 <b>{feature}</b> входит в Премиум.\n\n{FEATURES}\n\n"
            f"Стоимость: <b>{cfg.price} ⭐ на {cfg.days} дней</b>. Оплата прямо в Telegram, звёздами.")
    await show(event, text, offer_kb(user, cfg, now))


@router.callback_query(Nav.filter(F.to == "premium"))
async def cb_premium(cb: CallbackQuery, user: User, cfg: Config) -> None:
    now = int(time.time())
    await show(cb, offer_text(user, cfg, now), offer_kb(user, cfg, now))


@router.message(Command("premium"), F.chat.type == "private")
async def cmd_premium(message: Message, user: User, cfg: Config) -> None:
    now = int(time.time())
    await message.answer(offer_text(user, cfg, now), reply_markup=offer_kb(user, cfg, now))


@router.callback_query(BuyCb.filter())
async def cb_buy(cb: CallbackQuery, callback_data: BuyCb, user: User, cfg: Config, bot: Bot) -> None:
    await cb.answer()
    if cb.message is None or cb.message.chat.type != "private":
        await bot.send_message(user.id, "Оплата работает только в личном чате с ботом.")
        return
    await bot.send_invoice(
        chat_id=user.id,
        title=f"Премиум на {cfg.days} дней",
        description="Конструктор редукса, точный подбор настроек GTA V, сохранённые сборки и премиум-моды.",
        payload=make_payload(user.id, cfg.days, cfg.price),
        currency="XTR",
        start_parameter="premium",  # forwarded copies get a Start button, not Pay
        prices=[LabeledPrice(label=f"Премиум {cfg.days} дн.", amount=cfg.price)],
        reply_markup=kb([InlineKeyboardButton(text=f"Оплатить {cfg.price} ⭐", pay=True)]),
    )


@router.pre_checkout_query()
async def on_pre_checkout(query: PreCheckoutQuery, cfg: Config) -> None:
    error = check_order(query.invoice_payload, query.currency, query.total_amount, query.from_user.id, cfg)
    if error:
        log.warning("pre_checkout rejected for %s: %s (%s)", query.from_user.id, error, query.invoice_payload)
        await query.answer(ok=False, error_message=error)
    else:
        await query.answer(ok=True)


@router.message(F.successful_payment)
async def on_paid(message: Message, db: Database, cfg: Config, bot: Bot) -> None:
    sp = message.successful_payment
    parsed = parse_payload(sp.invoice_payload)
    days = parsed[1] if parsed else cfg.days
    until = await db.record_payment(sp.telegram_payment_charge_id, message.from_user.id, sp.total_amount, days)
    if until is None:  # same charge delivered again
        log.info("duplicate successful_payment %s", sp.telegram_payment_charge_id)
        return
    now = int(time.time())
    await message.answer(
        f"🎉 <b>Премиум активирован!</b>\n\nДействует до <b>{fmt_date(until)}</b> "
        f"(осталось {fmt_left(until, now)}).\n\nС чего начнём?",
        reply_markup=kb([btn("🛠 Собрать свой редукс", Nav(to="builder"))],
                        [btn("🎯 Подобрать настройки под ПК", Nav(to="picker"))], [HOME()]),
    )
    who = f"@{escape(message.from_user.username)}" if message.from_user.username else escape(message.from_user.full_name)
    for admin in cfg.admins:
        try:
            await bot.send_message(admin, f"💰 +{sp.total_amount} ⭐ от {who} (<code>{message.from_user.id}</code>)\n"
                                          f"charge: <code>{escape(sp.telegram_payment_charge_id)}</code>")
        except Exception:  # an admin who never started the bot
            log.debug("cannot notify admin %s", admin)


@router.message(F.refunded_payment)
async def on_refunded(message: Message, db: Database) -> None:
    rp = message.refunded_payment
    until = await db.mark_refunded(rp.telegram_payment_charge_id)
    if until is not None:
        await message.answer(f"↩️ Возврат {rp.total_amount} ⭐ получен. Дни премиума за эту оплату сняты.")
