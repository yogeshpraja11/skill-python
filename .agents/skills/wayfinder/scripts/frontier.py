#!/usr/bin/env python3
"""Compute a wayfinder map's frontier on the local-markdown issue tracker.

The frontier is the set of tickets that are open, unblocked (every ticket in
`Blocked-by:` is closed), and unclaimed (`Assignee:` is a dash). Those are the
tickets a session may take next.

Conventions this reads are defined in docs/agents/issue-tracker.md
("Wayfinding operations").

Usage:
    python3 frontier.py .scratch/<effort-slug> [--all] [--json]

    --all   also list blocked and claimed tickets, with the reason
    --json  machine-readable output
"""

import argparse
import json
import pathlib
import re
import sys

DASHES = {"", "—", "-", "–"}


def field(text: str, key: str) -> str:
    m = re.search(rf"^{re.escape(key)}:[ \t]*(.*)$", text, re.M)
    return m.group(1).strip() if m else ""


def title_of(text: str, fallback: str) -> str:
    for line in text.splitlines():
        if line.startswith("# "):
            return line[2:].strip()
    return fallback


def load(effort: pathlib.Path) -> dict:
    tickets_dir = effort / "tickets"
    if not tickets_dir.is_dir():
        sys.exit(f"error: no tickets directory at {tickets_dir}")

    tickets = {}
    for f in sorted(tickets_dir.glob("*.md")):
        text = f.read_text(encoding="utf-8")
        num = f.name.split("-", 1)[0]
        blocked = field(text, "Blocked-by")
        tickets[num] = {
            "id": num,
            "title": title_of(text, f.stem),
            "path": str(f),
            "status": (field(text, "Status") or "open").lower(),
            "type": field(text, "Type") or "grilling",
            "assignee": field(text, "Assignee"),
            "blockers": [b.strip() for b in blocked.split(",") if b.strip() not in DASHES],
        }
    return tickets


def classify(tickets: dict) -> list:
    rows = []
    for num, t in sorted(tickets.items()):
        if t["status"] == "closed":
            rows.append((t, "closed", "resolved"))
            continue

        missing = [b for b in t["blockers"] if b not in tickets]
        open_blockers = [
            b for b in t["blockers"] if tickets.get(b, {}).get("status") != "closed"
        ]

        if missing:
            rows.append((t, "error", f"blocked-by references unknown ticket(s): {', '.join(missing)}"))
        elif open_blockers:
            names = ", ".join(tickets[b]["title"] for b in open_blockers)
            rows.append((t, "blocked", f"waiting on {names}"))
        elif t["assignee"] not in DASHES:
            rows.append((t, "claimed", f"claimed by {t['assignee']}"))
        else:
            rows.append((t, "frontier", "takeable now"))
    return rows


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("effort", help="path to .scratch/<effort-slug>")
    ap.add_argument("--all", action="store_true", help="show blocked/claimed/closed too")
    ap.add_argument("--json", action="store_true", help="machine-readable output")
    args = ap.parse_args()

    tickets = load(pathlib.Path(args.effort))
    rows = classify(tickets)

    if args.json:
        print(json.dumps(
            [{**t, "state": state, "reason": why} for t, state, why in rows
             if args.all or state in ("frontier", "error")],
            indent=2,
        ))
        return

    shown = [r for r in rows if args.all or r[1] in ("frontier", "error")]
    if not shown:
        closed = sum(1 for _, s, _ in rows if s == "closed")
        print(f"No frontier tickets. {closed}/{len(rows)} closed — "
              f"{'the way is clear.' if closed == len(rows) else 'everything open is blocked or claimed.'}")
        return

    width = max(len(s) for _, s, _ in shown)
    for t, state, why in shown:
        print(f"{state.upper():<{width}}  {t['title']}  [{t['type']}]  ({t['path']})")
        if state != "frontier":
            print(f"{'':<{width}}  └─ {why}")


if __name__ == "__main__":
    main()
