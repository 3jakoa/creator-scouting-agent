# Creator scouting agent

Finds US UGC creators who fit a brand and (later steps) reaches out with a
personalized UGC Trybe offer. Goal: 10 creator replies per day per deal.

## How it works (step 1: discovery and scoring)

1. Each brand is a YAML file in `brands/`: who fits, country, platforms, follower range, hashtags to search.
2. `scout discover` pulls creators from TikTok and Instagram hashtags through Apify.
3. Claude checks each new creator against the brand's fit rule. A creator only
   counts as a fit when their own bio or captions say so, and the exact quote is
   saved as evidence. Identity is never guessed.
4. Everything lands in a SQLite tracker (`data/scout.db`), one row per creator per brand, so nobody is contacted twice.

## Setup

```bash
pip install -r requirements.txt
cp .env.example .env   # add ANTHROPIC_API_KEY and APIFY_TOKEN
set -a; source .env; set +a
python -m scout discover --brand gay-men
python -m scout export --brand gay-men   # data/gay-men-fits.csv
```

## Add a brand

Copy `brands/gay-men.yaml`, change `slug`, `fit_rule`, `offer` and `hashtags`.

## Roadmap

- [x] Step 1: find and score creators
- [ ] Step 2: personalized email outreach with follow-ups (cold-email tool, warmed domains)
- [ ] Step 3: reply sorting, alerts, daily reply count per brand
- [ ] Step 4: scheduled cloud runs, company-owned accounts
