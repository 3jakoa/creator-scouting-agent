"""Command line entry point.

    python -m scout discover --brand mingleo     # find + score new creators
    python -m scout discover --all               # every brand in brands/
    python -m scout export --brand mingleo       # CSV of fits, best first
"""
from __future__ import annotations

import argparse
from pathlib import Path

from . import fit, sources, store
from .config import ROOT, all_brands, load_brand


def run_discover(brand_slugs: list[str]) -> None:
    st = store.open_store()
    for slug in brand_slugs:
        brand = load_brand(slug)
        cost_before = sources.spent_usd
        creators = sources.discover(brand)
        new = [c for c in creators if not st.seen(slug, c)]
        # Best-looking profiles first, so the daily cap keeps the strongest ones.
        new.sort(key=lambda c: (bool(c.find_email()), len(c.recent_captions)), reverse=True)
        print(f"[{slug}] {len(creators)} found, {len(new)} new to score")
        fits = 0
        for c in new:
            if brand.daily_target and fits >= brand.daily_target:
                break
            try:
                result = fit.score(c, brand)
            except Exception as e:  # one bad profile shouldn't stop the run
                print(f"  skip @{c.handle}: {e}")
                continue
            st.save(slug, c, result)
            if result.score > 0:
                fits += 1
                print(f"  FIT {result.score:>3} @{c.handle} ({c.platform}) {result.evidence!r}")
        print(f"[{slug}] {fits} new fits")
        st.log_run(slug, len(creators), fits, sources.spent_usd - cost_before)


def main() -> None:
    p = argparse.ArgumentParser(prog="scout")
    sub = p.add_subparsers(dest="cmd", required=True)
    d = sub.add_parser("discover")
    g = d.add_mutually_exclusive_group(required=True)
    g.add_argument("--brand")
    g.add_argument("--all", action="store_true")
    e = sub.add_parser("export")
    e.add_argument("--brand", required=True)
    args = p.parse_args()

    if args.cmd == "discover":
        run_discover([b.slug for b in all_brands()] if args.all else [args.brand])
    elif args.cmd == "export":
        out = ROOT / "data" / f"{args.brand}-fits.csv"
        n = store.export_csv(store.connect(), args.brand, out)
        print(f"Wrote {n} creators to {out}")


if __name__ == "__main__":
    main()
