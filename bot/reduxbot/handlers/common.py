"""Start, menu, help, profile and the payment support commands."""
from __future__ import annotations

import time
from html import escape

from aiogram import F, Router
from aiogram.filters import Command, CommandStart
from aiogram.fsm.context import FSMContext
from aiogram.types import CallbackQuery, Message

from ..config import Config
from ..db import Database, User
from ..premium import fmt_date
from ..ui import HOME, Nav, SavedCb, btn, kb, main_menu, premium_line, show

router = Router(name="common")
router.message.filter(F.chat.type == "private")


async def open_menu(event, user: User, cfg: Config, is_admin: bool, state: FSMContext) -> None:
    await state.clear()
    text, markup = main_menu(user, int(time.time()), cfg.price, is_admin)
    await show(event, text, markup)


@router.message(CommandStart(deep_link=True, magic=F.args == "premium"))
async def cmd_start_premium(message: Message, user: User, cfg: Config, state: FSMContext) -> None:
    from .premium import offer_kb, offer_text
    await state.clear()
    now = int(time.time())
    await message.answer(offer_text(user, cfg, now), reply_markup=offer_kb(user, cfg, now))


@router.message(CommandStart())
async def cmd_start(message: Message, user: User, cfg: Config, is_admin: bool, state: FSMContext) -> None:
    await open_menu(message, user, cfg, is_admin, state)


@router.message(Command("menu"))
async def cmd_menu(message: Message, user: User, cfg: Config, is_admin: bool, state: FSMContext) -> None:
    await open_menu(message, user, cfg, is_admin, state)


@router.message(Command("cancel"))
async def cmd_cancel(message: Message, user: User, cfg: Config, is_admin: bool, state: FSMContext) -> None:
    await open_menu(message, user, cfg, is_admin, state)


@router.callback_query(Nav.filter(F.to == "menu"))
async def cb_menu(cb: CallbackQuery, user: User, cfg: Config, is_admin: bool, state: FSMContext) -> None:
    await open_menu(cb, user, cfg, is_admin, state)


def help_text(cfg: Config) -> str:
    return (
        "❓ <b>Как пользоваться</b>\n\n"
        "📦 <b>Каталог</b>: открой категорию, выбери мод и нажми «Скачать». Бесплатно.\n"
        "❤️ Лайкай моды: лучшие попадают в «🔥 Топ». Свежие лежат в «🆕 Новинки».\n\n"
        "🛠 <b>Свой редукс</b>: бот проведёт по категориям (графика, погода, оружие, звуки, прицел, худ, "
        "эффекты, машины, FPS-пак). В каждой выбираешь один вариант или пропускаешь, в конце получаешь "
        "все файлы одной пачкой и инструкцию.\n\n"
        "🎯 <b>Подбор настроек</b>: укажи видеокарту, процессор, память, диск, монитор и цель "
        "(FPS, баланс или красота). Бот выдаст каждый пункт настроек графики GTA V и подскажет, "
        "какой тяжести редукс потянет твой ПК.\n\n"
        f"💎 <b>Премиум</b> открывает конструктор и подбор: {cfg.price} ⭐ за {cfg.days} дней. "
        "Повторная покупка продлевает срок. Есть промокод? Введи его: /promo\n\n"
        "Команды: /menu · /premium · /promo · /paysupport · /terms"
    )


@router.callback_query(Nav.filter(F.to == "help"))
async def cb_help(cb: CallbackQuery, cfg: Config) -> None:
    await show(cb, help_text(cfg), kb([HOME()]))


@router.message(Command("help"))
async def cmd_help(message: Message, cfg: Config) -> None:
    await message.answer(help_text(cfg), reply_markup=kb([HOME()]))


async def profile_screen(event, user: User, db: Database) -> None:
    now = int(time.time())
    builds = await db.user_builds(user.id, limit=50)
    pays = await db.user_payments(user.id, limit=5)
    lines = [
        "👤 <b>Профиль</b>\n",
        f"ID: <code>{user.id}</code>",
        premium_line(user, now),
        f"📂 Сохранённых сборок: {len(builds)}",
    ]
    if user.pc:
        pc = user.pc
        lines.append(f"🖥 Мой ПК: {escape(pc['gpu'])} · {escape(pc['cpu'])} · {pc['ram']} ГБ")
    if pays:
        lines.append("\n<b>Последние оплаты</b>")
        for p in pays:
            mark = " (возврат)" if p["refunded"] else ""
            lines.append(f"⭐ {p['amount']} · {p['days']} дн. · {fmt_date(p['created_at'])}{mark}")
    rows = [[btn("📂 Мои сборки", Nav(to="builds")), btn("💎 Премиум", Nav(to="premium"))], [HOME()]]
    await show(event, "\n".join(lines), kb(*rows))


@router.callback_query(Nav.filter(F.to == "profile"))
async def cb_profile(cb: CallbackQuery, user: User, db: Database) -> None:
    await profile_screen(cb, user, db)


@router.message(Command("profile"))
async def cmd_profile(message: Message, user: User, db: Database) -> None:
    await profile_screen(message, user, db)


@router.message(Command("paysupport"))
async def cmd_paysupport(message: Message, cfg: Config) -> None:
    contact = escape(cfg.support) if cfg.support else "администратору бота"
    await message.answer(
        "🧾 <b>Поддержка по оплате</b>\n\n"
        f"Если звёзды списались, а премиум не включился, или нужен возврат, напиши {contact}. "
        "Укажи свой ID из /profile и дату оплаты.\n\n"
        "Возврат делается звёздами на твой аккаунт Telegram, а дни премиума за эту оплату снимаются.",
        reply_markup=kb([HOME()]),
    )


@router.message(Command("terms"))
async def cmd_terms(message: Message, cfg: Config) -> None:
    await message.answer(
        "📄 <b>Условия</b>\n\n"
        f"1. Премиум стоит {cfg.price} ⭐ и действует {cfg.days} дней с момента оплаты. "
        "Повторная покупка добавляет дни к оставшемуся сроку.\n"
        "2. Это разовая оплата, автосписаний нет.\n"
        "3. Премиум открывает конструктор редуксов, подбор настроек, сохранённые сборки и премиум-моды.\n"
        "4. Моды ставятся на свой риск. Перед установкой делай копию заменяемых файлов.\n"
        "5. Вопросы по оплате и возвраты: /paysupport.\n"
        "6. Бот хранит твой Telegram ID, имя и ник, срок премиума, историю оплат, сохранённые сборки, "
        "лайки, скачивания, введённые промокоды и параметры ПК из подбора. Это нужно, чтобы премиум и сборки работали. Удалить данные можно по запросу "
        "в /paysupport.",
        reply_markup=kb([HOME()]),
    )


# Saved builds list lives here because it is reachable from the profile.
@router.callback_query(Nav.filter(F.to == "builds"))
async def cb_builds(cb: CallbackQuery, user: User, db: Database) -> None:
    builds = await db.user_builds(user.id)
    if not builds:
        await show(cb, "📂 <b>Мои сборки</b>\n\nПока пусто. Собери первый редукс в конструкторе.",
                   kb([btn("🛠 Собрать редукс", Nav(to="builder"))], [HOME()]))
        return
    rows = [[btn(f"📦 {b.title} · {len(b.mod_ids)} мод.", SavedCb(id=b.id))] for b in builds]
    rows.append([btn("🛠 Новая сборка", Nav(to="builder")), HOME()])
    await show(cb, "📂 <b>Мои сборки</b>\n\nВыбери сборку, чтобы посмотреть состав или скачать снова.", kb(*rows))
