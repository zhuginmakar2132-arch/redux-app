"""SQLite storage: users, premium, Stars payments, the mod catalog and saved builds, likes, downloads and promo codes."""
from __future__ import annotations

import asyncio
import json
import time
from dataclasses import dataclass
from pathlib import Path

import aiosqlite


SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id              INTEGER PRIMARY KEY,
    username        TEXT,
    first_name      TEXT,
    created_at      INTEGER NOT NULL,
    last_seen       INTEGER NOT NULL,
    premium_until   INTEGER NOT NULL DEFAULT 0,
    reminded_for    INTEGER NOT NULL DEFAULT 0,
    expired_for     INTEGER NOT NULL DEFAULT 0,
    blocked         INTEGER NOT NULL DEFAULT 0,
    pc_json         TEXT
);
CREATE TABLE IF NOT EXISTS payments (
    charge_id   TEXT PRIMARY KEY,
    user_id     INTEGER NOT NULL,
    amount      INTEGER NOT NULL,
    days        INTEGER NOT NULL,
    created_at  INTEGER NOT NULL,
    refunded    INTEGER NOT NULL DEFAULT 0,
    source      TEXT NOT NULL DEFAULT 'stars'
);
CREATE INDEX IF NOT EXISTS payments_user ON payments(user_id);
CREATE TABLE IF NOT EXISTS mods (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    category    TEXT NOT NULL,
    title       TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    file_id     TEXT,
    file_name   TEXT,
    url         TEXT,
    weight      INTEGER NOT NULL DEFAULT 1,
    premium     INTEGER NOT NULL DEFAULT 0,
    install     TEXT NOT NULL DEFAULT '',
    example     INTEGER NOT NULL DEFAULT 0,
    created_at  INTEGER NOT NULL,
    photo_id    TEXT
);
CREATE INDEX IF NOT EXISTS mods_cat ON mods(category);
CREATE TABLE IF NOT EXISTS builds (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL,
    title       TEXT NOT NULL,
    mod_ids     TEXT NOT NULL,
    created_at  INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS builds_user ON builds(user_id);
CREATE TABLE IF NOT EXISTS likes (
    mod_id  INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    PRIMARY KEY (mod_id, user_id)
);
CREATE TABLE IF NOT EXISTS downloads (
    mod_id  INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    PRIMARY KEY (mod_id, user_id)
);
CREATE TABLE IF NOT EXISTS promos (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    code        TEXT NOT NULL UNIQUE,
    days        INTEGER NOT NULL,
    max_uses    INTEGER NOT NULL,
    expires_at  INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS promo_uses (
    promo_id    INTEGER NOT NULL,
    user_id     INTEGER NOT NULL,
    used_at     INTEGER NOT NULL,
    PRIMARY KEY (promo_id, user_id)
);
"""


@dataclass
class User:
    id: int
    username: str | None
    first_name: str | None
    premium_until: int
    pc: dict | None
    created_at: int

    def premium(self, now: int | None = None) -> bool:
        return self.premium_until > (now or int(time.time()))


@dataclass
class Mod:
    id: int
    category: str
    title: str
    description: str
    file_id: str | None
    file_name: str | None
    url: str | None
    weight: int
    premium: bool
    install: str
    example: bool
    photo_id: str | None = None


@dataclass
class Build:
    id: int
    user_id: int
    title: str
    mod_ids: list[int]
    created_at: int


def _mod(row) -> Mod:
    return Mod(row["id"], row["category"], row["title"], row["description"], row["file_id"], row["file_name"],
               row["url"], row["weight"], bool(row["premium"]), row["install"], bool(row["example"]), row["photo_id"])


def _user(row) -> User:
    pc = json.loads(row["pc_json"]) if row["pc_json"] else None
    return User(row["id"], row["username"], row["first_name"], row["premium_until"], pc, row["created_at"])


class Database:
    def __init__(self, path: str):
        self.path = path
        self.conn: aiosqlite.Connection | None = None
        # One connection is shared by all handlers; money writes take this lock so their
        # statements never interleave with another payment or refund.
        self.money = asyncio.Lock()

    async def connect(self) -> None:
        if self.path != ":memory:":
            Path(self.path).parent.mkdir(parents=True, exist_ok=True)
        self.conn = await aiosqlite.connect(self.path)
        self.conn.row_factory = aiosqlite.Row
        await self.conn.execute("PRAGMA journal_mode=WAL")
        await self.conn.execute("PRAGMA foreign_keys=ON")
        await self.conn.executescript(SCHEMA)
        # databases created before screenshots existed have no photo_id column
        async with self.conn.execute("PRAGMA table_info(mods)") as cur:
            columns = {r["name"] for r in await cur.fetchall()}
        if "photo_id" not in columns:
            await self.conn.execute("ALTER TABLE mods ADD COLUMN photo_id TEXT")
        await self.conn.commit()

    async def close(self) -> None:
        if self.conn:
            await self.conn.close()
            self.conn = None

    # users ---------------------------------------------------------------
    async def touch_user(self, uid: int, username: str | None, first_name: str | None, now: int | None = None) -> User:
        now = now or int(time.time())
        await self.conn.execute(
            """INSERT INTO users(id, username, first_name, created_at, last_seen) VALUES(?,?,?,?,?)
               ON CONFLICT(id) DO UPDATE SET username=excluded.username, first_name=excluded.first_name,
               last_seen=excluded.last_seen, blocked=0""",
            (uid, username, first_name, now, now),
        )
        await self.conn.commit()
        return await self.get_user(uid)

    async def get_user(self, uid: int) -> User | None:
        async with self.conn.execute("SELECT * FROM users WHERE id=?", (uid,)) as cur:
            row = await cur.fetchone()
        return _user(row) if row else None

    async def find_user(self, ref: str) -> User | None:
        ref = ref.strip().lstrip("@")
        if ref.isdigit():
            return await self.get_user(int(ref))
        async with self.conn.execute("SELECT * FROM users WHERE lower(username)=lower(?)", (ref,)) as cur:
            row = await cur.fetchone()
        return _user(row) if row else None

    async def save_pc(self, uid: int, pc: dict) -> None:
        await self.conn.execute("UPDATE users SET pc_json=? WHERE id=?", (json.dumps(pc, ensure_ascii=False), uid))
        await self.conn.commit()

    async def mark_blocked(self, uid: int) -> None:
        await self.conn.execute("UPDATE users SET blocked=1 WHERE id=?", (uid,))
        await self.conn.commit()

    async def active_user_ids(self) -> list[int]:
        async with self.conn.execute("SELECT id FROM users WHERE blocked=0") as cur:
            return [r[0] for r in await cur.fetchall()]

    # premium -------------------------------------------------------------
    async def add_premium_days(self, uid: int, days: int, now: int | None = None, commit: bool = True) -> int:
        """Add days in one SQL statement, so two payments processed at once cannot overwrite each other."""
        now = now or int(time.time())
        add = days * 86400
        await self.conn.execute(
            "INSERT INTO users(id, created_at, last_seen, premium_until) VALUES(?,?,?,?) "
            "ON CONFLICT(id) DO UPDATE SET premium_until=MAX(users.premium_until, ?) + ?",
            (uid, now, now, now + add, now, add),
        )
        if commit:
            await self.conn.commit()
        async with self.conn.execute("SELECT premium_until FROM users WHERE id=?", (uid,)) as cur:
            return (await cur.fetchone())[0]

    async def remove_premium_days(self, uid: int, days: int, now: int | None = None) -> int:
        """Take days back, never into the past (see premium.shorten_until)."""
        now = now or int(time.time())
        await self.conn.execute(
            "UPDATE users SET premium_until=CASE WHEN premium_until>? THEN MAX(?, premium_until-?) "
            "ELSE premium_until END WHERE id=?",
            (now, now, days * 86400, uid),
        )
        await self.conn.commit()
        user = await self.get_user(uid)
        return user.premium_until if user else 0

    async def record_payment(self, charge_id: str, uid: int, amount: int, days: int, now: int | None = None) -> int | None:
        """Store a Stars payment and add its days. Returns the new premium end, or None if this
        charge was already processed (Telegram may deliver an update twice)."""
        now = now or int(time.time())
        async with self.money:
            cur = await self.conn.execute(
                "INSERT OR IGNORE INTO payments(charge_id, user_id, amount, days, created_at) VALUES(?,?,?,?,?)",
                (charge_id, uid, amount, days, now),
            )
            if cur.rowcount == 0:
                return None
            until = await self.add_premium_days(uid, days, now, commit=False)
            await self.conn.commit()
            return until

    async def get_payment(self, charge_id: str):
        async with self.conn.execute("SELECT * FROM payments WHERE charge_id=?", (charge_id,)) as cur:
            return await cur.fetchone()

    async def mark_refunded(self, charge_id: str, now: int | None = None) -> int | None:
        """Mark a payment refunded and take its days back. None if unknown or already refunded."""
        async with self.money:
            cur = await self.conn.execute("UPDATE payments SET refunded=1 WHERE charge_id=? AND refunded=0", (charge_id,))
            await self.conn.commit()
            if cur.rowcount == 0:
                return None
            pay = await self.get_payment(charge_id)
            return await self.remove_premium_days(pay["user_id"], pay["days"], now)

    # promo codes ---------------------------------------------------------
    async def add_promo(self, code: str, days: int, max_uses: int, expires_at: int) -> bool:
        """False if this code already exists."""
        cur = await self.conn.execute("INSERT OR IGNORE INTO promos(code, days, max_uses, expires_at) VALUES(?,?,?,?)",
                                      (code, days, max_uses, expires_at))
        await self.conn.commit()
        return cur.rowcount > 0

    async def promos(self):
        async with self.conn.execute("SELECT p.*, (SELECT COUNT(*) FROM promo_uses u WHERE u.promo_id=p.id) AS used "
                                     "FROM promos p ORDER BY id DESC LIMIT 30") as cur:
            return await cur.fetchall()

    async def delete_promo(self, promo_id: int) -> None:
        await self.conn.execute("DELETE FROM promos WHERE id=?", (promo_id,))
        await self.conn.commit()

    async def redeem(self, code: str, uid: int, now: int | None = None) -> tuple[str, int, int]:
        """Use a code: (status, days, premium end), status is ok | unknown | expired | used | full."""
        now = now or int(time.time())
        async with self.money:  # the limit check and the grant must not interleave with another redeem
            async with self.conn.execute("SELECT * FROM promos WHERE code=?", (code,)) as cur:
                p = await cur.fetchone()
            if not p:
                return "unknown", 0, 0
            async with self.conn.execute("SELECT COUNT(*), COALESCE(SUM(user_id=?),0) FROM promo_uses WHERE promo_id=?",
                                         (uid, p["id"])) as cur:
                used, mine = await cur.fetchone()
            if mine:
                return "used", 0, 0
            if p["expires_at"] <= now:
                return "expired", 0, 0
            if used >= p["max_uses"]:
                return "full", 0, 0
            await self.conn.execute("INSERT INTO promo_uses(promo_id, user_id, used_at) VALUES(?,?,?)", (p["id"], uid, now))
            until = await self.add_premium_days(uid, p["days"], now, commit=False)
            await self.conn.commit()
            return "ok", p["days"], until

    async def user_payments(self, uid: int, limit: int = 10):
        async with self.conn.execute(
            "SELECT * FROM payments WHERE user_id=? ORDER BY created_at DESC LIMIT ?", (uid, limit)
        ) as cur:
            return await cur.fetchall()

    async def due_reminders(self, now: int, window: int):
        """Users whose premium ends within `window` seconds and who were not reminded for this end date."""
        async with self.conn.execute(
            "SELECT id, premium_until FROM users WHERE blocked=0 AND premium_until>? AND premium_until<=? "
            "AND reminded_for<>premium_until",
            (now, now + window),
        ) as cur:
            return await cur.fetchall()

    async def due_expired(self, now: int):
        async with self.conn.execute(
            "SELECT id, premium_until FROM users WHERE blocked=0 AND premium_until>0 AND premium_until<=? "
            "AND expired_for<>premium_until",
            (now,),
        ) as cur:
            return await cur.fetchall()

    async def set_reminded(self, uid: int, until: int) -> None:
        await self.conn.execute("UPDATE users SET reminded_for=? WHERE id=?", (until, uid))
        await self.conn.commit()

    async def set_expired_notified(self, uid: int, until: int) -> None:
        await self.conn.execute("UPDATE users SET expired_for=? WHERE id=?", (until, uid))
        await self.conn.commit()

    async def stats(self, now: int | None = None) -> dict:
        now = now or int(time.time())
        q = {
            "users": "SELECT COUNT(*) FROM users",
            "active_7d": f"SELECT COUNT(*) FROM users WHERE last_seen>{now - 7 * 86400}",
            "premium": f"SELECT COUNT(*) FROM users WHERE premium_until>{now}",
            "blocked": "SELECT COUNT(*) FROM users WHERE blocked=1",
            "payments": "SELECT COUNT(*) FROM payments WHERE refunded=0 AND source='stars'",
            "stars": "SELECT COALESCE(SUM(amount),0) FROM payments WHERE refunded=0 AND source='stars'",
            "stars_7d": f"SELECT COALESCE(SUM(amount),0) FROM payments WHERE refunded=0 AND source='stars' AND created_at>{now - 7 * 86400}",
            "refunds": "SELECT COUNT(*) FROM payments WHERE refunded=1",
            "mods": "SELECT COUNT(*) FROM mods",
            "builds": "SELECT COUNT(*) FROM builds",
        }
        out = {}
        for key, sql in q.items():
            async with self.conn.execute(sql) as cur:
                out[key] = (await cur.fetchone())[0]
        return out

    async def premium_users(self, now: int | None = None, limit: int = 30):
        now = now or int(time.time())
        async with self.conn.execute(
            "SELECT id, username, first_name, premium_until FROM users WHERE premium_until>? ORDER BY premium_until LIMIT ?",
            (now, limit),
        ) as cur:
            return await cur.fetchall()

    # mods ----------------------------------------------------------------
    async def add_mod(self, category: str, title: str, description: str = "", file_id: str | None = None,
                      file_name: str | None = None, url: str | None = None, weight: int = 1, premium: bool = False,
                      install: str = "", example: bool = False, photo_id: str | None = None) -> int:
        cur = await self.conn.execute(
            "INSERT INTO mods(category, title, description, file_id, file_name, url, weight, premium, install, example, created_at, photo_id) "
            "VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
            (category, title, description, file_id, file_name, url, weight, int(premium), install, int(example), int(time.time()), photo_id),
        )
        await self.conn.commit()
        return cur.lastrowid

    async def get_mod(self, mod_id: int) -> Mod | None:
        async with self.conn.execute("SELECT * FROM mods WHERE id=?", (mod_id,)) as cur:
            row = await cur.fetchone()
        return _mod(row) if row else None

    async def mods_in(self, category: str) -> list[Mod]:
        async with self.conn.execute("SELECT * FROM mods WHERE category=? ORDER BY weight, id", (category,)) as cur:
            return [_mod(r) for r in await cur.fetchall()]

    async def mods_by_ids(self, ids: list[int]) -> list[Mod]:
        if not ids:
            return []
        marks = ",".join("?" * len(ids))
        async with self.conn.execute(f"SELECT * FROM mods WHERE id IN ({marks})", ids) as cur:
            found = {r["id"]: _mod(r) for r in await cur.fetchall()}
        return [found[i] for i in ids if i in found]

    async def category_counts(self) -> dict[str, int]:
        async with self.conn.execute("SELECT category, COUNT(*) FROM mods GROUP BY category") as cur:
            return {r[0]: r[1] for r in await cur.fetchall()}

    async def delete_mod(self, mod_id: int) -> bool:
        cur = await self.conn.execute("DELETE FROM mods WHERE id=?", (mod_id,))
        await self.conn.execute("DELETE FROM likes WHERE mod_id=?", (mod_id,))
        await self.conn.execute("DELETE FROM downloads WHERE mod_id=?", (mod_id,))
        await self.conn.commit()
        return cur.rowcount > 0

    async def set_photo(self, mod_id: int, photo_id: str | None) -> None:
        await self.conn.execute("UPDATE mods SET photo_id=? WHERE id=?", (photo_id, mod_id))
        await self.conn.commit()

    async def toggle_like(self, mod_id: int, uid: int) -> bool:
        """Returns True if the mod is liked after the call."""
        cur = await self.conn.execute("DELETE FROM likes WHERE mod_id=? AND user_id=?", (mod_id, uid))
        liked = cur.rowcount == 0
        if liked:
            await self.conn.execute("INSERT OR IGNORE INTO likes(mod_id, user_id) VALUES(?,?)", (mod_id, uid))
        await self.conn.commit()
        return liked

    async def add_download(self, mod_id: int, uid: int) -> None:
        """One person counts once per mod, so nobody can push a mod up by tapping Download."""
        await self.conn.execute("INSERT OR IGNORE INTO downloads(mod_id, user_id) VALUES(?,?)", (mod_id, uid))
        await self.conn.commit()

    async def mod_stats(self, mod_id: int, uid: int = 0) -> tuple[int, int, bool]:
        """(likes, people who downloaded it, liked by this user)"""
        async with self.conn.execute(
            "SELECT (SELECT COUNT(*) FROM likes WHERE mod_id=?), (SELECT COUNT(*) FROM downloads WHERE mod_id=?), "
            "EXISTS(SELECT 1 FROM likes WHERE mod_id=? AND user_id=?)", (mod_id, mod_id, mod_id, uid)
        ) as cur:
            r = await cur.fetchone()
        return r[0], r[1], bool(r[2])

    async def top_mods(self, limit: int = 10) -> list[tuple[Mod, int, int]]:
        """Real mods (not examples) somebody liked or downloaded, best first, with likes and downloads."""
        async with self.conn.execute(
            "SELECT * FROM (SELECT m.*, (SELECT COUNT(*) FROM likes l WHERE l.mod_id=m.id) AS n_likes, "
            "(SELECT COUNT(*) FROM downloads d WHERE d.mod_id=m.id) AS n_downloads FROM mods m WHERE example=0) "
            "WHERE n_likes + n_downloads > 0 ORDER BY n_likes DESC, n_downloads DESC, id DESC LIMIT ?", (limit,)
        ) as cur:
            return [(_mod(r), r["n_likes"], r["n_downloads"]) for r in await cur.fetchall()]

    async def new_mods(self, limit: int = 10) -> list[Mod]:
        async with self.conn.execute("SELECT * FROM mods WHERE example=0 ORDER BY id DESC LIMIT ?", (limit,)) as cur:
            return [_mod(r) for r in await cur.fetchall()]

    async def delete_examples(self) -> int:
        cur = await self.conn.execute("DELETE FROM mods WHERE example=1")
        await self.conn.commit()
        return cur.rowcount

    async def count_mods(self) -> int:
        async with self.conn.execute("SELECT COUNT(*) FROM mods") as cur:
            return (await cur.fetchone())[0]

    # builds --------------------------------------------------------------
    async def save_build(self, uid: int, title: str, mod_ids: list[int]) -> int:
        cur = await self.conn.execute(
            "INSERT INTO builds(user_id, title, mod_ids, created_at) VALUES(?,?,?,?)",
            (uid, title, json.dumps(mod_ids), int(time.time())),
        )
        await self.conn.commit()
        return cur.lastrowid

    async def user_builds(self, uid: int, limit: int = 20) -> list[Build]:
        async with self.conn.execute(
            "SELECT * FROM builds WHERE user_id=? ORDER BY id DESC LIMIT ?", (uid, limit)
        ) as cur:
            rows = await cur.fetchall()
        return [Build(r["id"], r["user_id"], r["title"], json.loads(r["mod_ids"]), r["created_at"]) for r in rows]

    async def get_build(self, build_id: int, uid: int) -> Build | None:
        async with self.conn.execute("SELECT * FROM builds WHERE id=? AND user_id=?", (build_id, uid)) as cur:
            r = await cur.fetchone()
        return Build(r["id"], r["user_id"], r["title"], json.loads(r["mod_ids"]), r["created_at"]) if r else None

    async def delete_build(self, build_id: int, uid: int) -> bool:
        cur = await self.conn.execute("DELETE FROM builds WHERE id=? AND user_id=?", (build_id, uid))
        await self.conn.commit()
        return cur.rowcount > 0
