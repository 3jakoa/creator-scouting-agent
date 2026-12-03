"""Loads settings from the environment and brand configs from brands/*.yaml."""
from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
BRANDS_DIR = ROOT / "brands"


@dataclass
class Brand:
    slug: str
    brand_name: str
    offer: str
    fit_rule: str
    country: str = "US"
    platforms: list[str] = field(default_factory=lambda: ["tiktok", "instagram"])
    followers_min: int = 0
    followers_max: int = 10_000_000
    hashtags: list[str] = field(default_factory=list)
    results_per_hashtag: int = 50
    daily_target: int = 0          # stop after this many new fits per run (0 = no cap)


def load_brand(slug: str) -> Brand:
    path = BRANDS_DIR / f"{slug}.yaml"
    if not path.exists():
        known = ", ".join(p.stem for p in BRANDS_DIR.glob("*.yaml"))
        raise SystemExit(f"No brand '{slug}'. Known brands: {known}")
    return Brand(**yaml.safe_load(path.read_text()))


def all_brands() -> list[Brand]:
    return [load_brand(p.stem) for p in sorted(BRANDS_DIR.glob("*.yaml"))]


def env(name: str, default: str | None = None) -> str:
    value = os.environ.get(name, default)
    if value is None:
        raise SystemExit(f"Missing environment variable {name}. See .env.example.")
    return value


DB_PATH = Path(os.environ.get("SCOUT_DB", ROOT / "data" / "scout.db"))
CLAUDE_MODEL = os.environ.get("CLAUDE_MODEL", "claude-sonnet-5-5")
