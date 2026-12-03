"""Discovery sources. Each returns Creator objects for a brand's hashtags.

Uses Apify actors through the REST API. Swap in Modash or another provider
by adding a function with the same shape.
"""
from __future__ import annotations

import httpx

from .config import Brand, env
from .models import Creator

APIFY = "https://api.apify.com/v2"

# Dollars spent on Apify in this process, so each run can be logged with its cost.
spent_usd = 0.0


def _run_actor(actor: str, payload: dict) -> list[dict]:
    """Start the actor, wait for it, then read its dataset. Adds the run's cost to spent_usd."""
    global spent_usd
    token = {"token": env("APIFY_TOKEN")}
    run = httpx.post(f"{APIFY}/acts/{actor}/runs", params={**token, "waitForFinish": 300}, json=payload, timeout=360)
    run.raise_for_status()
    data = run.json()["data"]
    while data.get("status") in ("READY", "RUNNING"):
        data = httpx.get(f"{APIFY}/actor-runs/{data['id']}", params={**token, "waitForFinish": 60}, timeout=90).json()["data"]
    spent_usd += float(data.get("usageTotalUsd") or 0)
    items = httpx.get(f"{APIFY}/datasets/{data['defaultDatasetId']}/items", params={**token, "clean": "true"}, timeout=120)
    items.raise_for_status()
    return items.json()


def tiktok(brand: Brand) -> list[Creator]:
    items = _run_actor(
        "clockworks~tiktok-scraper",
        {"hashtags": brand.hashtags, "resultsPerPage": brand.results_per_hashtag},
    )
    by_handle: dict[str, Creator] = {}
    for it in items:
        author = it.get("authorMeta") or {}
        handle = author.get("name")
        if not handle:
            continue
        c = by_handle.setdefault(handle, Creator(
            platform="tiktok",
            handle=handle,
            display_name=author.get("nickName", ""),
            bio=author.get("signature", ""),
            followers=int(author.get("fans") or 0),
            profile_url=f"https://www.tiktok.com/@{handle}",
            region=author.get("region", "") or "",
        ))
        if it.get("text"):
            c.recent_captions.append(it["text"])
    return list(by_handle.values())


def instagram(brand: Brand) -> list[Creator]:
    posts = _run_actor(
        "apify~instagram-hashtag-scraper",
        {"hashtags": brand.hashtags, "resultsLimit": brand.results_per_hashtag},
    )
    captions: dict[str, list[str]] = {}
    for p in posts:
        owner = p.get("ownerUsername")
        if owner:
            captions.setdefault(owner, []).append(p.get("caption") or "")
    if not captions:
        return []
    profiles = _run_actor("apify~instagram-profile-scraper", {"usernames": list(captions)})
    out = []
    for pr in profiles:
        handle = pr.get("username")
        if not handle:
            continue
        out.append(Creator(
            platform="instagram",
            handle=handle,
            display_name=pr.get("fullName", ""),
            bio=pr.get("biography", ""),
            followers=int(pr.get("followersCount") or 0),
            profile_url=f"https://www.instagram.com/{handle}/",
            email=pr.get("businessEmail") or pr.get("publicEmail") or "",
            recent_captions=captions.get(handle, []),
        ))
    return out


SOURCES = {"tiktok": tiktok, "instagram": instagram}


def discover(brand: Brand) -> list[Creator]:
    found: list[Creator] = []
    for platform in brand.platforms:
        found.extend(SOURCES[platform](brand))
    return [
        c for c in found
        if brand.followers_min <= c.followers <= brand.followers_max
    ]
