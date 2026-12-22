"""Hardware database, parsing of typed GPU/CPU names, and the GTA V settings picker.

Scores are relative performance: GPU 100 = GTX 1060 6 GB, CPU 82 = Core i5-10400.
They are rounded estimates for choosing settings, not benchmark results.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field


# ---------------------------------------------------------------------------
# GPUs: (name, score, vram GB, series key)
# ---------------------------------------------------------------------------
@dataclass(frozen=True)
class GPU:
    name: str
    score: int
    vram: int
    series: str

    @property
    def key(self) -> str:
        return norm_gpu(self.name)


_GPUS = [
    # NVIDIA GT / GTX 700–900
    ("GT 710", 8, 2, "nv9"), ("GT 730", 12, 2, "nv9"), ("GTX 750", 32, 1, "nv9"), ("GTX 750 Ti", 38, 2, "nv9"),
    ("GTX 760", 55, 2, "nv9"), ("GTX 770", 68, 2, "nv9"), ("GTX 780", 78, 3, "nv9"), ("GTX 950", 50, 2, "nv9"),
    ("GTX 960", 60, 2, "nv9"), ("GTX 970", 88, 4, "nv9"), ("GTX 980", 100, 4, "nv9"), ("GTX 980 Ti", 125, 6, "nv9"),
    # GTX 10
    ("GT 1030", 28, 2, "nv10"), ("GTX 1050", 52, 2, "nv10"), ("GTX 1050 Ti", 65, 4, "nv10"),
    ("GTX 1060 3GB", 92, 3, "nv10"), ("GTX 1060", 100, 6, "nv10"), ("GTX 1070", 133, 8, "nv10"),
    ("GTX 1070 Ti", 148, 8, "nv10"), ("GTX 1080", 165, 8, "nv10"), ("GTX 1080 Ti", 210, 11, "nv10"),
    # GTX 16
    ("GTX 1630", 50, 4, "nv16"), ("GTX 1650", 72, 4, "nv16"), ("GTX 1650 Super", 95, 4, "nv16"),
    ("GTX 1660", 112, 6, "nv16"), ("GTX 1660 Super", 125, 6, "nv16"), ("GTX 1660 Ti", 128, 6, "nv16"),
    # RTX 20
    ("RTX 2060", 140, 6, "nv20"), ("RTX 2060 Super", 162, 8, "nv20"), ("RTX 2070", 172, 8, "nv20"),
    ("RTX 2070 Super", 190, 8, "nv20"), ("RTX 2080", 200, 8, "nv20"), ("RTX 2080 Super", 210, 8, "nv20"),
    ("RTX 2080 Ti", 245, 11, "nv20"),
    # RTX 30
    ("RTX 3050", 120, 8, "nv30"), ("RTX 3060", 170, 12, "nv30"), ("RTX 3060 Ti", 210, 8, "nv30"),
    ("RTX 3070", 235, 8, "nv30"), ("RTX 3070 Ti", 250, 8, "nv30"), ("RTX 3080", 290, 10, "nv30"),
    ("RTX 3080 Ti", 320, 12, "nv30"), ("RTX 3090", 330, 24, "nv30"), ("RTX 3090 Ti", 350, 24, "nv30"),
    # RTX 40
    ("RTX 4060", 195, 8, "nv40"), ("RTX 4060 Ti", 230, 8, "nv40"), ("RTX 4070", 280, 12, "nv40"),
    ("RTX 4070 Super", 320, 12, "nv40"), ("RTX 4070 Ti", 340, 12, "nv40"), ("RTX 4070 Ti Super", 360, 16, "nv40"),
    ("RTX 4080", 400, 16, "nv40"), ("RTX 4080 Super", 410, 16, "nv40"), ("RTX 4090", 500, 24, "nv40"),
    # RTX 50
    ("RTX 5050", 180, 8, "nv50"), ("RTX 5060", 235, 8, "nv50"), ("RTX 5060 Ti", 265, 16, "nv50"),
    ("RTX 5070", 330, 12, "nv50"), ("RTX 5070 Ti", 400, 16, "nv50"), ("RTX 5080", 450, 16, "nv50"),
    ("RTX 5090", 600, 32, "nv50"),
    # AMD RX 400/500
    ("RX 460", 42, 2, "amd5"), ("RX 470", 85, 4, "amd5"), ("RX 480", 95, 8, "amd5"), ("RX 550", 30, 2, "amd5"),
    ("RX 560", 45, 4, "amd5"), ("RX 570", 92, 4, "amd5"), ("RX 580", 100, 8, "amd5"), ("RX 590", 108, 8, "amd5"),
    ("RX Vega 56", 135, 8, "amd5"), ("RX Vega 64", 150, 8, "amd5"),
    # RX 5000
    ("RX 5500 XT", 100, 4, "amd50"), ("RX 5600 XT", 145, 6, "amd50"), ("RX 5700", 160, 8, "amd50"),
    ("RX 5700 XT", 175, 8, "amd50"),
    # RX 6000
    ("RX 6400", 65, 4, "amd60"), ("RX 6500 XT", 75, 4, "amd60"), ("RX 6600", 170, 8, "amd60"),
    ("RX 6600 XT", 195, 8, "amd60"), ("RX 6650 XT", 200, 8, "amd60"), ("RX 6700", 215, 10, "amd60"),
    ("RX 6700 XT", 235, 12, "amd60"), ("RX 6750 XT", 245, 12, "amd60"), ("RX 6800", 280, 16, "amd60"),
    ("RX 6800 XT", 320, 16, "amd60"), ("RX 6900 XT", 340, 16, "amd60"), ("RX 6950 XT", 355, 16, "amd60"),
    # RX 7000
    ("RX 7600", 200, 8, "amd70"), ("RX 7600 XT", 210, 16, "amd70"), ("RX 7700 XT", 290, 12, "amd70"),
    ("RX 7800 XT", 330, 16, "amd70"), ("RX 7900 GRE", 350, 16, "amd70"), ("RX 7900 XT", 400, 20, "amd70"),
    ("RX 7900 XTX", 450, 24, "amd70"),
    # RX 9000
    ("RX 9060 XT", 260, 16, "amd90"), ("RX 9070", 360, 16, "amd90"), ("RX 9070 XT", 400, 16, "amd90"),
    # Intel Arc
    ("Arc A380", 60, 6, "arc"), ("Arc A580", 150, 8, "arc"), ("Arc A750", 175, 8, "arc"),
    ("Arc A770", 190, 16, "arc"), ("Arc B570", 190, 10, "arc"), ("Arc B580", 210, 12, "arc"),
    # Integrated
    ("Intel HD Graphics", 6, 1, "igpu"), ("Intel UHD Graphics", 10, 1, "igpu"), ("Intel Iris Xe", 25, 2, "igpu"),
    ("Radeon Vega 8", 25, 2, "igpu"), ("Radeon Vega 11", 30, 2, "igpu"), ("Radeon 680M", 60, 2, "igpu"),
    ("Radeon 780M", 70, 2, "igpu"),
]
GPUS: list[GPU] = [GPU(*g) for g in _GPUS]

GPU_SERIES: list[tuple[str, str, str]] = [  # key, vendor, label
    ("nv50", "nvidia", "RTX 50"), ("nv40", "nvidia", "RTX 40"), ("nv30", "nvidia", "RTX 30"),
    ("nv20", "nvidia", "RTX 20"), ("nv16", "nvidia", "GTX 16"), ("nv10", "nvidia", "GTX 10"),
    ("nv9", "nvidia", "GTX 700–900 / GT"),
    ("amd90", "amd", "RX 9000"), ("amd70", "amd", "RX 7000"), ("amd60", "amd", "RX 6000"),
    ("amd50", "amd", "RX 5000"), ("amd5", "amd", "RX 400 / 500 / Vega"),
    ("arc", "intel", "Intel Arc"), ("igpu", "igpu", "Встроенная графика"),
]
VENDORS = [("nvidia", "NVIDIA GeForce"), ("amd", "AMD Radeon"), ("intel", "Intel Arc"), ("igpu", "Встроенная")]

_LAPTOP_WORDS = ("laptop", "ноут", "mobile", "maxq", "mobil")
_GPU_NOISE = ("nvidia", "geforce", "amd", "radeon", "intel", "graphics", "видеокарта", "видюха", "gb", "гб")


def norm_gpu(s: str) -> str:
    s = s.lower().replace("ё", "е")
    s = re.sub(r"\b\d{1,2}\s*(gb|гб|g)\b", "", s)  # "8 gb" -> ""
    for w in _GPU_NOISE:
        s = s.replace(w, "")
    s = s.replace("super", "s")
    return re.sub(r"[^a-z0-9а-я]", "", s)


_GPU_KEYS = {}
for _g in GPUS:
    _GPU_KEYS[_g.key] = _g
# integrated names normalise to near-empty strings; give them readable keys
_GPU_KEYS.update({
    "hd": next(g for g in GPUS if g.name == "Intel HD Graphics"),
    "uhd": next(g for g in GPUS if g.name == "Intel UHD Graphics"),
    "irisxe": next(g for g in GPUS if g.name == "Intel Iris Xe"),
    "vega8": next(g for g in GPUS if g.name == "Radeon Vega 8"),
    "vega11": next(g for g in GPUS if g.name == "Radeon Vega 11"),
    "rxvega56": next(g for g in GPUS if g.name == "RX Vega 56"),
    "rxvega64": next(g for g in GPUS if g.name == "RX Vega 64"),
    "gtx10603": next(g for g in GPUS if g.name == "GTX 1060 3GB"),
})


def parse_gpu(text: str) -> tuple[GPU | None, bool]:
    """Find a GPU in free text. Returns (gpu, looks_like_laptop)."""
    raw = text.lower()
    laptop = any(w in raw.replace("-", "").replace(" ", "") for w in _LAPTOP_WORDS) or bool(
        re.search(r"\d{3,4}\s?m\b", raw))
    if re.search(r"1060\D*3\s*(gb|гб|g)\b", raw):
        return _GPU_KEYS["gtx10603"], laptop
    s = norm_gpu(text)
    if not s:
        return None, laptop
    if s in _GPU_KEYS:
        return _GPU_KEYS[s], laptop
    # longest known key contained in the input: "rtx3060tilaptop" -> rtx3060ti
    hits = [k for k in _GPU_KEYS if len(k) >= 3 and k in s]
    if hits:
        return _GPU_KEYS[max(hits, key=len)], laptop
    # model number only: "3060 ti", "580", "6600xt"
    m = re.search(r"(\d{3,4})(tis|ti|s|xtx|xt|gre)?", s)
    if m:
        tail = m.group(1) + (m.group(2) or "")
        cands = [g for k, g in _GPU_KEYS.items() if re.fullmatch(r"[a-z]*" + tail, k)]
        if len(cands) == 1:
            return cands[0], laptop
        if cands:  # prefer discrete desktop naming (RTX/GTX/RX) over Arc etc.
            cands.sort(key=lambda g: (g.series in ("arc", "igpu"), -g.score))
            return cands[0], laptop
    return None, laptop


def gpus_in_series(series: str) -> list[GPU]:
    return [g for g in GPUS if g.series == series]


def gpu_by_name(name: str) -> GPU | None:
    return next((g for g in GPUS if g.name == name), None)


# ---------------------------------------------------------------------------
# CPUs
# ---------------------------------------------------------------------------
@dataclass(frozen=True)
class CPU:
    name: str
    score: int
    laptop: bool = False


CPU_TIERS: list[tuple[str, str, int]] = [  # key, label, score
    ("t1", "Старый: FX, Athlon, Pentium, i3/i5 2–4 пок.", 45),
    ("t2", "Xeon E5 (X79/X99), i5/i7 6–9 пок., Ryzen 1000–2000", 66),
    ("t3", "i5/i7 10–11 пок., Ryzen 3000", 82),
    ("t4", "i5 12–14 пок., Ryzen 5000", 100),
    ("t5", "i7/i9 13–14 пок., Ryzen 7000/9000, X3D", 118),
]

_INTEL_GEN = {2: 45, 3: 50, 4: 55, 5: 57, 6: 62, 7: 66, 8: 74, 9: 78, 10: 82, 11: 90, 12: 105, 13: 112, 14: 115}
_INTEL_TIER = {3: 0.8, 5: 1.0, 7: 1.12, 9: 1.2}
_RYZEN_SERIES = {1: 58, 2: 64, 3: 78, 4: 76, 5: 95, 7: 112, 8: 105, 9: 122}
_RYZEN_TIER = {3: 0.82, 5: 1.0, 7: 1.08, 9: 1.12}


def parse_cpu(text: str) -> CPU | None:
    s = text.lower().replace("ё", "е").replace("_", " ")
    s = s.replace("intel", "").replace("amd", "").replace("core", " ").replace("процессор", "")
    s = re.sub(r"\s+", " ", s).strip()

    # Core Ultra 5/7/9 245K, 155H ...
    m = re.search(r"ultra\s*([579])\s*-?\s*(\d{3})([a-z]*)", s)
    if m:
        tier, suf = int(m.group(1)), m.group(3)
        score = {5: 105, 7: 115, 9: 120}[tier]
        laptop = any(x in suf for x in ("h", "u", "v"))
        if laptop:
            score = int(score * 0.8)
        return CPU(f"Core Ultra {tier} {m.group(2)}{suf.upper()}", score, laptop)

    # Core i3/i5/i7/i9-XXXX(X)
    m = re.search(r"\bi\s*([3579])\s*-?\s*(\d{4,5})([a-z]*)", s)
    if m:
        tier, num, suf = int(m.group(1)), m.group(2), m.group(3)
        gen = int(num[:2]) if len(num) == 5 else int(num[0])
        if gen not in _INTEL_GEN:
            return None
        mult = _INTEL_TIER[tier]
        if gen < 8 and tier in (3, 5):  # 2c/4t i3 and 4c/4t i5 of that era
            mult -= 0.08
        score = _INTEL_GEN[gen] * mult
        laptop = any(x in suf for x in ("u", "h", "y"))
        if "u" in suf or "y" in suf:
            score *= 0.75
        elif "h" in suf:
            score *= 0.93
        elif "t" in suf:
            score *= 0.88
        return CPU(f"Core i{tier}-{num}{suf.upper()}", round(score), laptop)

    # Ryzen 3/5/7/9 XXXX(X3D)
    m = re.search(r"(?:ryzen|\br)\s*([3579])\s*-?\s*(\d{4})\s*([a-z0-9]*)", s)
    if m:
        tier, num, suf = int(m.group(1)), m.group(2), m.group(3)
        series = int(num[0])
        if series not in _RYZEN_SERIES:
            return None
        score = _RYZEN_SERIES[series] * _RYZEN_TIER[tier]
        if "x3d" in suf:
            score *= 1.15
        laptop = any(x in suf for x in ("u", "h", "hs", "hx")) and "x3d" not in suf
        if "u" in suf:
            score *= 0.8
        elif "h" in suf:
            score *= 0.92
        elif "g" in suf:
            score *= 0.95
        return CPU(f"Ryzen {tier} {num}{suf.upper()}", round(score), laptop)

    # Xeon E5-2650 v2 etc.
    m = re.search(r"xeon\s*e?5?\s*-?\s*(\d{4})\s*(?:v\s*([1-4]))?", s)
    if m:
        v = int(m.group(2) or 1)
        return CPU(f"Xeon E5-{m.group(1)} v{v}", {1: 48, 2: 52, 3: 56, 4: 58}[v])
    if re.search(r"\bfx\s*-?\s*\d{4}", s):
        return CPU("AMD FX", 35)
    if "athlon" in s:
        return CPU("Athlon", 25)
    if "pentium" in s or "celeron" in s:
        return CPU("Pentium / Celeron", 30)
    return None


# ---------------------------------------------------------------------------
# Settings picker
# ---------------------------------------------------------------------------
RESOLUTIONS = {  # key: (label, cost factor vs 1080p)
    "768": ("1366×768", 1.75), "900": ("1600×900", 1.35), "1080": ("1920×1080", 1.0),
    "1440": ("2560×1440", 0.58), "2160": ("3840×2160", 0.27),
}
GOALS = {"fps": ("⚡ Максимум FPS", 0.7), "balance": ("⚖ Баланс", 1.0), "quality": ("🎨 Красота", 1.35)}
PROFILE_NAMES = ["Минимум", "Низкие", "Средние", "Высокие", "Очень высокие", "Ультра"]


@dataclass
class PC:
    gpu: str
    gpu_score: int
    vram: int
    cpu: str
    cpu_score: int
    ram: int = 16
    ssd: bool = True
    laptop: bool = False
    res: str = "1080"
    hz: int = 60
    goal: str = "balance"

    def to_dict(self) -> dict:
        return dict(self.__dict__)

    @classmethod
    def from_dict(cls, d: dict) -> "PC":
        return cls(**{k: d[k] for k in cls.__dataclass_fields__ if k in d})


@dataclass
class Advice:
    band: int
    cpu_band: int
    budget: float
    profile: str
    settings: list[tuple[str, list[tuple[str, str]]]] = field(default_factory=list)
    notes: list[str] = field(default_factory=list)
    max_weight: int = 1


def _band(x: float, edges: tuple) -> int:
    return sum(x >= e for e in edges)


def recommend(pc: PC) -> Advice:
    eff = pc.gpu_score * (0.82 if pc.laptop else 1.0) * RESOLUTIONS[pc.res][1]
    budget = eff * GOALS[pc.goal][1]
    if pc.hz >= 144 and pc.goal != "quality":
        budget *= 0.85
    if pc.ram <= 8:
        budget *= 0.9
    b = _band(budget, (45, 80, 130, 200, 300))
    c = pc.cpu_score * (0.9 if pc.laptop else 1.0)
    cb = _band(c, (55, 70, 85, 100, 115))
    pick = lambda opts: opts[b]  # noqa: E731

    if pc.vram <= 1:
        tex = "Стандартное"
    elif pc.vram <= 3:
        tex = "Высокое"
    else:
        tex = "Очень высокое" if pc.ram >= 16 else "Высокое"
    if b == 0 and pc.vram <= 2:
        tex = "Стандартное"

    msaa = pick(["Выкл", "Выкл", "Выкл", "Выкл", "x2", "x4"])
    vendor_soft = "NVIDIA PCSS" if pc.gpu.startswith(("RTX", "GTX", "GT ")) else ("AMD CHS" if pc.gpu.startswith("RX") else "Мягче")
    dist = min([0, 30, 50, 70, 90, 100][cb], [30, 50, 70, 100, 100, 100][b])
    pop = [0, 20, 40, 60, 70, 80][cb]

    ext_dist = 0
    if b >= 5 and cb >= 4:
        ext_dist = 50
    elif b >= 4 and cb >= 3:
        ext_dist = 20

    main = [
        ("DirectX", "DirectX 11"),
        ("Разрешение", RESOLUTIONS[pc.res][0]),
        ("Частота обновления", f"{pc.hz} Гц"),
        ("FXAA", "Вкл" if msaa == "Выкл" else "Выкл"),
        ("MSAA", msaa),
        ("NVIDIA TXAA", "Выкл"),
        ("Вертикальная синхронизация", "Выкл"),
        ("Плотность населения", f"{pop}%"),
        ("Разнообразие населения", f"{pop}%"),
        ("Масштаб расстояния", f"{dist}%"),
    ]
    quality = [
        ("Качество текстур", tex),
        ("Качество шейдеров", pick(["Стандартное", "Высокое", "Очень высокое", "Очень высокое", "Очень высокое", "Очень высокое"])),
        ("Качество теней", pick(["Стандартное", "Стандартное", "Высокое", "Очень высокое", "Очень высокое", "Очень высокое"])),
        ("Качество отражений", pick(["Стандартное", "Стандартное", "Высокое", "Высокое", "Очень высокое", "Ультра"])),
        ("MSAA для отражений", "x2" if b >= 5 else "Выкл"),
        ("Качество воды", pick(["Стандартное", "Высокое", "Очень высокое", "Очень высокое", "Очень высокое", "Очень высокое"])),
        ("Качество частиц", pick(["Стандартное", "Высокое", "Высокое", "Очень высокое", "Очень высокое", "Очень высокое"])),
        ("Качество травы", pick(["Стандартное", "Стандартное", "Высокое", "Высокое", "Очень высокое", "Ультра"])),
        ("Мягкие тени", pick(["Резкие", "Мягкие", "Мягкие", "Мягче", "Мягче", vendor_soft])),
        ("Спецэффекты (Post FX)", pick(["Стандартное", "Высокое", "Высокое", "Очень высокое", "Ультра", "Ультра"])),
        ("Размытие в движении", "0"),
        ("Глубина резкости в игре", "Выкл"),
        ("Анизотропная фильтрация", pick(["x4", "x8", "x16", "x16", "x16", "x16"])),
        ("Затенение (AO)", pick(["Выкл", "Выкл", "Стандартное", "Высокое", "Высокое", "Высокое"])),
        ("Тесселяция", pick(["Выкл", "Выкл", "Стандартное", "Высокое", "Очень высокое", "Очень высокое"])),
    ]
    advanced = [
        ("Длинные тени", "Вкл" if b >= 4 else "Выкл"),
        ("Тени высокого разрешения", "Вкл" if b >= 5 else "Выкл"),
        ("Детализация при полёте", "Вкл" if b >= 5 and pc.ssd else "Выкл"),
        ("Увеличенная дальность прорисовки", f"{ext_dist}%"),
        ("Увеличенная дальность теней", "50%" if b >= 5 else "0%"),
        ("Масштабирование кадра", "Выкл"),
    ]

    notes: list[str] = []
    if cb + 1 < b:
        notes.append("🧠 <b>Упор в процессор.</b> В людных местах FPS проседает из-за CPU. Графику можно держать "
                     "как в списке, а «Масштаб расстояния» и население лучше не поднимать.")
    elif b + 1 < cb:
        notes.append("🎮 <b>Упор в видеокарту.</b> Процессор тянет больше: если FPS хватает, "
                     "подними «Масштаб расстояния», он нагружает в основном CPU.")
    if b == 0:
        notes.append("📉 Если FPS всё равно мало, поставь разрешение 1600×900 или 1366×768: это даёт больше, "
                     "чем любые другие настройки.")
    if pc.vram <= 2:
        notes.append(f"💾 У видеокарты {pc.vram} ГБ памяти: не ставь текстуры выше «{tex}», иначе будут фризы.")
    if pc.ram <= 8:
        notes.append("🧩 8 ГБ ОЗУ мало для RP-сервера: закрой браузер и оверлеи перед игрой, "
                     "файл подкачки оставь «по выбору системы».")
    if not pc.ssd:
        notes.append("🐢 Игра на HDD: текстуры и машины прогружаются с задержкой. Перенос GTA V на SSD "
                     "убирает большую часть фризов при езде.")
    if pc.laptop:
        notes.append("💻 Ноутбук: играй от зарядки, в Windows включи «Максимальная производительность», "
                     "а в панели драйвера выбери для GTA5.exe дискретную видеокарту.")
    if pc.gpu.startswith(("RTX", "GTX", "GT ")):
        notes.append(f"🟩 Панель NVIDIA: «Режим низкой задержки: Вкл», «Управление питанием: максимальная "
                     f"производительность», «Макс. частота кадров: {pc.hz}».")
    elif pc.gpu.startswith("RX"):
        notes.append(f"🟥 AMD Adrenalin: включи Radeon Anti-Lag и ограничь FPS на {pc.hz} через Frame Rate Target Control.")
    notes.append("🌅 Таймцикл-редуксы рассчитаны на «Спецэффекты» от «Очень высокое». Если картинка с редуксом "
                 "блёклая, подними этот пункт, а тени опусти на шаг.")

    max_weight = 1 if b <= 1 else 2 if b <= 3 else 3
    if pc.ram <= 8:
        max_weight = min(max_weight, 2)
    return Advice(b, cb, round(budget), PROFILE_NAMES[b],
                  [("Основные", main), ("Графика", quality), ("Расширенные", advanced)], notes, max_weight)
