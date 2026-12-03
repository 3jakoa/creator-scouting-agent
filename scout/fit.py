"""Scores how well a creator fits a brand, using Claude.

The rule: a creator only counts as a fit when they say so about themselves
in public (bio, captions). Claude must quote that evidence, and never infers
identity from looks, interests or who follows them.
"""
from __future__ import annotations

import json
from dataclasses import dataclass

import anthropic

from .config import CLAUDE_MODEL, Brand
from .models import Creator

SYSTEM = """You screen social media creators for brand UGC partnerships.

You decide whether a creator matches the brand's fit rule. Hard rules:
- Count it as a fit ONLY if the creator's own bio or captions explicitly state it about themselves. Quote the exact words as evidence.
- Never infer sexual orientation, religion or any identity from appearance, interests, hashtags they merely use, or stereotypes. Unclear means not a fit.
- Judge whether the creator is likely US-based from explicit signals (region code, city/state in bio, US references). Unknown is allowed.
- Note any age signal the creator gives about themselves (e.g. "56", "Gen X", "retired", "in my 30s"). Empty if none: never guess from looks.
- Rate how good a UGC creator they look (clear, on-camera, consistent posting, brand-safe) from 1 to 5.

Reply with JSON only:
{"fit": true|false, "evidence": "exact quote or empty", "us_based": "yes"|"no"|"unknown", "ugc_quality": 1-5, "age_signal": "short quote or empty", "content_summary": "one sentence on what they post", "personal_hook": "one specific thing from their content to mention in outreach"}"""

_client: anthropic.Anthropic | None = None


def client() -> anthropic.Anthropic:
    global _client
    if _client is None:
        _client = anthropic.Anthropic()
    return _client


@dataclass
class FitResult:
    fit: bool
    evidence: str
    us_based: str
    ugc_quality: int
    content_summary: str
    personal_hook: str
    age_signal: str = ""

    @property
    def score(self) -> int:
        """0-100. Only fits score above zero."""
        if not self.fit or not self.evidence or self.us_based == "no":
            return 0
        base = 40 + self.ugc_quality * 10
        return base if self.us_based == "yes" else base - 15


def score(creator: Creator, brand: Brand) -> FitResult:
    captions = "\n".join(f"- {c[:400]}" for c in creator.recent_captions[:8])
    prompt = f"""Fit rule: {brand.fit_rule}
Target country: {brand.country}

Creator: @{creator.handle} on {creator.platform} ({creator.followers} followers)
Name: {creator.display_name}
Region code: {creator.region or "unknown"}
Bio: {creator.bio}
Recent captions:
{captions or "(none)"}"""
    msg = client().messages.create(
        model=CLAUDE_MODEL,
        max_tokens=500,
        system=SYSTEM,
        messages=[{"role": "user", "content": prompt}],
    )
    text = msg.content[0].text.strip()
    text = text[text.find("{"): text.rfind("}") + 1]
    data = json.loads(text)
    return FitResult(
        fit=bool(data.get("fit")),
        evidence=data.get("evidence", ""),
        us_based=data.get("us_based", "unknown"),
        ugc_quality=int(data.get("ugc_quality", 1)),
        content_summary=data.get("content_summary", ""),
        personal_hook=data.get("personal_hook", ""),
        age_signal=data.get("age_signal", ""),
    )
