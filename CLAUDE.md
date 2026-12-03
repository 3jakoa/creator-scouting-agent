# Creator scouting agent: context for Claude Code

Read this first. It holds the goal, decisions made so far and the next steps.

## Goal

An agent that runs around the clock, finds US UGC creators who fit a specific
brand, and emails them a personalized UGC Trybe offer.
**Success = 10 creator replies per day about a deal.**
It must stay generic: each brand is just a config file in `brands/`.

## Current brands

| slug | brand | fit rule |
|---|---|---|
| `nicetomeet` | NiceToMeet (friendships 45+), 25/day | creator says they are 45+, USA |
| `comebelong` | ComeBelong (Christian dinners), 15/day | creator is a practicing Christian, USA |
| `mingleo` | Mingleo (gay men 35-60), 10/day | creator is a gay man, USA |

The exact offer text is still `TODO` in the YAML files.

## Web app

`web/` is the Outreach app in the MeetMinded internal-apps style (see web/README.md).
The daily run (`.github/workflows/daily-scout.yml`) writes to Supabase when
`SUPABASE_URL` is set; the app reads from there.

## Hard rules

- Fit counts **only** when the creator publicly self-identifies in their own bio or captions. The exact quote is stored as evidence. Never infer orientation or religion from looks, interests or stereotypes.
- Outreach goes by **email**, not Instagram/TikTok DMs (automated DMs get accounts banned).
- Every email must follow CAN-SPAM: real sender identity, physical address, a working opt-out. Honor opt-outs permanently.
- Never contact the same creator twice for the same brand (the tracker enforces it).
- Nothing is sent to creators yet. Before any automatic sending, Jaka approves the exact message (Dec 3 2026 project rule).
- Keys live in environment variables, never in code or git.

## Plan

1. **Find and score creators.** DONE (`scout/`). Apify scrapes TikTok and Instagram hashtags, Claude scores fit, SQLite tracker in `data/scout.db`, CSV export.
2. **Personalized email outreach.** NEXT. Write each email with Claude from `personal_hook` + `content_summary` + the brand `offer`. Send via Instantly API (campaign per brand, 2 follow-ups). 10 replies/day at roughly 5% reply rate means ~150–250 sends/day across 3–4 warmed domains (~2 weeks warmup). Only email creators with an email found; mark the rest `skipped` or find emails another way.
3. **Reply handling and tracking.** Pull replies from Instantly, have Claude classify (interested / question / not interested / opt-out), update `status`, alert Jaka on interested ones, report replies per brand per day.
4. **Run 24/7.** Scheduled cloud job (e.g. GitHub Actions cron or a small server) running `discover --all` and the outreach loop. Move the SQLite tracker to a hosted DB if running on ephemeral runners.

## Accounts needed (company-owned, work card)

- `ANTHROPIC_API_KEY`: console.anthropic.com → API Keys
- `APIFY_TOKEN`: apify.com → Settings → API & Integrations
- Step 2: Instantly account (`INSTANTLY_API_KEY`), 3–4 sending domains, inboxes on them

## Run

```bash
pip install -r requirements.txt
export ANTHROPIC_API_KEY=... APIFY_TOKEN=...
python -m scout discover --brand gay-men
python -m scout export --brand gay-men
```

## Status of step 1

Wiring tested with sample data only (config loading, scoring math, tracker, CLI).
Not yet run against live Apify/Claude. Apify actor output field names in
`scout/sources.py` (`authorMeta`, `ownerUsername`, `biography`, `followersCount`,
`businessEmail`) should be checked against a real run and adjusted if needed.
