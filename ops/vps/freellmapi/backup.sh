#!/usr/bin/env bash
# Back up freellmapi on the VPS: the SQLite database and the newest dump the app wrote.
#
# Writes to ./backups:
#   freellmapi-YYYY-MM-DD.sqlite      the database (online copy when sqlite3 is installed)
#   freellmapi-dump-YYYY-MM-DD.sql    the newest data/backups/*.sql dump, if the app wrote one
#
# Keeps 14 days. If RCLONE_REMOTE is set (for example "b2:growvera-freellmapi"),
# copies the backups offsite with rclone.
#
# The database holds the unified key and provider keys, encrypted with ENCRYPTION_KEY from .env.
# Keep a secure copy of .env outside the VPS. Without ENCRYPTION_KEY, the backups cannot be read.
#
# Cron (run as the user that owns /opt/growvera/freellmapi, with access to data/):
#   27 4 * * * cd /opt/growvera/freellmapi && ./backup.sh >> backups/backup.log 2>&1

set -euo pipefail

cd "$(dirname "$0")"

DATE="$(date +%F)"
DB="data/freeapi.db"
OUT_DIR="backups"
KEEP_DAYS=14

mkdir -p "$OUT_DIR"

if [[ ! -f "$DB" ]]; then
  echo "$(date -Is) ERROR: $DB not found. Is the app set up?" >&2
  exit 1
fi

DB_OUT="$OUT_DIR/freellmapi-$DATE.sqlite"

if command -v sqlite3 >/dev/null 2>&1; then
  # Online backup. Safe while the app is running.
  sqlite3 "$DB" ".backup '$DB_OUT'"
else
  # No sqlite3 on the host. Stop the container so the files are not written during the copy.
  # Restart it on exit, even if the copy fails.
  echo "$(date -Is) sqlite3 not found, stopping the container for a cold copy"
  docker compose stop freellmapi
  trap 'docker compose start freellmapi >/dev/null 2>&1 || echo "$(date -Is) ERROR: restart failed" >&2' EXIT
  cp -p "$DB" "$DB_OUT"
  for SIDECAR in "$DB-wal" "$DB-shm"; do
    if [[ -f "$SIDECAR" ]]; then
      cp -p "$SIDECAR" "$OUT_DIR/freellmapi-$DATE.sqlite${SIDECAR#"$DB"}"
    fi
  done
  docker compose start freellmapi
  trap - EXIT
fi

# Copy the newest dump the app wrote in data/backups, if there is one.
DUMP_OUT=""
shopt -s nullglob
SQL_FILES=(data/backups/*.sql)
shopt -u nullglob
if (( ${#SQL_FILES[@]} > 0 )); then
  NEWEST="$(ls -1t -- "${SQL_FILES[@]}" | head -n 1)"
  DUMP_OUT="$OUT_DIR/freellmapi-dump-$DATE.sql"
  cp -p "$NEWEST" "$DUMP_OUT"
else
  echo "$(date -Is) WARN: no .sql dumps in data/backups. Turn on the dashboard's daily dump schedule (see README.md)." >&2
fi

# Keep 14 days of backups.
find "$OUT_DIR" -maxdepth 1 -type f \( -name 'freellmapi-*.sqlite' -o -name 'freellmapi-*.sqlite-wal' -o -name 'freellmapi-*.sqlite-shm' -o -name 'freellmapi-dump-*.sql' \) -mtime +"$KEEP_DAYS" -print -delete

# Optional offsite copy.
if [[ -n "${RCLONE_REMOTE:-}" ]]; then
  if command -v rclone >/dev/null 2>&1; then
    rclone copy "$OUT_DIR" "$RCLONE_REMOTE"
  else
    echo "$(date -Is) WARN: RCLONE_REMOTE is set but rclone is not installed" >&2
  fi
fi

if [[ -n "$DUMP_OUT" ]]; then
  echo "$(date -Is) OK: $DB_OUT and $DUMP_OUT"
else
  echo "$(date -Is) OK: $DB_OUT"
fi
