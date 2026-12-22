"""Premium settings picker: eight short steps, then every GTA V graphics option for this PC."""
from __future__ import annotations

import time
from html import escape

from aiogram import Bot, F, Router
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.types import BufferedInputFile, CallbackQuery, Message

from ..catalog import FITS
from ..config import Config
from ..db import Database, User
from ..hardware import (CPU_TIERS, GOALS, GPU_SERIES, PC, RESOLUTIONS, VENDORS, Advice, gpu_by_name, gpus_in_series,
                        parse_cpu, parse_gpu, recommend)
from ..ui import HOME, BuildCb, Nav, PickCb, btn, kb, show
from .premium import paywall

router = Router(name="picker")
STEPS = ["gpu", "cpu", "ram", "disk", "dev", "res", "hz", "goal"]


class Picker(StatesGroup):
    gpu = State()
    cpu = State()
    flow = State()


def head(step: str) -> str:
    n = STEPS.index(step) + 1
    return f"🎯 <b>Подбор настроек</b> · шаг {n} из {len(STEPS)}\n" + "🟩" * (n - 1) + "🔳" + "⬜" * (len(STEPS) - n) + "\n\n"


def back(step: str):
    i = STEPS.index(step)
    return btn("◀ Назад", PickCb(act="back", val=STEPS[i - 1])) if i else HOME()


def pc_line(pc: PC) -> str:
    return (f"🎮 {escape(pc.gpu)} ({pc.vram} ГБ) · 🧠 {escape(pc.cpu)} · 🧩 {pc.ram} ГБ · "
            f"💽 {'SSD' if pc.ssd else 'HDD'}{' · 💻 ноутбук' if pc.laptop else ''}\n"
            f"🖥 {RESOLUTIONS[pc.res][0]} · {pc.hz} Гц · {GOALS[pc.goal][0]}")


# --- step screens ---------------------------------------------------------
async def ask_gpu(event, state: FSMContext) -> None:
    await state.set_state(Picker.gpu)
    rows = [[btn(label, PickCb(act="vendor", val=v))] for v, label in VENDORS]
    rows.append([HOME()])
    await show(event, head("gpu") + "🎮 <b>Видеокарта</b>\n\nНапиши модель сообщением, например <code>RTX 3060</code>, "
                      "<code>GTX 1050 Ti</code>, <code>RX 580</code>. Или выбери кнопками.\n\n"
                      "Где посмотреть: Диспетчер задач → Производительность → Графический процессор.", kb(*rows))


async def ask_cpu(event, state: FSMContext) -> None:
    await state.set_state(Picker.cpu)
    rows = [[btn(label, PickCb(act="cpu", val=key))] for key, label, _ in CPU_TIERS]
    rows.append([back("cpu")])
    await show(event, head("cpu") + "🧠 <b>Процессор</b>\n\nНапиши модель, например <code>i5-10400F</code>, "
                      "<code>Ryzen 5 3600</code>, <code>Xeon E5-2650 v2</code>. Или выбери примерный уровень.\n\n"
                      "Где посмотреть: Диспетчер задач → Производительность → ЦП.", kb(*rows))


async def ask_choice(event, state: FSMContext, step: str) -> None:
    await state.set_state(Picker.flow)
    d = await state.get_data()
    if step == "ram":
        text, opts = "🧩 <b>Оперативная память</b>", [("4–6 ГБ", "6"), ("8 ГБ", "8"), ("16 ГБ", "16"), ("32 ГБ и больше", "32")]
    elif step == "disk":
        text, opts = "💽 <b>На каком диске стоит GTA V?</b>", [("SSD / NVMe", "ssd"), ("Жёсткий диск HDD", "hdd")]
    elif step == "dev":
        hint = "\n\nПохоже на ноутбук по названию видеокарты." if d.get("laptop_hint") else ""
        text, opts = "💻 <b>Компьютер или ноутбук?</b>" + hint, [("🖥 Компьютер", "pc"), ("💻 Ноутбук", "laptop")]
    elif step == "res":
        text = "🖥 <b>Разрешение, в котором играешь</b>"
        opts = [(label, key) for key, (label, _) in RESOLUTIONS.items()]
    elif step == "hz":
        text, opts = "⏱ <b>Частота монитора</b>", [("60 Гц", "60"), ("75 Гц", "75"), ("120–144 Гц", "144"), ("165 Гц и выше", "165")]
    else:
        text = ("🎚 <b>Что важнее?</b>\n\n⚡ FPS: плавность в перестрелках и в людных местах.\n"
                "⚖ Баланс: красиво и без просадок.\n🎨 Красота: максимум картинки, FPS пониже.")
        opts = [(label, key) for key, (label, _) in GOALS.items()]
    rows = [[btn(label, PickCb(act=step, val=val))] for label, val in opts]
    rows.append([back(step)])
    await show(event, head(step) + text, kb(*rows))


async def next_after(event, state: FSMContext, step: str, db: Database, user: User) -> None:
    i = STEPS.index(step)
    if i + 1 < len(STEPS):
        nxt = STEPS[i + 1]
        if nxt == "cpu":
            await ask_cpu(event, state)
        else:
            await ask_choice(event, state, nxt)
    else:
        await show_result(event, state, db, user)


# --- result ---------------------------------------------------------------
def result_text(pc: PC, adv: Advice) -> str:
    lines = ["🎯 <b>Настройки GTA V под твой ПК</b>", pc_line(pc), f"Профиль: <b>{adv.profile}</b>", ""]
    for section, items in adv.settings:
        lines.append(f"<b>{section}</b>")
        lines += [f"• {name}: <b>{value}</b>" for name, value in items]
        lines.append("")
    lines.append("<b>Советы</b>")
    lines += adv.notes
    lines += ["", f"🧩 Редукс: твоему ПК подходят моды {FITS[adv.max_weight]}."]
    return "\n".join(lines)


def result_plain(pc: PC, adv: Advice) -> str:
    import re
    strip = lambda s: re.sub(r"<[^>]+>", "", s)  # noqa: E731
    out = ["Настройки GTA V (Настройки → Графика)", strip(pc_line(pc)), f"Профиль: {adv.profile}", ""]
    for section, items in adv.settings:
        out.append(f"[{section}]")
        out += [f"{name}: {value}" for name, value in items]
        out.append("")
    out.append("[Советы]")
    out += [strip(n) for n in adv.notes]
    return "\n".join(out)


def result_kb(pc: PC, adv: Advice):
    goals = [btn(("• " if k == pc.goal else "") + label, PickCb(act="regoal", val=k)) for k, (label, _) in GOALS.items()]
    return kb(goals,
              [btn("🛠 Собрать редукс под этот ПК", BuildCb(act="start", val=adv.max_weight))],
              [btn("📄 Сохранить файлом", PickCb(act="txt")), btn("🔄 Другой ПК", PickCb(act="new"))],
              [HOME()])


async def show_result(event, state: FSMContext, db: Database, user: User) -> None:
    d = await state.get_data()
    pc = PC.from_dict(d["pc"])
    await db.save_pc(user.id, pc.to_dict())
    user.pc = pc.to_dict()
    await state.clear()
    adv = recommend(pc)
    await show(event, result_text(pc, adv), result_kb(pc, adv))


# --- entry ----------------------------------------------------------------
async def gate(event, user: User, cfg: Config) -> bool:
    if user.premium(int(time.time())):
        return True
    await paywall(event, user, cfg, "Подбор настроек")
    return False


@router.callback_query(Nav.filter(F.to == "picker"))
async def cb_open(cb: CallbackQuery, user: User, cfg: Config, state: FSMContext) -> None:
    if not await gate(cb, user, cfg):
        return
    await state.clear()
    if user.pc:
        pc = PC.from_dict(user.pc)
        await show(cb, "🎯 <b>Подбор настроек</b>\n\nТвой сохранённый ПК:\n" + pc_line(pc),
                   kb([btn("✅ Подобрать для него", PickCb(act="saved"))],
                      [btn("🔄 Ввести заново", PickCb(act="new"))], [HOME()]))
        return
    await state.update_data(pc={})
    await ask_gpu(cb, state)


@router.message(Picker.gpu, F.text, ~F.text.startswith("/"))
async def on_gpu_text(message: Message, state: FSMContext, user: User, cfg: Config) -> None:
    if not await gate(message, user, cfg):
        return
    gpu, laptop = parse_gpu(message.text)
    rows = [[btn(label, PickCb(act="vendor", val=v))] for v, label in VENDORS]
    if not gpu:
        await message.answer(f"🤔 Не нашёл видеокарту «{escape(message.text[:60])}». Напиши иначе "
                             f"(например <code>GTX 1660 Super</code>) или выбери кнопками.", reply_markup=kb(*rows, [HOME()]))
        return
    await state.update_data(gpu_guess=gpu.name, laptop_hint=laptop)
    await message.answer(f"🎮 Это <b>{gpu.name}</b> ({gpu.vram} ГБ)?",
                         reply_markup=kb([btn("✅ Да", PickCb(act="gpu", val=gpu.name)),
                                          btn("✏ Нет, выбрать кнопками", PickCb(act="vendor", val=_vendor(gpu.series)))]))


@router.message(Picker.cpu, F.text, ~F.text.startswith("/"))
async def on_cpu_text(message: Message, state: FSMContext, user: User, cfg: Config) -> None:
    if not await gate(message, user, cfg):
        return
    cpu = parse_cpu(message.text)
    if not cpu:
        rows = [[btn(label, PickCb(act="cpu", val=key))] for key, label, _ in CPU_TIERS]
        await message.answer(f"🤔 Не узнал процессор «{escape(message.text[:60])}». Напиши как в Диспетчере задач "
                             f"(например <code>i5-9400F</code>) или выбери уровень.", reply_markup=kb(*rows))
        return
    d = await state.get_data()
    pc = d.get("pc", {})
    pc.update(cpu=cpu.name, cpu_score=cpu.score)
    upd = {"pc": pc}
    if cpu.laptop:
        upd["laptop_hint"] = True
    await state.update_data(**upd)
    await message.answer(f"🧠 Процессор: <b>{escape(cpu.name)}</b>. Принято.")
    await ask_choice(message, state, "ram")


def _vendor(series: str) -> str:
    return next(v for k, v, _ in GPU_SERIES if k == series)


@router.callback_query(PickCb.filter())
async def cb_pick(cb: CallbackQuery, callback_data: PickCb, state: FSMContext, user: User, cfg: Config,
                  db: Database, bot: Bot) -> None:
    if not await gate(cb, user, cfg):
        return
    act, val = callback_data.act, callback_data.val
    d = await state.get_data()
    pc = d.get("pc") or {}

    if act == "new":
        await state.clear()
        await state.update_data(pc={})
        await ask_gpu(cb, state)
        return
    if act in ("saved", "regoal", "txt"):
        if not user.pc:
            await state.update_data(pc={})
            await ask_gpu(cb, state)
            return
        pc_obj = PC.from_dict(user.pc)
        if act == "regoal" and val in GOALS:
            pc_obj.goal = val
            await db.save_pc(user.id, pc_obj.to_dict())
        adv = recommend(pc_obj)
        if act == "txt":
            await cb.answer()
            data = result_plain(pc_obj, adv).encode("utf-8")
            await bot.send_document(user.id, BufferedInputFile(data, filename="gta5_settings.txt"),
                                    caption="📄 Настройки под твой ПК. Открой рядом с игрой и выставляй по списку.")
            return
        await show(cb, result_text(pc_obj, adv), result_kb(pc_obj, adv))
        return
    if act == "back":
        if val == "gpu":
            await ask_gpu(cb, state)
        elif val == "cpu":
            await ask_cpu(cb, state)
        elif val in STEPS:
            await ask_choice(cb, state, val)
        return
    if act == "vendor":
        series = [(k, label) for k, v, label in GPU_SERIES if v == val]
        rows = [[btn(label, PickCb(act="series", val=k))] for k, label in series]
        rows.append([btn("◀ Назад", PickCb(act="back", val="gpu"))])
        await show(cb, head("gpu") + "🎮 Выбери серию:", kb(*rows))
        return
    if act == "series":
        gpus = gpus_in_series(val)
        rows, row = [], []
        for g in gpus:
            row.append(btn(g.name, PickCb(act="gpu", val=g.name)))
            if len(row) == 2:
                rows.append(row)
                row = []
        if row:
            rows.append(row)
        rows.append([btn("◀ Серии", PickCb(act="vendor", val=_vendor(val)))])
        await show(cb, head("gpu") + "🎮 Выбери модель:", kb(*rows))
        return
    if act == "gpu":
        g = gpu_by_name(val)
        if not g:
            await cb.answer("Не нашёл такую модель", show_alert=True)
            return
        pc.update(gpu=g.name, gpu_score=g.score, vram=g.vram)
        await state.update_data(pc=pc)
        await ask_cpu(cb, state)
        return
    if act == "cpu":
        tier = next((t for t in CPU_TIERS if t[0] == val), None)
        if not tier:
            return
        pc.update(cpu=f"ЦП уровня {CPU_TIERS.index(tier) + 1}/{len(CPU_TIERS)}", cpu_score=tier[2])
        await state.update_data(pc=pc)
        await ask_choice(cb, state, "ram")
        return

    # one-tap steps
    if "gpu" not in pc or "cpu" not in pc:
        await state.update_data(pc={})
        await ask_gpu(cb, state)
        return
    if act == "ram":
        pc["ram"] = int(val)
    elif act == "disk":
        pc["ssd"] = val == "ssd"
    elif act == "dev":
        pc["laptop"] = val == "laptop"
    elif act == "res" and val in RESOLUTIONS:
        pc["res"] = val
    elif act == "hz":
        pc["hz"] = int(val)
    elif act == "goal" and val in GOALS:
        pc["goal"] = val
    else:
        return
    await state.update_data(pc=pc)
    await next_after(cb, state, act, db, user)
