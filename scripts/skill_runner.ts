import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
