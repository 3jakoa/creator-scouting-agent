"""SQLite tracker. One row per creator per brand, so the agent never contacts
the same creator twice for the same brand."""
from __future__ import annotations

import csv
import json
import sqlite3
from pathlib import Path

from .config import DB_PATH
from .fit import FitResult
from .models import Creator

SCHEMA = """
CREATE TABLE IF NOT EXISTS candidates (
    brand TEXT NOT NULL,
    creator_key TEXT NOT NULL,
    platform TEXT, handle TEXT, display_name TEXT, profile_url TEXT,
    email TEXT, followers INTEGER, bio TEXT,
    fit INTEGER, score INTEGER, evidence TEXT, us_based TEXT,
    ugc_quality INTEGER, age_signal TEXT, content_summary TEXT, personal_hook TEXT,
    status TEXT DEFAULT 'new',   -- new, queued, contacted, replied, interested, declined, skipped
    raw TEXT,
    found_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (brand, creator_key)
);
"""


def connect(path: Path = DB_PATH) -> sqlite3.Connection:
    path.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(path)
    db.row_factory = sqlite3.Row
    db.executescript(SCHEMA)
    return db


def seen(db: sqlite3.Connection, brand: str, creator: Creator) -> bool:
    row = db.execute(
        "SELECT 1 FROM candidates WHERE brand=? AND creator_key=?", (brand, creator.key)
    ).fetchone()
    return row is not None


def save(db: sqlite3.Connection, brand: str, c: Creator, r: FitResult) -> None:
    db.execute(
        """INSERT OR REPLACE INTO candidates
        (brand, creator_key, platform, handle, display_name, profile_url, email,
         followers, bio, fit, score, evidence, us_based, ugc_quality,
         age_signal, content_summary, personal_hook, raw)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
        (brand, c.key, c.platform, c.handle, c.display_name, c.profile_url,
         c.find_email(), c.followers, c.bio, int(r.fit), r.score, r.evidence,
         r.us_based, r.ugc_quality, r.age_signal, r.content_summary, r.personal_hook,
         json.dumps({"captions": c.recent_captions[:8]})),
    )
    db.commit()


def export_csv(db: sqlite3.Connection, brand: str, out: Path) -> int:
    rows = db.execute(
        """SELECT handle, platform, profile_url, email, followers, score, evidence,
                  us_based, ugc_quality, content_summary, personal_hook, status
           FROM candidates WHERE brand=? AND score>0 ORDER BY score DESC""",
        (brand,),
    ).fetchall()
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("w", newline="") as f:
        w = csv.writer(f)
        w.writerow(rows[0].keys() if rows else ["handle"])
        w.writerows([tuple(r) for r in rows])
    return len(rows)


class SqliteStore:
    """Local tracker with the same interface as SupabaseStore."""

    def __init__(self) -> None:
        self.db = connect()

    def seen(self, brand: str, c: Creator) -> bool:
        return seen(self.db, brand, c)

    def save(self, brand: str, c: Creator, r: FitResult) -> None:
        save(self.db, brand, c, r)

    def log_run(self, brand: str, found: int, new_fits: int, apify_usd: float) -> None:
        print(f"[{brand}] run: {found} found, {new_fits} new fits, ${apify_usd:.2f} Apify")


def open_store():
    """Supabase when its env vars are set (daily cloud run), SQLite otherwise."""
    import os
    if os.environ.get("SUPABASE_URL"):
        from .supabase_store import SupabaseStore
        return SupabaseStore()
    return SqliteStore()
