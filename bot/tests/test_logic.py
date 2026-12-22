from reduxbot.hardware import PC, parse_cpu, parse_gpu, recommend
from reduxbot.handlers.premium import check_order, make_payload
from reduxbot.config import Config
from reduxbot.premium import DAY, extend_until, fmt_left, shorten_until

CFG = Config(token="1:x", admins=frozenset(), price=100, days=7)


def test_extend_adds_to_remaining_time():
    now = 1_000_000
    assert extend_until(now, 0, 7) == now + 7 * DAY
    assert extend_until(now, now + 2 * DAY, 7) == now + 9 * DAY
    assert extend_until(now, now - 5 * DAY, 7) == now + 7 * DAY  # expired: count from now


def test_refund_never_goes_into_past():
    now = 1_000_000
    assert shorten_until(now, now + 9 * DAY, 7) == now + 2 * DAY
    assert shorten_until(now, now + 3 * DAY, 7) == now


def test_fmt_left():
    assert fmt_left(DAY * 6 + 3 * 3600, 0) == "6 дней 3 ч"
    assert fmt_left(100, 200) == "закончился"


def test_order_checks():
    p = make_payload(5, 7, 100)
    assert check_order(p, "XTR", 100, 5, CFG) is None
    assert check_order(p, "XTR", 100, 6, CFG)            # someone else's invoice
    assert check_order(p, "XTR", 1, 5, CFG)              # wrong amount
    assert check_order(p, "USD", 100, 5, CFG)            # wrong currency
    assert check_order(make_payload(5, 30, 100), "XTR", 100, 5, CFG)  # tampered days
    assert check_order("garbage", "XTR", 100, 5, CFG)


def test_gpu_parsing():
    cases = {"RTX 3060": "RTX 3060", "rtx 3060 ti": "RTX 3060 Ti", "1660 super": "GTX 1660 Super",
             "rx 580 8gb": "RX 580", "6600xt": "RX 6600 XT", "gtx 1060 3gb": "GTX 1060 3GB",
             "GeForce GTX 1050 Ti": "GTX 1050 Ti", "2060s": "RTX 2060 Super", "arc a770": "Arc A770",
             "RX 7900 XTX": "RX 7900 XTX", "vega 8": "Radeon Vega 8"}
    for text, name in cases.items():
        g, _ = parse_gpu(text)
        assert g and g.name == name, (text, g)
    assert parse_gpu("RTX 4060 Laptop")[1] is True
    assert parse_gpu("какая-то карта")[0] is None


def test_cpu_parsing():
    assert parse_cpu("i5-10400F").score == 82
    assert parse_cpu("Ryzen 5 5600X").name == "Ryzen 5 5600X"
    assert parse_cpu("Ryzen 7 5800X3D").score > parse_cpu("Ryzen 7 5800X").score
    assert parse_cpu("i7-12700H").laptop
    assert parse_cpu("xeon e5-2650 v2").name == "Xeon E5-2650 v2"
    assert parse_cpu("hello") is None


def _pc(**kw):
    base = dict(gpu="RTX 3060", gpu_score=170, vram=12, cpu="i5", cpu_score=82, ram=16, ssd=True, res="1080", hz=60,
                goal="balance")
    base.update(kw)
    return PC(**base)


def test_recommend_scales_with_hardware():
    weak = recommend(_pc(gpu="GTX 750 Ti", gpu_score=38, vram=2, cpu_score=45, ram=8, ssd=False))
    mid = recommend(_pc())
    top = recommend(_pc(gpu="RTX 4090", gpu_score=500, vram=24, cpu_score=130, ram=32))
    assert weak.band < mid.band < top.band
    assert weak.max_weight == 1 and top.max_weight == 3
    tex = lambda a: dict(a.settings[1][1])["Качество текстур"]  # noqa: E731
    assert tex(weak) == "Стандартное" and tex(top) == "Очень высокое"
    assert any("HDD" in n for n in weak.notes) and any("8 ГБ" in n for n in weak.notes)


def test_goal_and_resolution_change_profile():
    assert recommend(_pc(goal="fps")).band <= recommend(_pc(goal="balance")).band <= recommend(_pc(goal="quality")).band
    assert recommend(_pc(res="2160")).band < recommend(_pc(res="1080")).band


def test_cpu_bottleneck_note():
    adv = recommend(_pc(gpu="RTX 4070", gpu_score=280, cpu_score=45))
    assert any("Упор в процессор" in n for n in adv.notes)
