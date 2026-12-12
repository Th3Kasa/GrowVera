#!/usr/bin/env bash
# Back up the OpenGMB database on the VPS.
#
# Writes ./backups/opengmb-YYYY-MM-DD.dump (pg_dump, custom format). Keeps 14 days.
# If RCLONE_REMOTE is set in .env (for example "b2:growvera-opengmb"), copies each dump offsite with rclone.
#
# A dump is useless without .env. It holds ENCRYPTION_KEY (encrypts Google refresh tokens and DataForSEO keys)
# and AUDIT_CHECKPOINT_KEY. Back up .env separately, in the password manager, never in git or chat.
#
# Prints one line: "<date -Is> OK: <file>" on success, "<date -Is> ERROR: <reason>" on failure.
#
# Cron (run as the user that owns /opt/growvera/opengmb):
#   37 4 * * * cd /opt/growvera/opengmb && ./backup.sh >> backups/backup.log 2>&1

set -euo pipefail

cd "$(dirname "$0")"

OUT_DIR="backups"
KEEP_DAYS=14
DATE="$(date +%F)"
OUT="$OUT_DIR/opengmb-$DATE.dump"
TMP="$OUT.tmp"

fail() {
  echo "$(date -Is) ERROR: $1"
  rm -f "$TMP"
  exit 1
}

# Read one value from .env without sourcing it. Prints nothing when the key is missing.
read_env() {
  grep -E "^$1=" .env 2>/dev/null | tail -n 1 | cut -d= -f2- || true
}

mkdir -p "$OUT_DIR"

docker compose exec -T postgres pg_dump -U syngmb -d syngmb --format=custom > "$TMP" \
  || fail "pg_dump failed (is the postgres container running?)"

[[ -s "$TMP" ]] || fail "dump is empty"
mv "$TMP" "$OUT"

find "$OUT_DIR" -maxdepth 1 -type f -name 'opengmb-*.dump' -mtime +"$KEEP_DAYS" -delete

REMOTE="$(read_env RCLONE_REMOTE)"
if [[ -n "$REMOTE" ]]; then
  command -v rclone >/dev/null 2>&1 || fail "RCLONE_REMOTE is set but rclone is not installed"
  rclone copy "$OUT" "$REMOTE" || fail "rclone copy to the offsite remote failed"
fi

echo "$(date -Is) OK: $OUT"
