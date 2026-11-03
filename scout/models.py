from __future__ import annotations

import re
from dataclasses import dataclass, field

EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")


@dataclass
class Creator:
    platform: str          # "tiktok" | "instagram"
    handle: str
    display_name: str = ""
    bio: str = ""
    followers: int = 0
    profile_url: str = ""
    email: str = ""
    region: str = ""       # country/region hint from the platform, if any
    recent_captions: list[str] = field(default_factory=list)

    @property
    def key(self) -> str:
        return f"{self.platform}:{self.handle.lower()}"

    def find_email(self) -> str:
        if not self.email:
            match = EMAIL_RE.search(self.bio or "")
            self.email = match.group(0) if match else ""
        return self.email
