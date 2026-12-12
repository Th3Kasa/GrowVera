#!/usr/bin/env bash
# Import a .sql backup exported from the desktop FreeLLMAPI app into the VPS's freellmapi.
#
# Usage:
#   sudo ./import-desktop-dump.sh <dump.sql>
#   ./import-desktop-dump.sh --check-only <dump.sql>
#
# --check-only reads the dump header, checks the key fingerprint against .env, and exits.
# It changes nothing and does not need docker or sqlite3.
#
# A full run:
#   1. Checks the dump header and the key fingerprint. Stops on any mismatch.
#   2. Stops the freellmapi container.
#   3. Copies the dump to data/backups/<name> (owner 1000:1000, mode 600).
#   4. Adds one row to the app's backups table, so the dashboard lists the dump.
#   5. Starts freellmapi again. Then press Restore on the dashboard's Backups page.
#
# The dump file name may use only letters, digits, dot, underscore and hyphen.
# Reads ENCRYPTION_KEY from .env. Never prints it.
# Needs: sha256sum, xxd. For a full run also sqlite3 and docker.

set -euo pipefail

NAME_RE='^[A-Za-z0-9._-]+$'
FP_RE='^sha256:[0-9a-f]{16}$'
TABLE_RE='^[A-Za-z0-9_]+$'
KEY_RE='^[0-9a-fA-F]{64}$'

die() {
  echo "ERROR: $*" >&2
  exit 1
}

usage() {
  echo "Usage: $0 [--check-only] <dump.sql>" >&2
  exit 2
}

CHECK_ONLY=0
if [[ "${1:-}" == "--check-only" ]]; then
  CHECK_ONLY=1
  shift
fi
[[ $# -eq 1 ]] || usage

# Resolve the dump path before changing directory.
DUMP_ARG="$1"
NAME="$(basename -- "$DUMP_ARG")"
if [[ ! "$NAME" =~ $NAME_RE || "$NAME" == "." || "$NAME" == ".." ]]; then
  die "refusing file name '$NAME'. Use only letters, digits, dot, underscore and hyphen."
fi
DUMP_DIR="$(cd -- "$(dirname -- "$DUMP_ARG")" && pwd)"
DUMP="$DUMP_DIR/$NAME"
[[ -f "$DUMP" ]] || die "no such file: $NAME"

cd "$(dirname "$0")"

# Read one value from .env. Do not source .env.
env_value() {
  local key="$1"
  { grep "^${key}=" .env || true; } | tail -n 1 | cut -d= -f2-
}

for tool in sha256sum xxd; do
  command -v "$tool" >/dev/null 2>&1 || die "$tool is not installed"
done

# Read the header: the first 20 lines are enough.
HEADER="$(head -n 20 -- "$DUMP" | tr -d '\r')"

if [[ "$(sed -n 1p <<<"$HEADER")" != "-- freellmapi database backup" ]]; then
  die "$NAME is not a freellmapi dump (first line is not the backup marker)"
fi

# Print the value of a "-- key: value" header line. Empty if missing.
header_field() {
  sed -n "s/^-- $1: //p" <<<"$HEADER" | tail -n 1
}

FORMAT="$(header_field format)"
SCHEMA="$(header_field schema)"
DUMP_FP="$(header_field key-fingerprint)"
TABLES_RAW="$(header_field tables)"

[[ "$FORMAT" == "1" ]] || die "unsupported dump format '${FORMAT:-missing}'. Expected 1."
[[ -n "$SCHEMA" ]] || die "dump header has no schema line"
[[ "$DUMP_FP" =~ $FP_RE ]] || die "dump header has no valid key-fingerprint line"
[[ -n "$TABLES_RAW" ]] || die "dump header has no tables line"

# Build the tables JSON array from the comma-separated header value.
TABLES_JSON="["
SEP=""
IFS=',' read -r -a TABLE_PARTS <<<"$TABLES_RAW"
for PART in "${TABLE_PARTS[@]}"; do
  T="${PART#"${PART%%[![:space:]]*}"}"
  T="${T%"${T##*[![:space:]]}"}"
  [[ "$T" =~ $TABLE_RE ]] || die "dump header lists an unexpected table name"
  TABLES_JSON+="$SEP\"$T\""
  SEP=","
done
TABLES_JSON+="]"

# Compare the key fingerprint. The server key is read from .env and hashed the same way the dump was.
KEY="$(env_value ENCRYPTION_KEY)"
[[ "$KEY" =~ $KEY_RE ]] || die ".env ENCRYPTION_KEY must be 64 hex characters (see .env.example)"
SERVER_FP="sha256:$(printf %s "$KEY" | xxd -r -p | sha256sum | cut -c1-16)"

echo "Dump:    $NAME"
echo "Format:  $FORMAT"
echo "Schema:  $SCHEMA"
echo "Tables:  $TABLES_JSON"
echo "Compare the schema line with a dump made on this server. The app refuses a mismatch anyway."

if [[ "$SERVER_FP" != "$DUMP_FP" ]]; then
  echo "ERROR: key fingerprint mismatch. The dump was made with a different ENCRYPTION_KEY." >&2
  echo "  dump:   $DUMP_FP" >&2
  echo "  server: $SERVER_FP" >&2
  echo "Copy the desktop's .encryption-key into ENCRYPTION_KEY in .env (see README.md, Restore from the desktop app)." >&2
  exit 1
fi
echo "Key fingerprint matches: $DUMP_FP"

if (( CHECK_ONLY == 1 )); then
  echo "OK check-only: header and key fingerprint are valid. Nothing was changed."
  exit 0
fi

# From here on the script changes things. Check what it needs first.
[[ $(id -u) -eq 0 ]] || die "run with sudo (chown to 1000:1000 needs root)"
command -v sqlite3 >/dev/null 2>&1 || die "sqlite3 is not installed (apt install sqlite3)"
command -v docker >/dev/null 2>&1 || die "docker is not installed"
[[ -f data/freeapi.db ]] || die "data/freeapi.db not found. Deploy and start freellmapi once first."
HAS_TABLE="$(sqlite3 data/freeapi.db "SELECT count(*) FROM sqlite_master WHERE type='table' AND name='backups';")"
[[ "$HAS_TABLE" == "1" ]] || die "the database has no backups table. Is the app on the same release as the desktop?"
[[ ! -e "data/backups/$NAME" ]] || die "data/backups/$NAME already exists. Rename the dump and run again."

echo "Stopping freellmapi for the import."
docker compose stop freellmapi
trap 'echo "ERROR: import stopped early. Starting freellmapi again." >&2; docker compose start freellmapi >/dev/null 2>&1 || echo "ERROR: could not start freellmapi. Run: docker compose up -d" >&2' EXIT

mkdir -p data/backups
cp -- "$DUMP" "data/backups/$NAME"
chown 1000:1000 "data/backups/$NAME"
chmod 600 "data/backups/$NAME"

SIZE="$(stat -c %s -- "data/backups/$NAME")"
NOW="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
sqlite3 data/freeapi.db "INSERT INTO backups (filename, filepath, filesize, is_full, source, created_at, tables_json) VALUES ('$NAME', '/app/server/data/backups/$NAME', $SIZE, 1, 'manual', '$NOW', '$TABLES_JSON');"

# sqlite3 may have created or changed the WAL files as root. Give them back to the app user.
for F in data/freeapi.db data/freeapi.db-wal data/freeapi.db-shm; do
  if [[ -e "$F" ]]; then
    chown 1000:1000 "$F"
  fi
done

docker compose start freellmapi
trap - EXIT

echo "OK imported $NAME. freellmapi is starting."
echo "Now open the dashboard, go to Backups, and press Restore on $NAME."
