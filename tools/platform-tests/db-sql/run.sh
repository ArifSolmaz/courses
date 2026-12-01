#!/usr/bin/env bash
# PyQuest Platform Step 2: real PostgreSQL 16 behaviour & security test suite.
# Auto-detects PostgreSQL 16 binaries (/opt/homebrew/opt/postgresql@16/bin,
# PGBIN, PATH, or /usr/lib/postgresql/*/bin), boots a throwaway local cluster,
# loads supabase-stub.sql, applies pyquest/supabase-schema.sql TWICE (proving
# 100% idempotency), runs platform-scenarios.sql, and diffs output against
# expected.txt. Never touches any remote Supabase project.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../../.." && pwd)"
SQL="$ROOT/pyquest/supabase-schema.sql"

resolve_pgbin() {
  if [ -n "${PGBIN:-}" ] && [ -x "$PGBIN/initdb" ] && [ -x "$PGBIN/pg_ctl" ] && [ -x "$PGBIN/psql" ]; then
    printf '%s\n' "$PGBIN"
    return 0
  fi
  if [ -x "/opt/homebrew/opt/postgresql@16/bin/initdb" ]; then
    printf '%s\n' "/opt/homebrew/opt/postgresql@16/bin"
    return 0
  fi
  if [ -x "/usr/local/opt/postgresql@16/bin/initdb" ]; then
    printf '%s\n' "/usr/local/opt/postgresql@16/bin"
    return 0
  fi
  if command -v initdb >/dev/null 2>&1; then
    dirname "$(command -v initdb)"
    return 0
  fi
  local linux_bin
  linux_bin="$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1 || true)"
  if [ -n "$linux_bin" ] && [ -x "$linux_bin/initdb" ]; then
    printf '%s\n' "$linux_bin"
    return 0
  fi
  echo "ERROR: PostgreSQL binaries (initdb, pg_ctl, psql) not found. Set PGBIN or install postgresql@16." >&2
  return 1
}

PGBIN="$(resolve_pgbin)"
TMP="$(mktemp -d)"
PORT="${PGPORT_TEST:-5497}"

cleanup() {
  "$PGBIN/pg_ctl" -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true
  rm -rf "$TMP"
}
trap cleanup EXIT

"$PGBIN/initdb" -D "$TMP/data" -U postgres -A trust >/dev/null 2>&1
"$PGBIN/pg_ctl" -D "$TMP/data" -o "-k $TMP -p $PORT -c listen_addresses=''" -l "$TMP/log" start >/dev/null

P=("$PGBIN/psql" -h "$TMP" -p "$PORT" -U postgres -q -X)
"${P[@]}" -c "create database t" >/dev/null
"${P[@]}" -d t -v ON_ERROR_STOP=1 -f "$HERE/supabase-stub.sql" >/dev/null

if ! "${P[@]}" -d t -v ON_ERROR_STOP=1 -f "$SQL" >/dev/null 2>"$TMP/err1.log"; then
  echo "FAIL: pyquest/supabase-schema.sql did not apply on first run:" >&2
  cat "$TMP/err1.log" >&2
  exit 1
fi

if ! "${P[@]}" -d t -v ON_ERROR_STOP=1 -f "$SQL" >/dev/null 2>"$TMP/err2.log"; then
  echo "FAIL: pyquest/supabase-schema.sql is not idempotent (failed on second apply):" >&2
  cat "$TMP/err2.log" >&2
  exit 1
fi

"${P[@]}" -d t -v ON_ERROR_STOP=1 -f "$HERE/platform-scenarios.sql" 2>&1 \
  | grep -vE '^[0-9a-f-]{36}$|^$|^SET$' > "$TMP/actual.txt"

if [ "${UPDATE_EXPECTED:-0}" = "1" ]; then
  cp "$TMP/actual.txt" "$HERE/expected.txt"
  echo "expected.txt updated ($(wc -l < "$HERE/expected.txt") lines)"
  exit 0
fi

if diff -u "$HERE/expected.txt" "$TMP/actual.txt"; then
  echo "=== PLATFORM DB SQL SCENARIOS: PASS ($(wc -l < "$HERE/expected.txt" | tr -d ' ') assertions verified on PostgreSQL) ==="
else
  echo "=== PLATFORM DB SQL SCENARIOS: FAIL ===" >&2
  exit 1
fi
