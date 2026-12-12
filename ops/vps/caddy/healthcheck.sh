#!/usr/bin/env bash
# Health check for the shared Caddy reverse proxy on the VPS.
#
# Checks that the container runs, that the API route answers 401 without a
# key (so TLS and routing work without spending a key), and that the root
# path answers 404.
#
# Prints "OK caddy ..." and exits 0 when healthy.
# Prints "FAIL caddy <reason>" and exits 1 otherwise.
# Reads no secrets.
#
# Run on the VPS: ./healthcheck.sh

set -uo pipefail

cd "$(dirname "$0")"

HOST="llm.growvera.com.au"

fail() {
  echo "FAIL caddy $1"
  exit 1
}

command -v docker >/dev/null 2>&1 || fail "docker not found"
command -v curl >/dev/null 2>&1 || fail "curl not found"

state="$(docker compose ps --format '{{.State}}' caddy 2>/dev/null | head -n 1)"
[[ "$state" == "running" ]] || fail "container not running (state: ${state:-unknown})"

api_code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "https://$HOST/v1/models")" || api_code="000"
[[ "$api_code" == "401" ]] || fail "https://$HOST/v1/models returned $api_code, expected 401"

root_code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "https://$HOST/")" || root_code="000"
[[ "$root_code" == "404" ]] || fail "https://$HOST/ returned $root_code, expected 404"

echo "OK caddy $HOST /v1/models 401, / 404"
