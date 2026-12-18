#!/usr/bin/env bash
# Run every ATLAS check in sequence. Exit non-zero on the first failure.
# Usage: bash scripts/check_all.sh [--quiet]
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" || exit 2
PY="${PYTHON:-python3}"
FAILED=0
QUIET="${1:-}"

step() { printf '\n\033[1m== %s ==\033[0m\n' "$*"; }
ok()   { printf '  \033[32mOK\033[0m  %s\n' "$*"; }
bad()  { printf '  \033[31mFAIL\033[0m %s\n' "$*"; FAILED=1; }

run() {  # run <label> <command...>
  local label="$1"; shift
  if out=$("$@" 2>&1); then
    if [ "$QUIET" != "--quiet" ]; then ok "$label"; fi
  else
    bad "$label"
    printf '%s\n' "$out" | sed 's/^/        /'
  fi
}

step "1/9 Pack structure validation"
run "validate_agent_pack.py" "$PY" scripts/validate_agent_pack.py

step "2/9 Runtime self-check (atlas.py verify)"
run "atlas.py verify" "$PY" agent-pack/bin/atlas.py verify

step "3/9 Knowledge index is up to date"
# --check compares without rewriting: a check that mutates the tree hides
# exactly the drift it exists to catch.
run "index matches sources and version.json" "$PY" scripts/build_knowledge_index.py --check

step "4/9 Distributed zip matches the folder"
run "agent-pack.zip is current" "$PY" scripts/verify_zip_fidelity.py

step "5/9 Runtime tests (security + CLI contract)"
run "test_runtime.py" "$PY" scripts/test_runtime.py

step "6/9 Site checks (a11y, contrast, catalog sync, links)"
run "check_site.py" "$PY" scripts/check_site.py

step "7/9 Generated artifacts are current"
run "skill mirror up to date" "$PY" scripts/sync_skill_mirror.py --check
run "index.html current with template" "$PY" scripts/build_site.py --check

step "8/9 Eval fixture is runnable"
run "eval cases load" "$PY" scripts/run_evals.py --list

step "9/9 Browser render (optional — needs WebKitGTK + xvfb)"
if command -v xvfb-run >/dev/null 2>&1 && "$PY" -c "import gi; gi.require_version('WebKit2','4.1')" 2>/dev/null; then
  if out=$(xvfb-run -a "$PY" scripts/test_browser.py 2>&1); then
    [ "$QUIET" != "--quiet" ] && ok "test_browser.py ($(printf '%s' "$out" | grep -c '^  ok') checks)"
  else
    bad "test_browser.py"
    printf '%s\n' "$out" | tail -40 | sed 's/^/        /'
  fi
else
  printf '  \033[33mSKIP\033[0m no WebKitGTK/xvfb — browser checks not run (install python3-gi gir1.2-webkit2-4.1 xvfb)\n'
fi

step "Result"
if [ "$FAILED" -ne 0 ]; then
  printf '\033[31mCHECKS FAILED\033[0m\n'
  exit 1
fi
printf '\033[32mAll checks passed\033[0m\n'
