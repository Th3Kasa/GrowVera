#!/usr/bin/env bash
# Back up the Evidence reports database on the VPS.
#
# Writes ./backups/reports-YYYY-MM-DD.dump (pg_dump, custom format).
# Keeps 14 days. If RCLONE_REMOTE is set in .env (for example "b2:growvera-reports"),
# copies the backups offsite with rclone.
#
# The Evidence project in ./project is code. Keep it in a private git repo, or copy
# the folder with the rest of the VPS files. The dump holds the data only.
#
# Cron (run as the user that owns /opt/growvera/evidence):
#   47 4 * * * cd /opt/growvera/evidence && ./backup.sh >> backups/backup.log 2>&1

set -euo pipefail

cd "$(dirname "$0")"

KEEP_DAYS=14
OUT_DIR="backups"
DATE="$(date +%F)"
OUT="$OUT_DIR/reports-$DATE.dump"

fail() {
  echo "ERROR $(date -Is) backup: $1" >&2
  rm -f "$OUT"
  exit 1
}

mkdir -p "$OUT_DIR"

docker compose exec -T reports-db \
  pg_dump -U reports_admin --format=custom --dbname=reports > "$OUT" \
  || fail "pg_dump failed; is reports-db running?"

[[ -s "$OUT" ]] || fail "dump file is empty"

# Keep 14 days of dumps.
find "$OUT_DIR" -maxdepth 1 -type f -name 'reports-*.dump' -mtime +"$KEEP_DAYS" -delete

# Optional offsite copy. The remote name is read from .env and never printed.
remote="$(grep -E '^RCLONE_REMOTE=' .env 2>/dev/null | head -n 1 | cut -d= -f2- || true)"
if [[ -n "$remote" ]]; then
  command -v rclone >/dev/null 2>&1 || fail "RCLONE_REMOTE is set but rclone is not installed"
  rclone copy "$OUT_DIR" "$remote" || fail "rclone copy failed"
fi

echo "OK $(date -Is) backup: $OUT"
