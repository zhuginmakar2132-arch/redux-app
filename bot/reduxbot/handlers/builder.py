"""Premium redux builder: one step per category, a summary, then all files at once."""
from __future__ import annotations

import asyncio
import time
from html import escape

from aiogram import Bot, F, Router
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.types import CallbackQuery, InlineKeyboardButton, InputMediaDocument

from ..catalog import BY_KEY, CATEGORIES, FITS, WEIGHTS, cat_label
from ..config import Config
from ..db import Database, Mod, User
from ..hardware import PC, recommend
from ..premium import fmt_date
from ..ui import HOME, BuildCb, Nav, SavedCb, btn, kb, show
from .premium import paywall

router = Router(name="builder")
PAGE = 7


class Builder(StatesGroup):
    active = State()


def weight_note(maxw: int | None) -> str:
    if not maxw:
        return ""
    return f"\n\n🖥 Твоему ПК подходят моды {FITS[maxw]}. Более тяжёлые помечены ⚠."


async def start_builder(event, db: Database, state: FSMContext, maxw: int | None = None) -> None:
    counts = await db.category_counts()
    steps = [c.key for c in CATEGORIES if counts.get(c.key)]
    if not steps:
        await show(event, "🛠 Каталог пока пуст, собирать не из чего. Загляни позже.", kb([HOME()]))
        return
    await state.set_state(Builder.active)
    await state.set_data({"steps": steps, "i": 0, "picks": {}, "maxw": maxw, "page": 0})
    await render_step(event, db, state)


async def render_step(event, db: Database, state: FSMContext) -> None:
    d = await state.get_data()
    steps, i, picks, maxw = d["steps"], d["i"], d["picks"], d.get("maxw")
    cat = BY_KEY[steps[i]]
    mods = await db.mods_in(cat.key)
    pages = max(1, (len(mods) + PAGE - 1) // PAGE)
    page = min(d.get("page", 0), pages - 1)
    chunk = mods[page * PAGE:(page + 1) * PAGE]
    chosen = picks.get(cat.key)

    bar = "".join("🟩" if picks.get(k) else ("🔳" if j == i else "⬜") for j, k in enumerate(steps))
    lines = [f"🛠 <b>Свой редукс</b> · шаг {i + 1} из {len(steps)}", bar, "",
             f"{cat.emoji} <b>{cat.title}</b>", cat.hint, ""]
    for m in chunk:
        warn = " ⚠" if maxw and m.weight > maxw else ""
        mark = "✅ " if m.id == chosen else ""
        desc = f": {escape(m.description)}" if m.description else ""
        lines.append(f"{mark}<b>{escape(m.title)}</b> {WEIGHTS[m.weight][:1]}{warn}{desc}")
    text = "\n".join(lines) + weight_note(maxw)

    rows = []
    for m in chunk:
        warn = " ⚠" if maxw and m.weight > maxw else ""
        rows.append([btn(f"{'✅ ' if m.id == chosen else ''}{m.title}{warn}", BuildCb(act="pick", val=m.id))])
    if pages > 1:
        nav = []
        if page > 0:
            nav.append(btn("◀ Ещё", BuildCb(act="page", val=page - 1)))
        nav.append(btn(f"{page + 1}/{pages}", BuildCb(act="page", val=page)))
        if page + 1 < pages:
            nav.append(btn("Ещё ▶", BuildCb(act="page", val=page + 1)))
        rows.append(nav)
    ctrl = []
    if i > 0:
        ctrl.append(btn("◀ Назад", BuildCb(act="back")))
    ctrl.append(btn("Пропустить ⏭" if not chosen else "Дальше ▶", BuildCb(act="skip")))
    rows.append(ctrl)
    rows.append([btn("📋 К итогу", BuildCb(act="sum")), btn("✖ Отмена", BuildCb(act="cancel"))])
    await show(event, text, kb(*rows))


async def render_summary(event, db: Database, state: FSMContext, user: User) -> None:
    d = await state.get_data()
    picks: dict = d["picks"]
    mods = await db.mods_by_ids([v for v in picks.values() if v])
    by_cat = {m.category: m for m in mods}
    lines = ["📋 <b>Твой редукс</b>", ""]
    for key in d["steps"]:
        m = by_cat.get(key)
        lines.append(f"{cat_label(key)}: " + (f"<b>{escape(m.title)}</b> {WEIGHTS[m.weight][:1]}" if m else "—"))
    if not mods:
        lines += ["", "Ничего не выбрано. Вернись к шагам и выбери хотя бы один мод."]
    else:
        heavy = max(m.weight for m in mods)
        lines += ["", f"Нагрузка сборки: {WEIGHTS[heavy]}"]
        if user.pc:
            pc = PC.from_dict(user.pc)
            adv = recommend(pc)
            over = [m for m in mods if m.weight > adv.max_weight]
            if over:
                names = ", ".join(escape(m.title) for m in over)
                lines.append(f"⚠ Для {escape(pc.gpu)} тяжеловато: {names}. Будет меньше FPS, "
                             f"чем с настройками из подбора.")
            else:
                lines.append(f"✅ Подходит под твой ПК ({escape(pc.gpu)}).")
        no_file = [m for m in mods if not (m.file_id or m.url)]
        if no_file:
            lines.append(f"ℹ Без файла (пример или ещё не загружен): {', '.join(escape(m.title) for m in no_file)}.")
    rows = []
    if mods:
        rows.append([btn("✅ Получить сборку", BuildCb(act="finish"))])
    rows.append([btn("✏ Изменить шаг", BuildCb(act="edit")), btn("✖ Отмена", BuildCb(act="cancel"))])
    await show(event, "\n".join(lines), kb(*rows))


@router.callback_query(Nav.filter(F.to == "builder"))
async def cb_open(cb: CallbackQuery, user: User, cfg: Config, db: Database, state: FSMContext) -> None:
    if not user.premium(int(time.time())):
        await paywall(cb, user, cfg, "Конструктор редукса")
        return
    await start_builder(cb, db, state)


@router.callback_query(BuildCb.filter(F.act == "start"))
async def cb_start_for_pc(cb: CallbackQuery, callback_data: BuildCb, user: User, cfg: Config, db: Database,
                          state: FSMContext) -> None:
    if not user.premium(int(time.time())):
        await paywall(cb, user, cfg, "Конструктор редукса")
        return
    await start_builder(cb, db, state, maxw=callback_data.val or None)


@router.callback_query(BuildCb.filter())
async def cb_step(cb: CallbackQuery, callback_data: BuildCb, user: User, cfg: Config, db: Database,
                  state: FSMContext, bot: Bot) -> None:
    if not user.premium(int(time.time())):
        await state.clear()
        await paywall(cb, user, cfg, "Конструктор редукса")
        return
    d = await state.get_data()
    if "steps" not in d:  # state lost after a restart
        await start_builder(cb, db, state)
        return
    act, val = callback_data.act, callback_data.val
    steps, i = d["steps"], d["i"]

    if act == "cancel":
        await state.clear()
        await show(cb, "Сборка отменена.", kb([btn("🛠 Начать заново", Nav(to="builder"))], [HOME()]))
        return
    if act == "pick":
        mod = await db.get_mod(val)
        if not mod or mod.category != steps[i]:
            await cb.answer("Этот мод уже недоступен", show_alert=True)
            await render_step(cb, db, state)
            return
        d["picks"][steps[i]] = val
        d["page"] = 0
        if i + 1 < len(steps):
            d["i"] = i + 1
            await state.set_data(d)
            await render_step(cb, db, state)
        else:
            await state.set_data(d)
            await render_summary(cb, db, state, user)
        return
    if act == "skip":
        d["page"] = 0
        if i + 1 < len(steps):
            d["i"] = i + 1
            await state.set_data(d)
            await render_step(cb, db, state)
        else:
            await state.set_data(d)
            await render_summary(cb, db, state, user)
        return
    if act == "back":
        d["i"], d["page"] = max(0, i - 1), 0
        await state.set_data(d)
        await render_step(cb, db, state)
        return
    if act == "page":
        d["page"] = max(0, val)
        await state.set_data(d)
        await render_step(cb, db, state)
        return
    if act == "sum":
        await render_summary(cb, db, state, user)
        return
    if act == "edit":
        rows = [[btn(f"{'🟩' if d['picks'].get(k) else '⬜'} {cat_label(k)}", BuildCb(act="jump", val=j))]
                for j, k in enumerate(steps)]
        rows.append([btn("◀ К итогу", BuildCb(act="sum"))])
        await show(cb, "✏ Какой шаг изменить?", kb(*rows))
        return
    if act == "jump":
        d["i"], d["page"] = max(0, min(val, len(steps) - 1)), 0
        await state.set_data(d)
        await render_step(cb, db, state)
        return
    if act == "finish":
        ids = [d["picks"][k] for k in steps if d["picks"].get(k)]
        mods = await db.mods_by_ids(ids)
        if not mods:
            await cb.answer("Сначала выбери хотя бы один мод", show_alert=True)
            return
        await state.clear()
        n = len(await db.user_builds(user.id, limit=1000)) + 1
        title = f"Сборка #{n}"
        await db.save_build(user.id, title, [m.id for m in mods])
        await show(cb, f"📦 <b>{title}</b> сохранена. Отправляю файлы…")
        await deliver(bot, user.id, title, mods)
        await bot.send_message(
            user.id,
            f"✅ <b>{title} готова.</b>\n\n" + install_steps(mods),
            reply_markup=kb([btn("📂 Мои сборки", Nav(to="builds")), btn("🛠 Ещё одну", Nav(to="builder"))],
                            [HOME()]),
        )
        return


def install_steps(mods: list[Mod]) -> str:
    lines = ["<b>Как поставить</b>",
             "1. Закрой игру и лаунчер.",
             "2. Сделай копию файлов, которые будешь заменять.",
             "3. Ставь моды по порядку сверху вниз: сначала графика, потом остальное. "
             "Если два мода меняют один файл, остаётся тот, что поставлен последним."]
    with_notes = [m for m in mods if m.install and not m.example]
    for k, m in enumerate(with_notes, start=4):
        lines.append(f"{k}. {escape(m.title)}: {escape(m.install)}")
    lines.append(f"{4 + len(with_notes)}. Запусти игру и проверь настройки через 🎯 Подбор настроек.")
    return "\n".join(lines)


async def deliver(bot: Bot, chat_id: int, title: str, mods: list[Mod]) -> None:
    files = [m for m in mods if m.file_id]
    links = [m for m in mods if not m.file_id and m.url]
    missing = [m for m in mods if not m.file_id and not m.url]
    for start in range(0, len(files), 10):
        chunk = files[start:start + 10]
        if len(chunk) == 1:
            m = chunk[0]
            await bot.send_document(chat_id, m.file_id, caption=f"{cat_label(m.category)}: <b>{escape(m.title)}</b>")
        else:
            media = [InputMediaDocument(media=m.file_id, caption=f"{cat_label(m.category)}: <b>{escape(m.title)}</b>")
                     for m in chunk]
            await bot.send_media_group(chat_id, media)
        await asyncio.sleep(0.4)
    if links:
        rows = [[InlineKeyboardButton(text=f"🔗 {m.title}"[:60], url=m.url)] for m in links]
        await bot.send_message(chat_id, f"🔗 <b>{escape(title)}: ссылки</b>", reply_markup=kb(*rows))
    if missing:
        names = "\n".join(f"• {escape(m.title)}" for m in missing)
        await bot.send_message(chat_id, f"ℹ Для этих модов файла пока нет:\n{names}")


@router.callback_query(SavedCb.filter())
async def cb_saved(cb: CallbackQuery, callback_data: SavedCb, user: User, cfg: Config, db: Database, bot: Bot) -> None:
    b = await db.get_build(callback_data.id, user.id)
    if not b:
        await cb.answer("Сборка не найдена", show_alert=True)
        return
    act = callback_data.act
    if act == "del":
        await show(cb, f"Удалить «{escape(b.title)}»?",
                   kb([btn("🗑 Да, удалить", SavedCb(id=b.id, act="delok")), btn("Нет", SavedCb(id=b.id))]))
        return
    if act == "delok":
        await db.delete_build(b.id, user.id)
        await show(cb, "🗑 Сборка удалена.", kb([btn("📂 Мои сборки", Nav(to="builds")), HOME()]))
        return
    mods = await db.mods_by_ids(b.mod_ids)
    if act == "get":
        if not user.premium(int(time.time())):
            await paywall(cb, user, cfg, "Скачивание сборок")
            return
        await cb.answer("Отправляю…")
        await deliver(bot, user.id, b.title, mods)
        return
    lines = [f"📦 <b>{escape(b.title)}</b> · {fmt_date(b.created_at)}", ""]
    lines += [f"{cat_label(m.category)}: <b>{escape(m.title)}</b>" for m in mods] or ["Моды из сборки удалены из каталога."]
    gone = len(b.mod_ids) - len(mods)
    if gone > 0:
        lines.append(f"\n⚠ {gone} мод. из этой сборки уже удалены из каталога.")
    rows = [[btn("📥 Скачать снова", SavedCb(id=b.id, act="get"))]] if mods else []
    rows.append([btn("🗑 Удалить", SavedCb(id=b.id, act="del")), btn("◀ Сборки", Nav(to="builds"))])
    await show(cb, "\n".join(lines), kb(*rows))
