---
name: aut-ethical-web-extraction-feeds
description: >-
  Use when: Monitoring public blogs, changelogs, release feeds, or documentation updates via RSS, Atom, or `sitemap.xml`. Builds polite, compliant public data collectors using RSS/Atom feeds, XML sitemaps, official APIs, `robots.txt` checks, conditional HTTP caching (`ETag`/`If-Modified-Since`), and rate limiting. Produces: Feed/sitemap/API collector with `robots.txt` check and transparent `User-Agent`. | Kích hoạt khi cần: Thu thập dữ liệu công khai chuẩn mực qua RSS, Sitemap và API giới hạn tốc độ - Xây dựng trình thu thập dữ liệu tuân thủ chuẩn mực từ RSS/Atom feed, XML sitemap và API chính thức, tôn trọng robots.txt, tận dụng cache HTTP ETag/If-Modified-Since và giới hạn tốc độ..
---

# Ethical Public Data Fetching via RSS, Sitemaps, and Rate-Limited APIs (Thu thập dữ liệu công khai chuẩn mực qua RSS, Sitemap và API giới hạn tốc độ)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Workflow Automation & Scripting | **Repository:** `vbc-official/aut-ethical-web-extraction-feeds`
> **VI Summary:** Xây dựng trình thu thập dữ liệu tuân thủ chuẩn mực từ RSS/Atom feed, XML sitemap và API chính thức, tôn trọng robots.txt, tận dụng cache HTTP ETag/If-Modified-Since và giới hạn tốc độ.

## 1. When to Use / Khi nào kích hoạt
- Monitoring public blogs, changelogs, release feeds, or documentation updates via RSS, Atom, or `sitemap.xml`.
- Fetching structured public data from official REST/JSON endpoints on a recurring schedule.
- Replacing fragile HTML scrapers with official feeds, sitemaps, and conditional HTTP polling.
- Adding respectful `User-Agent`, backoff, and `robots.txt` compliance to an existing data collection job.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Prefer official APIs, RSS/Atom feeds, and `sitemap.xml` over HTML scraping whenever available.
- Check and obey `robots.txt` directives and `Crawl-delay` before fetching public pages.
- Identify your client honestly with a descriptive `User-Agent` header containing a project name and contact URL/email.
- Use HTTP conditional requests (`ETag` / `If-Modified-Since`) and polite rate limits (e.g., <= 1 req/sec with jitter) to minimize server load.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Target Public Sources** | Feed URLs (RSS/Atom), `sitemap.xml` URLs, or documented public API endpoints. |
| **Politeness & Rate Budget** | Minimum delay between requests, max concurrency (typically 1 per host), and `User-Agent` contact string. |
| **Caching & State Store** | Where `ETag`, `Last-Modified`, and previously seen item IDs/URLs are persisted (SQLite or JSON). |
| **Downstream Output Format** | Target output schema (JSONL, SQLite table, Markdown digest, or webhook notification). |

## 4. Step-by-Step Workflow / Quy trình thực hiện
### Step 1: Discover Official Feeds and Check robots.txt
  - Check for `/rss.xml`, `/feed`, `/atom.xml`, `/sitemap.xml`, or documented JSON endpoints before touching HTML.
  - Fetch and parse `/robots.txt` using Python `urllib.robotparser` to verify allowed paths and `Crawl-delay`.

### Step 2: Implement Conditional HTTP Client
  - Send a clear `User-Agent` (e.g. `FeedMonitor/1.0 (+https://example.org/bot)`) and explicit request timeouts (`connect=5s, read=15s`).
  - Store and send `If-None-Match` (`ETag`) and `If-Modified-Since` headers; treat `304 Not Modified` as a clean zero-cost success.

### Step 3: Add Rate Limiting and Backoff
  - Enforce per-host minimum intervals (`time.sleep(delay + random_jitter)`) and single-threaded per-domain fetching.
  - Respect `429 Too Many Requests` and `503` responses by honoring `Retry-After` headers and backing off exponentially.

### Step 4: Parse and Deduplicate Items
  - Parse RSS/Atom with `feedparser` or `xml.etree.ElementTree` (using `defusedxml` for untrusted XML).
  - Deduplicate entries by canonical `<guid>`/`<id>` or normalized URL in a local SQLite or JSON state file.

### Step 5: Validate Compliance and Stop-on-Block
  - Verify that `403`, `401`, or anti-bot challenge responses halt gracefully and log a notice rather than retrying aggressively.
  - Test two consecutive runs to confirm the second run receives `304 Not Modified` or emits zero duplicate items.

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- XML security: always parse untrusted RSS/Atom/Sitemap XML with `defusedxml` to prevent XXE/billion-laughs attacks.
- Conditional polling: `304 Not Modified` saves bandwidth and avoids redundant parsing.
- Hard stop rule: if a host returns `403 Forbidden` or blocks the user agent, stop polling that host and flag it for manual review.
- Never bypass authentication gates, paywalls, or anti-bot challenges.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Polling RSS feeds every 60 seconds without `ETag` or `If-Modified-Since`, getting IP-throttled.
- [!] Using Python's standard `xml.etree.ElementTree` directly on untrusted third-party XML feeds.
- [!] Spoofing browser User-Agent strings instead of using a transparent bot identifier.

### Verification Checklist
- [ ] Feed/sitemap/API collector with `robots.txt` check and transparent `User-Agent`.
- [ ] Conditional HTTP caching (`ETag` / `If-Modified-Since`) and `304` handling.
- [ ] Per-host rate limiter, `Retry-After` backoff, and `defusedxml` parsing.
- [ ] Deduplicated output verified across two consecutive runs.
