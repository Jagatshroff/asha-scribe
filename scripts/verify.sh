#!/usr/bin/env bash
# Typecheck, lint and unit tests. Exit 2 on failure so a Claude Code Stop
# hook sends the errors back and the agent keeps fixing instead of stopping.
cd "$(dirname "$0")/.." || exit 2
out="$( { npx tsc --noEmit && npx eslint src tests && node --test "tests/unit/**/*.test.ts"; } 2>&1 )" || {
  echo "$out" | tail -40 >&2
  exit 2
}
