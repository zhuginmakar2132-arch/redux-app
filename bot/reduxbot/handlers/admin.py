"""Admin panel: stats, mods, premium grants, refunds and broadcasts. Only for ADMIN_IDS."""
from __future__ import annotations

import asyncio
import logging
import time
from html import escape

from aiogram import Bot, F, Router
from aiogram.exceptions import TelegramBadRequest, TelegramForbiddenError, TelegramRetryAfter
from aiogram.filters import Command, CommandObject
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.types import CallbackQuery, Message, TelegramObject

from ..catalog import BY_KEY, CATEGORIES, WEIGHTS, cat_label
from ..db import Database
from ..premium import fmt_date
from ..ui import HOME, AdmCb, btn, kb, show
from .catalog import mod_card
from .promo import clean_code

log = logging.getLogger(__name__)
router = Router(name="admin")


async def _is_admin(event: TelegramObject, is_admin: bool = False) -> bool:
    return is_admin


router.message.filter(_is_admin)
router.callback_query.filter(_is_admin)


class AddMod(StatesGroup):
    title = State()
    description = State()
    file = State()
    install = State()
    photo = State()


class EditPhoto(StatesGroup):
    photo = State()


class NewPromo(StatesGroup):
    code = State()


class Broadcast(StatesGroup):
    message = State()


class Grant(StatesGroup):
    who = State()


def admin_kb():
    return kb([btn("➕ Добавить мод", AdmCb(act="add")), btn("📦 Моды", AdmCb(act="mods"))],
              [btn("💎 Премиумы", AdmCb(act="prem")), btn("🎁 Выдать премиум", AdmCb(act="grant"))],
              [btn("📣 Рассылка", AdmCb(act="bc")), btn("🧹 Удалить примеры", AdmCb(act="noex"))],
              [btn("🎟 Промокоды", AdmCb(act="promo"))],
              [HOME()])


async def admin_home(event, db: Database, state: FSMContext) -> None:
    await state.clear()
    s = await db.stats()
    text = (
        "🛡 <b>Админка</b>\n\n"
        f"👥 Пользователей: {s['users']} (активны за 7 дней: {s['active_7d']}, заблокировали бота: {s['blocked']})\n"
        f"💎 Премиум сейчас: {s['premium']}\n"
        f"⭐ Заработано: {s['stars']} (за 7 дней: {s['stars_7d']}), оплат: {s['payments']}, возвратов: {s['refunds']}\n"
        f"📦 Модов: {s['mods']}, сборок: {s['builds']}\n\n"
        "Команды:\n"
        "<code>/grant ID|@ник дни</code> выдать премиум\n"
        "<code>/take ID|@ник дни</code> снять дни\n"
        "<code>/user ID|@ник</code> карточка и оплаты\n"
        "<code>/refund charge_id</code> вернуть звёзды"
    )
    await show(event, text, admin_kb())


@router.message(Command("admin"))
async def cmd_admin(message: Message, db: Database, state: FSMContext) -> None:
    await admin_home(message, db, state)


@router.callback_query(AdmCb.filter(F.act == "home"))
async def cb_home(cb: CallbackQuery, db: Database, state: FSMContext) -> None:
    await admin_home(cb, db, state)


# --- premium management ---------------------------------------------------
async def user_card(db: Database, ref: str) -> str:
    u = await db.find_user(ref)
    if not u:
        return "Пользователь не найден. Он должен хотя бы раз открыть бота."
    now = int(time.time())
    lines = [f"👤 <b>{escape(u.first_name or '')}</b> {('@' + escape(u.username)) if u.username else ''}",
             f"ID: <code>{u.id}</code>",
             f"Премиум: {'до ' + fmt_date(u.premium_until) if u.premium(now) else 'нет'}"]
    pays = await db.user_payments(u.id, limit=10)
    if pays:
        lines.append("\n<b>Оплаты</b>")
        for p in pays:
            mark = " ↩️ возврат" if p["refunded"] else ""
            lines.append(f"⭐ {p['amount']} · {fmt_date(p['created_at'])}{mark}\n<code>{escape(p['charge_id'])}</code>")
    return "\n".join(lines)


@router.message(Command("user"))
async def cmd_user(message: Message, command: CommandObject, db: Database) -> None:
    if not command.args:
        await message.answer("Формат: <code>/user ID</code> или <code>/user @ник</code>")
        return
    await message.answer(await user_card(db, command.args))


async def _grant(db: Database, bot: Bot, ref: str, days: int, take: bool = False) -> str:
    u = await db.find_user(ref)
    if not u:
        return "Пользователь не найден. Он должен хотя бы раз открыть бота."
    if take:
        until = await db.remove_premium_days(u.id, days)
        return f"✅ Снято {days} дн. у <code>{u.id}</code>. Премиум: {'до ' + fmt_date(until) if until > time.time() else 'нет'}"
    until = await db.add_premium_days(u.id, days)
    try:
        await bot.send_message(u.id, f"🎁 Тебе выдан премиум на {days} дн. Действует до <b>{fmt_date(until)}</b>.")
    except (TelegramForbiddenError, TelegramBadRequest):
        pass
    return f"✅ <code>{u.id}</code>: премиум до {fmt_date(until)}"


def _parse_grant(args: str | None) -> tuple[str, int] | None:
    parts = (args or "").split()
    if len(parts) != 2 or not parts[1].isdigit() or not 0 < int(parts[1]) <= 3650:
        return None
    return parts[0], int(parts[1])


@router.message(Command("grant"))
async def cmd_grant(message: Message, command: CommandObject, db: Database, bot: Bot) -> None:
    p = _parse_grant(command.args)
    if not p:
        await message.answer("Формат: <code>/grant 123456789 7</code> или <code>/grant @nick 30</code>")
        return
    await message.answer(await _grant(db, bot, *p))


@router.message(Command("take"))
async def cmd_take(message: Message, command: CommandObject, db: Database, bot: Bot) -> None:
    p = _parse_grant(command.args)
    if not p:
        await message.answer("Формат: <code>/take 123456789 7</code>")
        return
    await message.answer(await _grant(db, bot, *p, take=True))


@router.callback_query(AdmCb.filter(F.act == "grant"))
async def cb_grant(cb: CallbackQuery, state: FSMContext) -> None:
    await state.set_state(Grant.who)
    await show(cb, "🎁 Пришли ID или @ник и число дней через пробел, например <code>@nick 7</code>.",
               kb([btn("✖ Отмена", AdmCb(act="home"))]))


@router.message(Grant.who, F.text, ~F.text.startswith("/"))
async def on_grant(message: Message, state: FSMContext, db: Database, bot: Bot) -> None:
    p = _parse_grant(message.text)
    if not p:
        await message.answer("Не понял. Пример: <code>123456789 7</code>")
        return
    await state.clear()
    await message.answer(await _grant(db, bot, *p), reply_markup=admin_kb())


@router.callback_query(AdmCb.filter(F.act == "prem"))
async def cb_prem(cb: CallbackQuery, db: Database) -> None:
    rows = await db.premium_users(limit=40)
    if not rows:
        text = "💎 Активных премиумов нет."
    else:
        lines = ["💎 <b>Активные премиумы</b> (раньше всех заканчиваются сверху)\n"]
        for r in rows:
            name = f"@{escape(r['username'])}" if r["username"] else escape(r["first_name"] or "")
            lines.append(f"<code>{r['id']}</code> {name} · до {fmt_date(r['premium_until'])}")
        text = "\n".join(lines)
    await show(cb, text, kb([btn("◀ Админка", AdmCb(act="home"))]))


@router.message(Command("refund"))
async def cmd_refund(message: Message, command: CommandObject, db: Database, bot: Bot) -> None:
    charge = (command.args or "").strip()
    pay = await db.get_payment(charge) if charge else None
    if not pay:
        await message.answer("Формат: <code>/refund charge_id</code>. ID платежа есть в <code>/user</code>.")
        return
    if pay["refunded"]:
        await message.answer("Этот платёж уже возвращён.")
        return
    try:
        await bot.refund_star_payment(user_id=pay["user_id"], telegram_payment_charge_id=charge)
    except TelegramBadRequest as e:
        await message.answer(f"Telegram отказал в возврате: <code>{escape(str(e))}</code>")
        return
    until = await db.mark_refunded(charge)
    try:
        await bot.send_message(pay["user_id"], f"↩️ Тебе вернули {pay['amount']} ⭐. Дни премиума за эту оплату сняты.")
    except (TelegramForbiddenError, TelegramBadRequest):
        pass
    left = "до " + fmt_date(until) if until and until > time.time() else "нет"
    await message.answer(f"✅ Возврат {pay['amount']} ⭐ сделан. Премиум пользователя: {left}.")


# --- mods -----------------------------------------------------------------
@router.callback_query(AdmCb.filter(F.act == "add"))
async def cb_add(cb: CallbackQuery, state: FSMContext) -> None:
    await state.clear()
    rows = [[btn(f"{c.emoji} {c.title}", AdmCb(act="addcat", val=c.key))] for c in CATEGORIES]
    rows.append([btn("✖ Отмена", AdmCb(act="home"))])
    await show(cb, "➕ <b>Новый мод</b> · 1/8\n\nКатегория?", kb(*rows))


@router.callback_query(AdmCb.filter(F.act == "addcat"))
async def cb_addcat(cb: CallbackQuery, callback_data: AdmCb, state: FSMContext) -> None:
    if callback_data.val not in BY_KEY:
        return
    await state.set_state(AddMod.title)
    await state.update_data(category=callback_data.val)
    await show(cb, f"➕ {cat_label(callback_data.val)} · 2/8\n\nНазвание мода?", kb([btn("✖ Отмена", AdmCb(act="home"))]))


@router.message(AddMod.title, F.text, ~F.text.startswith("/"))
async def on_title(message: Message, state: FSMContext) -> None:
    await state.update_data(title=message.text.strip()[:60])
    await state.set_state(AddMod.description)
    await message.answer("3/8 · Короткое описание (что меняет). Или <code>-</code>, чтобы пропустить.")


@router.message(AddMod.description, F.text, ~F.text.startswith("/"))
async def on_desc(message: Message, state: FSMContext) -> None:
    text = message.text.strip()
    await state.update_data(description="" if text == "-" else text[:400])
    await state.set_state(AddMod.file)
    await message.answer("4/8 · Пришли файл мода (архив до 50 МБ) или ссылку на скачивание.\n"
                         "<code>-</code> чтобы добавить без файла.")


@router.message(AddMod.file, F.document)
async def on_file(message: Message, state: FSMContext) -> None:
    await state.update_data(file_id=message.document.file_id, file_name=message.document.file_name, url=None)
    await ask_weight(message)


@router.message(AddMod.file, F.text, ~F.text.startswith("/"))
async def on_link(message: Message, state: FSMContext) -> None:
    text = message.text.strip()
    if text != "-" and not text.startswith(("https://", "http://")):
        await message.answer("Нужен файл, ссылка на https:// или <code>-</code>.")
        return
    await state.update_data(file_id=None, file_name=None, url=None if text == "-" else text)
    await ask_weight(message)


async def ask_weight(message: Message) -> None:
    await message.answer("5/8 · Насколько мод тяжёлый для ПК?",
                         reply_markup=kb([btn(label, AdmCb(act="w", val=str(w))) for w, label in WEIGHTS.items()]))


@router.callback_query(AdmCb.filter(F.act == "w"))
async def cb_weight(cb: CallbackQuery, callback_data: AdmCb, state: FSMContext) -> None:
    await state.update_data(weight=int(callback_data.val))
    await show(cb, "6/8 · Кому доступен в каталоге?",
               kb([btn("🆓 Всем", AdmCb(act="p", val="0")), btn("💎 Только премиум", AdmCb(act="p", val="1"))]))


@router.callback_query(AdmCb.filter(F.act == "p"))
async def cb_prem_flag(cb: CallbackQuery, callback_data: AdmCb, state: FSMContext) -> None:
    await state.update_data(premium=callback_data.val == "1")
    await state.set_state(AddMod.install)
    await show(cb, "7/8 · Как установить? Например «Распакуй в папку с игрой с заменой». "
                   "Или <code>-</code>.")


@router.message(AddMod.install, F.text, ~F.text.startswith("/"))
async def on_install(message: Message, state: FSMContext) -> None:
    await state.update_data(install="" if message.text.strip() == "-" else message.text.strip()[:400])
    await state.set_state(AddMod.photo)
    await message.answer("8/8 · Пришли скриншот из игры с этим модом: он будет в карточке. Или <code>-</code>, чтобы пропустить.")


@router.message(AddMod.photo, F.photo)
@router.message(AddMod.photo, F.text == "-")
async def on_photo(message: Message, state: FSMContext, db: Database) -> None:
    d = await state.get_data()
    await state.clear()
    if "category" not in d or "title" not in d:
        await message.answer("Данные потерялись, начни заново.", reply_markup=admin_kb())
        return
    photo_id = message.photo[-1].file_id if message.photo else None
    mod_id = await db.add_mod(d["category"], d["title"], d.get("description", ""), d.get("file_id"),
                              d.get("file_name"), d.get("url"), d.get("weight", 1), d.get("premium", False), d.get("install", ""),
                              photo_id=photo_id)
    m = await db.get_mod(mod_id)
    await message.answer("✅ Мод добавлен\n\n" + mod_card(m),
                         reply_markup=kb([btn("➕ Ещё мод", AdmCb(act="add")), btn("◀ Админка", AdmCb(act="home"))]))


@router.message(AddMod.photo, ~F.text.startswith("/"))
@router.message(EditPhoto.photo, ~F.photo, ~F.text.startswith("/"))
async def on_not_photo(message: Message) -> None:
    await message.answer("Нужен скриншот именно как фото, не файлом. Или <code>/cancel</code>, чтобы выйти.")


@router.callback_query(AdmCb.filter(F.act == "photo"))
async def cb_photo(cb: CallbackQuery, callback_data: AdmCb, state: FSMContext) -> None:
    await state.set_state(EditPhoto.photo)
    await state.update_data(mod_id=int(callback_data.val))
    await show(cb, "🖼 Пришли новый скриншот как фото.", kb([btn("✖ Отмена", AdmCb(act="home"))]))


@router.message(EditPhoto.photo, F.photo)
async def on_edit_photo(message: Message, state: FSMContext, db: Database) -> None:
    d = await state.get_data()
    await state.clear()
    await db.set_photo(d["mod_id"], message.photo[-1].file_id)
    await message.answer("✅ Скриншот сохранён.",
                         reply_markup=kb([btn("◀ К моду", AdmCb(act="mod", val=str(d["mod_id"])))], [btn("📦 Моды", AdmCb(act="mods"))]))


# --- promo codes ----------------------------------------------------------
@router.callback_query(AdmCb.filter(F.act == "promo"))
async def cb_promos(cb: CallbackQuery, db: Database, state: FSMContext) -> None:
    await state.clear()
    now = int(time.time())
    lines, rows = ["🎟 <b>Промокоды</b>\n"], [[btn("➕ Новый промокод", AdmCb(act="promonew"))]]
    for p in await db.promos():
        end = "истёк" if p["expires_at"] <= now else "до " + fmt_date(p["expires_at"])
        lines.append(f"<code>{escape(p['code'])}</code> · {p['days']} дн. · {p['used']}/{p['max_uses']} · {end}")
        rows.append([btn(f"🗑 {p['code']}", AdmCb(act="promodel", val=str(p["id"])))])
    if len(lines) == 1:
        lines.append("Пока нет ни одного.")
    rows.append([btn("◀ Админка", AdmCb(act="home"))])
    await show(cb, "\n".join(lines), kb(*rows))


@router.callback_query(AdmCb.filter(F.act == "promodel"))
async def cb_promo_del(cb: CallbackQuery, callback_data: AdmCb, db: Database, state: FSMContext) -> None:
    await db.delete_promo(int(callback_data.val))
    await cb_promos(cb, db, state)


@router.callback_query(AdmCb.filter(F.act == "promonew"))
async def cb_promo_new(cb: CallbackQuery, state: FSMContext) -> None:
    await state.set_state(NewPromo.code)
    await show(cb, "🎟 Пришли одной строкой: код, дни премиума, сколько человек может ввести, сколько дней код работает.\n\n"
                   "Пример: <code>ЯЩЕР 1 100 7</code>\nЭто 1 день премиума первым 100 людям, код живёт неделю.",
               kb([btn("✖ Отмена", AdmCb(act="promo"))]))


@router.message(NewPromo.code, F.text, ~F.text.startswith("/"))
async def on_promo(message: Message, state: FSMContext, db: Database, bot: Bot) -> None:
    parts = message.text.split()
    code = clean_code(parts[0])
    nums = [int(x) for x in parts[1:] if x.isdecimal() and len(x) <= 6]
    if not code or len(parts) != 4 or len(nums) != 3 or not (1 <= nums[0] <= 365 and nums[1] >= 1 and 1 <= nums[2] <= 365):
        await message.answer("Не понял. Код: 3–24 буквы или цифры, потом три числа. Пример: <code>ЯЩЕР 1 100 7</code>")
        return
    days, uses, live = nums
    until = int(time.time()) + live * 86400
    if not await db.add_promo(code, days, uses, until):
        await message.answer("Такой код уже есть. Придумай другой или сначала удали старый.")
        return
    await state.clear()
    text = f"✅ Код <code>{escape(code)}</code>: {days} дн. премиума, {uses} чел., до {fmt_date(until)}."
    if code.isascii():
        text += f"\nСсылка сразу с кодом: https://t.me/{(await bot.me()).username}?start=promo_{code}"
    await message.answer(text, reply_markup=kb([btn("🎟 Промокоды", AdmCb(act="promo"))], [btn("◀ Админка", AdmCb(act="home"))]))


@router.callback_query(AdmCb.filter(F.act == "mods"))
async def cb_mods(cb: CallbackQuery, db: Database) -> None:
    counts = await db.category_counts()
    rows = [[btn(f"{c.emoji} {c.title} · {counts.get(c.key, 0)}", AdmCb(act="modcat", val=c.key))] for c in CATEGORIES]
    rows.append([btn("◀ Админка", AdmCb(act="home"))])
    await show(cb, "📦 Моды по категориям. Нажми мод, чтобы поменять скриншот или удалить.", kb(*rows))


@router.callback_query(AdmCb.filter(F.act == "modcat"))
async def cb_modcat(cb: CallbackQuery, callback_data: AdmCb, db: Database) -> None:
    mods = await db.mods_in(callback_data.val)
    rows = [[btn(f"{'🖼 ' if m.photo_id else ''}{m.title}", AdmCb(act="mod", val=str(m.id)))] for m in mods[:40]]
    rows.append([btn("◀ Категории", AdmCb(act="mods"))])
    await show(cb, f"{cat_label(callback_data.val)}: {len(mods)} мод.", kb(*rows))


@router.callback_query(AdmCb.filter(F.act == "mod"))
async def cb_admin_mod(cb: CallbackQuery, callback_data: AdmCb, db: Database) -> None:
    m = await db.get_mod(int(callback_data.val))
    if not m:
        await cb.answer("Уже удалён", show_alert=True)
        return
    likes, downs, _ = await db.mod_stats(m.id)
    await show(cb, f"{mod_card(m)}\n\n❤️ {likes} · 📥 {downs} · скриншот: {'есть' if m.photo_id else 'нет'}",
               kb([btn("🖼 Сменить скриншот" if m.photo_id else "🖼 Добавить скриншот", AdmCb(act="photo", val=str(m.id)))],
                  [btn("🗑 Удалить", AdmCb(act="del", val=str(m.id))), btn("◀ Назад", AdmCb(act="modcat", val=m.category))]))


@router.callback_query(AdmCb.filter(F.act == "del"))
async def cb_del(cb: CallbackQuery, callback_data: AdmCb, db: Database) -> None:
    m = await db.get_mod(int(callback_data.val))
    if not m:
        await cb.answer("Уже удалён")
        return
    await show(cb, "Удалить этот мод?\n\n" + mod_card(m),
               kb([btn("🗑 Удалить", AdmCb(act="delok", val=str(m.id))), btn("Нет", AdmCb(act="modcat", val=m.category))]))


@router.callback_query(AdmCb.filter(F.act == "delok"))
async def cb_delok(cb: CallbackQuery, callback_data: AdmCb, db: Database) -> None:
    m = await db.get_mod(int(callback_data.val))
    await db.delete_mod(int(callback_data.val))
    back = AdmCb(act="modcat", val=m.category) if m else AdmCb(act="mods")
    await show(cb, "🗑 Удалено.", kb([btn("◀ Назад", back)]))


@router.callback_query(AdmCb.filter(F.act == "noex"))
async def cb_noex(cb: CallbackQuery, db: Database) -> None:
    n = await db.delete_examples()
    await show(cb, f"🧹 Удалено примеров: {n}.", kb([btn("◀ Админка", AdmCb(act="home"))]))


# --- broadcast ------------------------------------------------------------
@router.callback_query(AdmCb.filter(F.act == "bc"))
async def cb_bc(cb: CallbackQuery, state: FSMContext) -> None:
    await state.set_state(Broadcast.message)
    await show(cb, "📣 Пришли сообщение для рассылки: текст, фото или видео с подписью. "
                   "Перед отправкой покажу, как оно выглядит.", kb([btn("✖ Отмена", AdmCb(act="home"))]))


@router.message(Broadcast.message)
async def on_bc_message(message: Message, state: FSMContext, db: Database) -> None:
    await state.update_data(src_chat=message.chat.id, src_id=message.message_id)
    n = len(await db.active_user_ids())
    await message.copy_to(message.chat.id)
    await message.answer(f"Так увидят пользователи. Отправить {n} получателям?",
                         reply_markup=kb([btn(f"✅ Отправить ({n})", AdmCb(act="bcgo")), btn("✖ Отмена", AdmCb(act="home"))]))


@router.callback_query(AdmCb.filter(F.act == "bcgo"))
async def cb_bcgo(cb: CallbackQuery, state: FSMContext, db: Database, bot: Bot) -> None:
    d = await state.get_data()
    await state.clear()
    if "src_id" not in d:
        await cb.answer("Сообщение потерялось, начни заново", show_alert=True)
        return
    await show(cb, "📣 Рассылка запущена. Пришлю итог, когда закончу.")
    asyncio.create_task(run_broadcast(bot, db, cb.from_user.id, d["src_chat"], d["src_id"]))


async def run_broadcast(bot: Bot, db: Database, admin_id: int, src_chat: int, src_id: int) -> None:
    ok = fail = 0
    for uid in await db.active_user_ids():
        for _ in range(3):
            try:
                await bot.copy_message(uid, src_chat, src_id)
                ok += 1
                break
            except TelegramRetryAfter as e:
                await asyncio.sleep(e.retry_after + 1)
            except TelegramForbiddenError:
                await db.mark_blocked(uid)
                fail += 1
                break
            except TelegramBadRequest:
                fail += 1
                break
        await asyncio.sleep(0.05)  # stays under Telegram's ~30 messages per second
    try:
        await bot.send_message(admin_id, f"📣 Рассылка готова: доставлено {ok}, не доставлено {fail}.")
    except Exception:
        log.exception("broadcast report failed")
