"""Gate tests discovered from the source, so a new admin entry point is covered without editing this file."""
import re
from datetime import datetime, timezone
from pathlib import Path

from aiogram.types import CallbackQuery, Chat, Message, Update

from reduxbot.handlers.premium import make_payload
from conftest import ADMIN, USER

SRC = (Path(__file__).parent.parent / "reduxbot" / "handlers" / "admin.py").read_text(encoding="utf-8")
ADMIN_ACTS = sorted(set(re.findall(r'AdmCb\.filter\(F\.act == "(\w+)"\)', SRC)))
ADMIN_CMDS = sorted(set(re.findall(r'Command\("(\w+)"\)', SRC)))


def test_discovery_found_entries():
    assert len(ADMIN_ACTS) >= 10 and "admin" in ADMIN_CMDS and "refund" in ADMIN_CMDS


async def test_non_admin_callbacks_do_nothing(h):
    await h.send("/start")
    mods, stats = await h.db.count_mods(), await h.db.stats()
    for act in ADMIN_ACTS:
        h.s.calls.clear()
        await h.press(f"adm:{act}:1")
        answers = h.s.of("AnswerCallbackQuery")
        assert answers and "устарела" in (answers[-1].text or ""), act  # fell through to the fallback
        assert not h.s.of("EditMessageText"), act
    assert await h.db.count_mods() == mods and await h.db.stats() == stats


async def test_non_admin_commands_do_nothing(h):
    await h.pay(make_payload(USER, 7, 100), 100, "c1")
    for cmd in ADMIN_CMDS:
        h.s.calls.clear()
        await h.send(f"/{cmd} {USER} 5")
        assert not h.s.of("RefundStarPayment"), cmd
        assert all("Админка" not in t for t in h.s.texts()), cmd
    assert (await h.db.stats())["refunds"] == 0


async def test_group_updates_are_ignored(h):
    gid = -100123
    for text in ("/admin", "/start", "/premium", "hello"):
        h.s.calls.clear()
        msg = Message(message_id=1, date=datetime.now(timezone.utc), chat=Chat(id=gid, type="supergroup"),
                      from_user=h.tg(ADMIN), text=text)
        await h.dp.feed_update(h.bot, Update(update_id=900 + len(text), message=msg))
        assert not h.s.calls, text
    msg = Message(message_id=2, date=datetime.now(timezone.utc), chat=Chat(id=gid, type="group"), text="x")
    cb = CallbackQuery(id="g1", from_user=h.tg(ADMIN), chat_instance="g", message=msg, data="adm:home:")
    h.s.calls.clear()
    await h.dp.feed_update(h.bot, Update(update_id=999, callback_query=cb))
    assert not h.s.of("EditMessageText") and not h.s.of("SendMessage")


async def test_invoice_not_payable_from_forwarded_copy(h):
    await h.press("nav:premium")
    await h.press(h.button("Купить"))
    inv = h.s.of("SendInvoice")[-1]
    assert inv.start_parameter == "premium"
    await h.precheckout(inv.payload, 100, uid=USER + 7)  # a stranger paying someone else's invoice
    assert h.s.of("AnswerPreCheckoutQuery")[-1].ok is False


async def test_deep_link_opens_premium(h):
    await h.send("/start premium")
    assert "Премиум · 100 ⭐" in h.s.last_text()


async def test_refund_issued_elsewhere_still_takes_days_back(h):
    from aiogram.types import RefundedPayment
    await h.pay(make_payload(USER, 7, 100), 100, "cZ")
    rp = RefundedPayment(currency="XTR", total_amount=100, invoice_payload="x", telegram_payment_charge_id="cZ")
    await h.send(None, refunded_payment=rp)
    await h.send(None, refunded_payment=rp)  # seen twice, undone once
    assert not (await h.db.get_user(USER)).premium()
    assert (await h.db.stats())["refunds"] == 1


async def test_saved_build_of_another_user_is_hidden(h):
    await h.db.add_premium_days(USER, 7)
    bid = await h.db.save_build(ADMIN, "secret", [1])
    await h.send("/start")
    h.s.calls.clear()
    await h.press(f"sb:{bid}:get")
    assert not h.s.of("SendMediaGroup") and not h.s.of("SendDocument")
    assert "не найдена" in (h.s.of("AnswerCallbackQuery")[-1].text or "")


async def test_concurrent_payments_both_count(h):
    import asyncio, time
    t0 = int(time.time())
    p = make_payload(USER, 7, 100)
    await asyncio.gather(h.pay(p, 100, "a"), h.pay(p, 100, "b"), h.pay(p, 100, "a"))
    until = (await h.db.get_user(USER)).premium_until
    assert abs(until - (t0 + 14 * 86400)) < 5
