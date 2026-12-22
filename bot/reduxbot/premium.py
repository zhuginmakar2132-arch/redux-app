"""Premium time arithmetic. All timestamps are Unix seconds (UTC)."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

DAY = 86400
try:
    from zoneinfo import ZoneInfo
    MSK = ZoneInfo("Europe/Moscow")
except Exception:  # no tz database on the host
    MSK = timezone(timedelta(hours=3))

MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"]


def extend_until(now: int, current_until: int, days: int) -> int:
    """A purchase adds days to the time left, or starts from now if premium has run out."""
    return max(now, current_until) + days * DAY


def shorten_until(now: int, current_until: int, days: int) -> int:
    """After a refund, take the bought days back, but never into the past."""
    return max(now, current_until - days * DAY) if current_until > now else current_until


def is_active(until: int, now: int) -> bool:
    return until > now


def fmt_date(ts: int) -> str:
    d = datetime.fromtimestamp(ts, MSK)
    return f"{d.day} {MONTHS[d.month - 1]}, {d:%H:%M} МСК"


def fmt_left(until: int, now: int) -> str:
    left = until - now
    if left <= 0:
        return "закончился"
    days, rest = divmod(left, DAY)
    hours = rest // 3600
    if days:
        return f"{days} {plural(days, 'день', 'дня', 'дней')} {hours} ч"
    minutes = (rest % 3600) // 60
    return f"{hours} ч {minutes} мин" if hours else f"{max(1, minutes)} мин"


def plural(n: int, one: str, few: str, many: str) -> str:
    n = abs(n) % 100
    if 11 <= n <= 14:
        return many
    n %= 10
    return one if n == 1 else few if 2 <= n <= 4 else many
