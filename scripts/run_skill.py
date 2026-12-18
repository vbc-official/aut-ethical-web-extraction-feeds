#!/usr/bin/env python3
"""Python runner and input validator for aut-ethical-web-extraction-feeds."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "237",
  "slug": "aut-ethical-web-extraction-feeds",
  "title": "Ethical Public Data Fetching via RSS, Sitemaps, and Rate-Limited APIs",
  "description": "Builds polite, compliant public data collectors using RSS/Atom feeds, XML sitemaps, official APIs, `robots.txt` checks, conditional HTTP caching (`ETag`/`If-Modified-Since`), and rate limiting.",
  "category": "Workflow Automation & Scripting",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Target Public Sources",
      "detail": "Feed URLs (RSS/Atom), `sitemap.xml` URLs, or documented public API endpoints."
    },
    {
      "field": "Politeness & Rate Budget",
      "detail": "Minimum delay between requests, max concurrency (typically 1 per host), and `User-Agent` contact string."
    },
    {
      "field": "Caching & State Store",
      "detail": "Where `ETag`, `Last-Modified`, and previously seen item IDs/URLs are persisted (SQLite or JSON)."
    },
    {
      "field": "Downstream Output Format",
      "detail": "Target output schema (JSONL, SQLite table, Markdown digest, or webhook notification)."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Discover Official Feeds and Check robots.txt",
      "actions": [
        "Check for `/rss.xml`, `/feed`, `/atom.xml`, `/sitemap.xml`, or documented JSON endpoints before touching HTML.",
        "Fetch and parse `/robots.txt` using Python `urllib.robotparser` to verify allowed paths and `Crawl-delay`."
      ]
    },
    {
      "stepTitle": "Implement Conditional HTTP Client",
      "actions": [
        "Send a clear `User-Agent` (e.g. `FeedMonitor/1.0 (+https://example.org/bot)`) and explicit request timeouts (`connect=5s, read=15s`).",
        "Store and send `If-None-Match` (`ETag`) and `If-Modified-Since` headers; treat `304 Not Modified` as a clean zero-cost success."
      ]
    },
    {
      "stepTitle": "Add Rate Limiting and Backoff",
      "actions": [
        "Enforce per-host minimum intervals (`time.sleep(delay + random_jitter)`) and single-threaded per-domain fetching.",
        "Respect `429 Too Many Requests` and `503` responses by honoring `Retry-After` headers and backing off exponentially."
      ]
    },
    {
      "stepTitle": "Parse and Deduplicate Items",
      "actions": [
        "Parse RSS/Atom with `feedparser` or `xml.etree.ElementTree` (using `defusedxml` for untrusted XML).",
        "Deduplicate entries by canonical `<guid>`/`<id>` or normalized URL in a local SQLite or JSON state file."
      ]
    },
    {
      "stepTitle": "Validate Compliance and Stop-on-Block",
      "actions": [
        "Verify that `403`, `401`, or anti-bot challenge responses halt gracefully and log a notice rather than retrying aggressively.",
        "Test two consecutive runs to confirm the second run receives `304 Not Modified` or emits zero duplicate items."
      ]
    }
  ],
  "rules": [
    "XML security: always parse untrusted RSS/Atom/Sitemap XML with `defusedxml` to prevent XXE/billion-laughs attacks.",
    "Conditional polling: `304 Not Modified` saves bandwidth and avoids redundant parsing.",
    "Hard stop rule: if a host returns `403 Forbidden` or blocks the user agent, stop polling that host and flag it for manual review.",
    "Never bypass authentication gates, paywalls, or anti-bot challenges."
  ],
  "pitfalls": [
    "Polling RSS feeds every 60 seconds without `ETag` or `If-Modified-Since`, getting IP-throttled.",
    "Using Python's standard `xml.etree.ElementTree` directly on untrusted third-party XML feeds.",
    "Spoofing browser User-Agent strings instead of using a transparent bot identifier."
  ],
  "checklist": [
    "Feed/sitemap/API collector with `robots.txt` check and transparent `User-Agent`.",
    "Conditional HTTP caching (`ETag` / `If-Modified-Since`) and `304` handling.",
    "Per-host rate limiter, `Retry-After` backoff, and `defusedxml` parsing.",
    "Deduplicated output verified across two consecutive runs."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
