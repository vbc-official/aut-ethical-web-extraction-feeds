# Ethical Public Data Fetching via RSS, Sitemaps, and Rate-Limited APIs (Thu thập dữ liệu công khai chuẩn mực qua RSS, Sitemap và API giới hạn tốc độ)

> **Category / Danh mục:** Workflow Automation & Scripting | **Repository:** `vbc-official/aut-ethical-web-extraction-feeds` | **License:** MIT

- **EN:** Builds polite, compliant public data collectors using RSS/Atom feeds, XML sitemaps, official APIs, `robots.txt` checks, conditional HTTP caching (`ETag`/`If-Modified-Since`), and rate limiting.
- **VI:** **Thu thập dữ liệu công khai chuẩn mực qua RSS, Sitemap và API giới hạn tốc độ** - Xây dựng trình thu thập dữ liệu tuân thủ chuẩn mực từ RSS/Atom feed, XML sitemap và API chính thức, tôn trọng robots.txt, tận dụng cache HTTP ETag/If-Modified-Since và giới hạn tốc độ.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Ethical Public Data Fetching via RSS, Sitemaps, and Rate-Limited APIs** (**Thu thập dữ liệu công khai chuẩn mực qua RSS, Sitemap và API giới hạn tốc độ**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Monitoring public blogs, changelogs, release feeds, or documentation updates via RSS, Atom, or `sitemap.xml`.
- Fetching structured public data from official REST/JSON endpoints on a recurring schedule.
- Replacing fragile HTML scrapers with official feeds, sitemaps, and conditional HTTP polling.
- Adding respectful `User-Agent`, backoff, and `robots.txt` compliance to an existing data collection job.

**Sample Prompts (EN / VI):**
- *"Use `aut-ethical-web-extraction-feeds` to execute Ethical Public Data Fetching via RSS, Sitemaps, and Rate-Limited APIs for my current project."*
- *"Áp dụng skill `aut-ethical-web-extraction-feeds` (Thu thập dữ liệu công khai chuẩn mực qua RSS, Sitemap và API giới hạn tốc độ) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Ethical Public Data Fetching via RSS, Sitemaps, and Rate-Limited APIs."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Prefer official APIs, RSS/Atom feeds, and `sitemap.xml` over HTML scraping whenever available.
- Check and obey `robots.txt` directives and `Crawl-delay` before fetching public pages.
- Identify your client honestly with a descriptive `User-Agent` header containing a project name and contact URL/email.
- Use HTTP conditional requests (`ETag` / `If-Modified-Since`) and polite rate limits (e.g., <= 1 req/sec with jitter) to minimize server load.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Target Public Sources** | Feed URLs (RSS/Atom), `sitemap.xml` URLs, or documented public API endpoints. |
| **Politeness & Rate Budget** | Minimum delay between requests, max concurrency (typically 1 per host), and `User-Agent` contact string. |
| **Caching & State Store** | Where `ETag`, `Last-Modified`, and previously seen item IDs/URLs are persisted (SQLite or JSON). |
| **Downstream Output Format** | Target output schema (JSONL, SQLite table, Markdown digest, or webhook notification). |

**Sample JSON Payload (`input.json`):**
```json
{
  "Target Public Sources": "<Feed URLs (RSS/Atom), `sitemap.xml` URLs, or doc>",
  "Politeness & Rate Budget": "<Minimum delay between requests, max concurrency >",
  "Caching & State Store": "<Where `ETag`, `Last-Modified`, and previously se>",
  "Downstream Output Format": "<Target output schema (JSONL, SQLite table, Markd>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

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

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- XML security: always parse untrusted RSS/Atom/Sitemap XML with `defusedxml` to prevent XXE/billion-laughs attacks.
- Conditional polling: `304 Not Modified` saves bandwidth and avoids redundant parsing.
- Hard stop rule: if a host returns `403 Forbidden` or blocks the user agent, stop polling that host and flag it for manual review.
- Never bypass authentication gates, paywalls, or anti-bot challenges.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Polling RSS feeds every 60 seconds without `ETag` or `If-Modified-Since`, getting IP-throttled.
- [!] Using Python's standard `xml.etree.ElementTree` directly on untrusted third-party XML feeds.
- [!] Spoofing browser User-Agent strings instead of using a transparent bot identifier.

### Verification Checklist
- [ ] Feed/sitemap/API collector with `robots.txt` check and transparent `User-Agent`.
- [ ] Conditional HTTP caching (`ETag` / `If-Modified-Since`) and `304` handling.
- [ ] Per-host rate limiter, `Retry-After` backoff, and `defusedxml` parsing.
- [ ] Deduplicated output verified across two consecutive runs.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/aut-ethical-web-extraction-feeds.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\aut-ethical-web-extraction-feeds` (Windows) or `~/.gemini/config/plugins/aut-ethical-web-extraction-feeds` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/aut-ethical-web-extraction-feeds/` into `.agents/skills/aut-ethical-web-extraction-feeds` or `.claude/skills/aut-ethical-web-extraction-feeds`.

### Repository Layout / Cấu trúc tệp
```text
aut-ethical-web-extraction-feeds/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/aut-ethical-web-extraction-feeds/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
