#!/usr/bin/env bash
# Class-list sign-in: behaviour test against a throwaway local PostgreSQL 15+.
# Needs initdb/pg_ctl/psql on PATH (or PGBIN). Creates a temporary cluster,
# loads a minimal Supabase stand-in (auth.users, auth.uid(), roles), applies
# supabase-security.sql twice (idempotency), then runs roster-scenarios.sql
# and compares its output with expected.txt. Never touches the real project.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../../.." && pwd)"
SQL="$ROOT/fall/cp1/pyquest/supabase-security.sql"
PGBIN="${PGBIN:-$(dirname "$(command -v initdb 2>/dev/null || ls /usr/lib/postgresql/*/bin/initdb | tail -1)")}"
TMP="$(mktemp -d)"; PORT="${PGPORT_TEST:-5497}"
cleanup() { "$PGBIN/pg_ctl" -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT
"$PGBIN/initdb" -D "$TMP/data" -U postgres -A trust >/dev/null
"$PGBIN/pg_ctl" -D "$TMP/data" -o "-k $TMP -p $PORT -c listen_addresses=''" -l "$TMP/log" start >/dev/null
P=(psql -h "$TMP" -p "$PORT" -U postgres -q -X)
"${P[@]}" -c "create database t" >/dev/null
"${P[@]}" -d t -v ON_ERROR_STOP=1 -f "$HERE/supabase-stub.sql" >/dev/null
"${P[@]}" -d t -v ON_ERROR_STOP=1 -f "$SQL" >/dev/null 2>&1 || { echo "FAIL: schema did not apply"; exit 1; }
"${P[@]}" -d t -v ON_ERROR_STOP=1 -f "$SQL" >/dev/null 2>&1 || { echo "FAIL: schema is not re-runnable"; exit 1; }
"${P[@]}" -d t -f "$HERE/roster-scenarios.sql" 2>&1 | grep -vE '^[0-9a-f-]{36}$|^$|^SET$' > "$TMP/actual.txt" || true
if [ "${UPDATE_EXPECTED:-0}" = "1" ]; then cp "$TMP/actual.txt" "$HERE/expected.txt"; echo "expected.txt updated"; exit 0; fi
if diff -u "$HERE/expected.txt" "$TMP/actual.txt"; then
  echo "=== CLASS-LIST SQL SCENARIOS: PASS ($(wc -l < "$HERE/expected.txt") lines) ==="
else
  echo "=== CLASS-LIST SQL SCENARIOS: FAIL ==="; exit 1
fi
