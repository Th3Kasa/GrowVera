#!/usr/bin/env bash
# Health check for the Evidence reports stack on the VPS.
#
# Checks:
#   1. reports-db is healthy and evidence is running.
#   2. The report site on TAILSCALE_IP port 3040 answers 401 without credentials,
#      so sign-in is switched on. Any other answer (200 especially) is a FAIL.
#
# Prints "OK evidence ..." and exits 0 when healthy.
# Prints "FAIL evidence <reason>" and exits 1 otherwise.
# Reads TAILSCALE_IP from .env with grep and cut. Never prints a secret or the address.
#
# Run on the VPS: ./healthcheck.sh

set -euo pipefail

cd "$(dirname "$0")"

fail() {
  echo "FAIL evidence $1"
  exit 1
}

command -v docker >/dev/null 2>&1 || fail "docker not found"
command -v curl >/dev/null 2>&1 || fail "curl not found"
[[ -f .env ]] || fail ".env not found"

# Prints the health status of a service's container, or its run state if it has no healthcheck.
container_state() {
  local id
  id="$(docker compose ps -q "$1" 2>/dev/null || true)"
  if [[ -z "$id" ]]; then
    echo "missing"
    return 0
  fi
  docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$id" 2>/dev/null || echo "unknown"
}

db_state="$(container_state reports-db)"
[[ "$db_state" == "healthy" ]] || fail "reports-db is $db_state, expected healthy"

ev_state="$(container_state evidence)"
[[ "$ev_state" == "running" ]] || fail "evidence is $ev_state, expected running"

ip="$(grep -E '^TAILSCALE_IP=' .env | head -n 1 | cut -d= -f2- || true)"
[[ -n "$ip" ]] || fail "TAILSCALE_IP is not set in .env"
[[ "$ip" != "127.0.0.1" ]] || fail "TAILSCALE_IP is still the placeholder in .env; set it to the Tailscale address"

code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "http://$ip:3040/" || true)"
code="${code:-000}"
[[ "$code" == "401" ]] || fail "report site returned $code without credentials, expected 401"

echo "OK evidence reports-db healthy, evidence running, sign-in required"
