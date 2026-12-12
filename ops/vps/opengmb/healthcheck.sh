#!/usr/bin/env bash
# Health check for OpenGMB on the VPS.
#
# Checks that postgres, web, mcp and worker report "healthy", and that the public
# health route answers with "ok": true through Caddy.
#
# Prints "OK opengmb ..." and exits 0 when healthy.
# Prints "FAIL opengmb <reason>" and exits 1 otherwise.
# Reads no secrets.
#
# Run on the VPS: ./healthcheck.sh

set -euo pipefail

cd "$(dirname "$0")"

HOST="gbp.growvera.com.au"

fail() {
  echo "FAIL opengmb $1"
  exit 1
}

command -v docker >/dev/null 2>&1 || fail "docker not found"
command -v curl >/dev/null 2>&1 || fail "curl not found"

for svc in postgres web mcp worker; do
  health="$(docker compose ps --format '{{.Health}}' "$svc" 2>/dev/null || true)"
  [[ "$health" == "healthy" ]] || fail "$svc is '${health:-not running}', expected healthy"
done

body="$(curl -fsS --max-time 15 "https://$HOST/api/health" 2>/dev/null || true)"
grep -Eq '"ok": ?true' <<<"$body" || fail "https://$HOST/api/health did not return \"ok\": true"

echo "OK opengmb postgres, web, mcp, worker healthy; https://$HOST/api/health ok"
