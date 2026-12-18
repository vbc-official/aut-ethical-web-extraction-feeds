#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="237"
SKILL_SLUG="aut-ethical-web-extraction-feeds"
REPO_URL="https://github.com/vbc-official/aut-ethical-web-extraction-feeds.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Target Public Sources" "Feed URLs (RSS/Atom), `sitemap.xml` URLs, or documented public API endpoints."
  printf '  - %s: %s\n' "Politeness & Rate Budget" "Minimum delay between requests, max concurrency (typically 1 per host), and `User-Agent` contact string."
  printf '  - %s: %s\n' "Caching & State Store" "Where `ETag`, `Last-Modified`, and previously seen item IDs/URLs are persisted (SQLite or JSON)."
  printf '  - %s: %s\n' "Downstream Output Format" "Target output schema (JSONL, SQLite table, Markdown digest, or webhook notification)."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Feed/sitemap/API collector with `robots.txt` check and transparent `User-Agent`."
  printf '%s\n' "2. [ ] Conditional HTTP caching (`ETag` / `If-Modified-Since`) and `304` handling."
  printf '%s\n' "3. [ ] Per-host rate limiter, `Retry-After` backoff, and `defusedxml` parsing."
  printf '%s\n' "4. [ ] Deduplicated output verified across two consecutive runs."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
