"""Hosted tracker in Supabase (Postgres), used by the daily GitHub Actions run
and read by the Outreach web app. Same functions as store.py.

Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to use it.
Table definitions: supabase/schema.sql.
"""
from __future__ import annotations

import json
from datetime import datetime, timezone

import httpx

from .config import env
from .fit import FitResult
from .models import Creator


class SupabaseStore:
    def __init__(self) -> None:
        key = env("SUPABASE_SERVICE_ROLE_KEY")
        self.base = env("SUPABASE_URL").rstrip("/") + "/rest/v1"
        self.h = {"apikey": key, "Authorization": f"Bearer {key}", "Content-Type": "application/json"}
        self._known: dict[str, set[str]] = {}

    def _keys(self, brand: str) -> set[str]:
        """Every creator already in the tracker for this brand (any status), loaded once."""
        if brand not in self._known:
            keys: set[str] = set()
            start = 0
            while True:
                r = httpx.get(
                    f"{self.base}/candidates",
                    params={"select": "creator_key", "brand": f"eq.{brand}"},
                    headers={**self.h, "Range": f"{start}-{start + 999}"},
                    timeout=60,
                )
                r.raise_for_status()
                rows = r.json()
                keys.update(x["creator_key"] for x in rows)
                if len(rows) < 1000:
                    break
                start += 1000
            self._known[brand] = keys
        return self._known[brand]

    def seen(self, brand: str, c: Creator) -> bool:
        return c.key in self._keys(brand)

    def save(self, brand: str, c: Creator, r: FitResult) -> None:
        row = {
            "brand": brand, "creator_key": c.key, "platform": c.platform, "handle": c.handle,
            "display_name": c.display_name, "profile_url": c.profile_url, "email": c.find_email(),
            "followers": c.followers, "bio": c.bio, "fit": r.fit, "score": r.score,
            "evidence": r.evidence, "us_based": r.us_based, "ugc_quality": r.ugc_quality,
            "age_signal": r.age_signal or "check face", "content_summary": r.content_summary,
            "personal_hook": r.personal_hook, "raw": {"captions": c.recent_captions[:8]},
        }
        resp = httpx.post(
            f"{self.base}/candidates",
            headers={**self.h, "Prefer": "resolution=ignore-duplicates"},
            content=json.dumps(row),
            timeout=60,
        )
        resp.raise_for_status()
        self._keys(brand).add(c.key)

    def log_run(self, brand: str, found: int, new_fits: int, apify_usd: float) -> None:
        httpx.post(
            f"{self.base}/scout_runs",
            headers=self.h,
            content=json.dumps({
                "ran_at": datetime.now(timezone.utc).isoformat(), "brand": brand,
                "found": found, "new_fits": new_fits, "apify_usd": round(apify_usd, 4),
            }),
            timeout=60,
        ).raise_for_status()
