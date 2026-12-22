"""Settings come from the environment or a .env file next to the bot."""
from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent


def _load_dotenv(path: Path) -> None:
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


@dataclass(frozen=True)
class Config:
    token: str
    admins: frozenset[int]
    price: int = 100
    days: int = 7
    support: str = ""
    db_path: str = str(BASE / "data" / "bot.db")
    seed_examples: bool = True


def load_config() -> Config:
    _load_dotenv(BASE / ".env")
    token = os.environ.get("BOT_TOKEN", "").strip()
    if not token or "замени" in token:
        raise SystemExit("BOT_TOKEN не задан: скопируй .env.example в .env и впиши токен от @BotFather")
    admins = frozenset(int(x) for x in os.environ.get("ADMIN_IDS", "").replace(" ", "").split(",") if x.isdigit())
    db_path = os.environ.get("DB_PATH", "data/bot.db")
    if not os.path.isabs(db_path):
        db_path = str(BASE / db_path)
    return Config(
        token=token,
        admins=admins,
        price=max(1, int(os.environ.get("PREMIUM_PRICE", "100"))),
        days=max(1, int(os.environ.get("PREMIUM_DAYS", "7"))),
        support=os.environ.get("SUPPORT_CONTACT", "").strip(),
        db_path=db_path,
        seed_examples=os.environ.get("SEED_EXAMPLES", "1") == "1",
    )
