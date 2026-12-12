#!/usr/bin/env bash
# Load one monthly CSV into a table in the reports database.
#
# Usage: ./load-csv.sh <table> <file.csv>
#
# Tables: clients, lead_source_month, response_time_month, reviews_month,
#         profile_actions_month, ai_clicks_month, work_log
#
# The CSV must have a header row. Header names must be lower-case column names of the
# table, separated by commas, with no spaces. The header must include source and pulled_at.
# The header is checked before anything is loaded, and the file loads in one COPY.
# Loading the same month twice fails on the primary key. Delete that month's rows first
# (see README.md).
#
# Prints "OK load-csv: <table>, N rows loaded" and exits 0.
# Prints "ERROR load-csv: <reason>" to stderr and exits 1 otherwise.

set -euo pipefail

cd "$(dirname "$0")"

table="${1:-}"
file="${2:-}"

fail() {
  echo "ERROR load-csv: $1" >&2
  exit 1
}

case "$table" in
  clients|lead_source_month|response_time_month|reviews_month|profile_actions_month|ai_clicks_month|work_log) ;;
  *) fail "unknown table '$table'. Use one of: clients, lead_source_month, response_time_month, reviews_month, profile_actions_month, ai_clicks_month, work_log" ;;
esac

[[ -n "$file" ]] || fail "usage: ./load-csv.sh <table> <file.csv>"
[[ -f "$file" ]] || fail "file not found: $file"

header="$(head -n 1 "$file" | tr -d '\r')"
[[ "$header" =~ ^[a-z_]+(,[a-z_]+)*$ ]] || fail "header must be comma-separated lower-case column names with no spaces"

for required in source pulled_at; do
  [[ ",$header," == *",$required,"* ]] || fail "header must include the column '$required'"
done

# psql reads the CSV from stdin. Output is the COPY count line, e.g. "COPY 12".
out="$(docker compose exec -T reports-db \
  psql -U reports_admin -d reports -v ON_ERROR_STOP=1 \
  -c "\\copy reports.${table} (${header}) FROM STDIN WITH (FORMAT csv, HEADER true)" \
  < "$file" 2>&1)" || fail "COPY into reports.$table failed. Check the column names and values against the schema."

rows="$(grep -o '^COPY [0-9]*' <<<"$out" | awk '{print $2}' || true)"
echo "OK load-csv: $table, ${rows:-0} rows loaded from $(basename "$file")"
