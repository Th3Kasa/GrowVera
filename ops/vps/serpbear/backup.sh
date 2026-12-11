#!/usr/bin/env bash
# Back up the SerpBear database and settings on the VPS.
#
# Writes to ./backups:
#   serpbear-YYYY-MM-DD.sqlite        the keyword database
#   serpbear-config-YYYY-MM-DD.tgz    settings.json and other JSON files in data/
#
# Keeps 14 days. If RCLONE_REMOTE is set (for example "b2:growvera-serpbear"),
# copies the backups offsite with rclone.
#
# settings.json holds secrets encrypted with SECRET from .env. Back up .env
# separately and securely. Without SECRET, the config backup cannot be decrypted.
#
# Cron (run as the user that owns /opt/serpbear):
#   17 4 * * * cd /opt/serpbear && ./backup.sh >> backups/backup.log 2>&1

set -euo pipefail

cd "$(dirname "$0")"

DATE="$(date +%F)"
DB="data/database.sqlite"
OUT_DIR="backups"
KEEP_DAYS=14

mkdir -p "$OUT_DIR"

if [[ ! -f "$DB" ]]; then
  echo "$(date -Is) ERROR: $DB not found. Is the app set up?" >&2
  exit 1
fi

DB_OUT="$OUT_DIR/serpbear-$DATE.sqlite"

if command -v sqlite3 >/dev/null 2>&1; then
  # Online backup. Safe while the app is running.
  sqlite3 "$DB" ".backup '$DB_OUT'"
else
  # No sqlite3 on the host. Stop the container so the file is not written
  # during the copy. Restart it on exit, even if the copy fails.
  echo "$(date -Is) sqlite3 not found, stopping the container for a cold copy"
  docker compose stop
  trap 'docker compose start >/dev/null 2>&1 || echo "$(date -Is) ERROR: restart failed" >&2' EXIT
  cp -p "$DB" "$DB_OUT"
  docker compose start
  trap - EXIT
fi

# Config backup: settings.json and any other JSON files in data/.
CONFIG_OUT="$OUT_DIR/serpbear-config-$DATE.tgz"
mapfile -t JSON_FILES < <(find data -maxdepth 1 -type f -name '*.json' -printf '%f\n' | sort)
if (( ${#JSON_FILES[@]} > 0 )); then
  tar -czf "$CONFIG_OUT" -C data "${JSON_FILES[@]}"
else
  echo "$(date -Is) WARN: no JSON files found in data/" >&2
fi

# Keep 14 days of backups.
find "$OUT_DIR" -maxdepth 1 -type f \( -name 'serpbear-*.sqlite' -o -name 'serpbear-config-*.tgz' \) -mtime +"$KEEP_DAYS" -print -delete

# Optional offsite copy.
if [[ -n "${RCLONE_REMOTE:-}" ]]; then
  if command -v rclone >/dev/null 2>&1; then
    rclone copy "$OUT_DIR" "$RCLONE_REMOTE"
  else
    echo "$(date -Is) WARN: RCLONE_REMOTE is set but rclone is not installed" >&2
  fi
fi

echo "$(date -Is) OK: $DB_OUT and $CONFIG_OUT"
