"""Redux categories, in the order the builder walks through them, and the starter examples."""
from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Category:
    key: str
    emoji: str
    title: str
    hint: str  # one line shown on the builder step


CATEGORIES: list[Category] = [
    Category("graphics", "🌅", "Графика и таймцикл", "Цвета, небо, освещение: главная часть редукса."),
    Category("weather", "🌦", "Погода", "Облака, дождь, туман и ночь."),
    Category("weapons", "🔫", "Модели оружия", "Как выглядит оружие в руках."),
    Category("sounds", "🔊", "Звуки выстрелов", "Звук стрельбы и попаданий."),
    Category("crosshair", "🎯", "Прицел", "Точка, крест или круг в центре экрана."),
    Category("hud", "🧭", "Худ, карта, хит-маркеры", "Интерфейс, миникарта и отметки попаданий."),
    Category("effects", "💥", "Кровь и эффекты", "Кровь, вспышки, дым, искры."),
    Category("cars", "🚗", "Машины и тюнинг", "Модели, фары, отражения."),
    Category("fps", "⚡", "FPS-пак и оптимизация", "Лёгкие текстуры и чистка лишнего для слабых ПК."),
]
BY_KEY = {c.key: c for c in CATEGORIES}

WEIGHTS = {1: "🟢 лёгкий", 2: "🟡 средний", 3: "🔴 тяжёлый"}
FITS = {1: "с отметкой 🟢", 2: "с отметкой 🟢 и 🟡", 3: "любые: 🟢, 🟡 и 🔴"}


def cat_label(key: str) -> str:
    c = BY_KEY.get(key)
    return f"{c.emoji} {c.title}" if c else key


# Placeholders so the builder is not empty on first launch. They carry no files
# and are marked as examples: replace them with real mods in /admin.
EXAMPLES: list[tuple[str, str, str, int]] = [
    ("graphics", "Сочный таймцикл", "Яркие цвета и тёплый закат.", 2),
    ("graphics", "Тёмный реализм", "Приглушённые цвета и глубокие тени.", 3),
    ("graphics", "Чистая картинка", "Лёгкая цветокоррекция почти без потери FPS.", 1),
    ("weather", "Ясное небо", "Меньше облаков, светлые ночи.", 1),
    ("weather", "Кино-туман", "Плотный туман и мягкий свет.", 2),
    ("weapons", "Чёрный металл", "Тёмные матовые модели.", 2),
    ("weapons", "Стандарт HD", "Обычные модели в высоком разрешении.", 1),
    ("sounds", "Глухие выстрелы", "Тяжёлый низкий звук.", 1),
    ("sounds", "Звонкие выстрелы", "Резкий звук с эхом.", 1),
    ("crosshair", "Точка", "Маленькая точка в центре.", 1),
    ("crosshair", "Крест", "Тонкий крест с разрывом.", 1),
    ("hud", "Минимал худ", "Тонкие полосы и тёмная карта.", 1),
    ("hud", "Хит-маркер X", "Белый крест при попадании.", 1),
    ("effects", "Без крови", "Убирает кровь и лишние частицы.", 1),
    ("effects", "Яркие вспышки", "Заметные вспышки и искры.", 2),
    ("cars", "Ксенон", "Белые яркие фары.", 1),
    ("cars", "Глянец", "Сильные отражения на кузове.", 3),
    ("fps", "FPS Boost", "Упрощённые деревья и трава.", 1),
]


async def seed_examples(db) -> int:
    if await db.count_mods():
        return 0
    for cat, title, desc, weight in EXAMPLES:
        await db.add_mod(cat, f"{title} (пример)", desc, weight=weight, example=True,
                         install="Пример без файла. Админ заменяет его настоящим модом в /admin.")
    return len(EXAMPLES)
