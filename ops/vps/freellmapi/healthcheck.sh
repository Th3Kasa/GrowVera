#!/usr/bin/env bash
# Health check for freellmapi on the VPS.
#
# Checks, in order:
#   1. The container reports healthy.
#   2. https://llm.growvera.com.au/v1/models answers 200 with the unified key (proves TLS, Caddy and the key).
#   3. One short chat completion on PIN_MODEL answers 200, and its X-Routed-Via header names PIN_MODEL
#      (proves the pin: a different model means FAIL).
#
# Output:
#   OK freellmapi ...          healthy, exit 0
#   WARN freellmapi ...        a check was skipped, exit 0 if the others pass
#   FAIL freellmapi <reason>   unhealthy, exit 1
#
# Reads FREELLMAPI_KEY and PIN_MODEL from .env. Never prints them.
#
# Optional cron (every 15 minutes):
#   */15 * * * * cd /opt/growvera/freellmapi && ./healthcheck.sh >> backups/health.log 2>&1

set -euo pipefail

cd "$(dirname "$0")"

SVC="freellmapi"
BASE_URL="https://llm.growvera.com.au"

# Read one value from .env. Do not source .env.
env_value() {
  local key="$1"
  { grep "^${key}=" .env || true; } | tail -n 1 | cut -d= -f2-
}

fail() {
  echo "FAIL $SVC $*"
  exit 1
}

# 1. Container health.
CID="$(docker compose ps -q "$SVC" 2>/dev/null || true)"
if [[ -z "$CID" ]]; then
  fail "container is not created. Run: docker compose up -d"
fi
HEALTH="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}' "$CID" 2>/dev/null || echo unknown)"
if [[ "$HEALTH" != "healthy" ]]; then
  fail "container health is $HEALTH. Check: docker compose logs --tail=50 $SVC"
fi

PIN="$(env_value PIN_MODEL)"
if [[ ! "$PIN" =~ ^[A-Za-z0-9._-]+$ ]]; then
  fail "PIN_MODEL is missing or has unexpected characters in .env"
fi

KEY="$(env_value FREELLMAPI_KEY)"
if [[ -z "$KEY" ]]; then
  echo "WARN $SVC FREELLMAPI_KEY is empty in .env, so the API checks were skipped"
  echo "OK $SVC container healthy (API checks skipped)"
  exit 0
fi
if [[ ! "$KEY" =~ ^[A-Za-z0-9._-]+$ ]]; then
  fail "FREELLMAPI_KEY has unexpected characters in .env"
fi

# 2. Models list with the unified key. The key goes in a curl config read from stdin, not on the command line.
CODE="$(printf 'header = "Authorization: Bearer %s"\n' "$KEY" \
  | curl -sS -o /dev/null -w '%{http_code}' -m 15 -K - "$BASE_URL/v1/models" 2>/dev/null)" || true
if [[ "$CODE" != "200" ]]; then
  fail "GET /v1/models returned ${CODE:-no response}"
fi

# 3. One short completion on the pinned model, and check which model served it.
TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT
BODY="{\"model\":\"$PIN\",\"messages\":[{\"role\":\"user\",\"content\":\"Reply with OK\"}],\"max_tokens\":5}"
CODE="$( { printf 'header = "Authorization: Bearer %s"\n' "$KEY"; printf 'header = "Content-Type: application/json"\n'; } \
  | curl -sS -o /dev/null -D "$TMP" -w '%{http_code}' -m 60 -K - -X POST --data "$BODY" "$BASE_URL/v1/chat/completions" 2>/dev/null)" || true
if [[ "$CODE" != "200" ]]; then
  fail "chat completion on $PIN returned ${CODE:-no response}"
fi
ROUTED="$(tr -d '\r' < "$TMP" | awk -F': *' 'tolower($1)=="x-routed-via"{v=$2} END{print v}')"
if [[ "$ROUTED" != *"$PIN"* ]]; then
  fail "X-Routed-Via does not name $PIN (got: ${ROUTED:-none})"
fi

echo "OK $SVC healthy; /v1/models 200; chat on $PIN 200; routed via $PIN"
