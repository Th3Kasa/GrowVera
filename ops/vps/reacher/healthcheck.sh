#!/usr/bin/env bash
# Health check for Reacher on its VPS.
#
# Checks:
#   1. Both containers run.
#   2. https://verify.growvera.com.au/version answers 200.
#   3. A POST to /v0/check_email without the secret header is refused (401 or 403).
#      The probe address is never checked, so no mail is sent.
#   4. With the secret, each address in test-addresses.txt is checked.
#      FAIL if every address comes back "unknown" (port 25 blocked, or the IP is listed).
#
# Prints one line per test address, then "OK reacher ..." and exits 0 when healthy.
# Prints "FAIL reacher <reason>" and exits 1 otherwise.
# Reads RCH__HEADER_SECRET from .env with grep and cut. Never prints it.
#
# Run on the Reacher VPS: ./healthcheck.sh

set -uo pipefail

cd "$(dirname "$0")"

HOST="verify.growvera.com.au"
ADDR_FILE="test-addresses.txt"

fail() {
  echo "FAIL reacher $1"
  exit 1
}

command -v docker >/dev/null 2>&1 || fail "docker not found"
command -v curl >/dev/null 2>&1 || fail "curl not found"
[[ -f .env ]] || fail ".env not found"

running="$(docker compose ps --status running --services 2>/dev/null)"
grep -qx "reacher" <<<"$running" || fail "reacher container not running"
grep -qx "caddy" <<<"$running" || fail "caddy container not running"

version_code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "https://$HOST/version")" || version_code="000"
[[ "$version_code" == "200" ]] || fail "https://$HOST/version returned $version_code, expected 200"

noauth_code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 \
  -X POST -H 'Content-Type: application/json' \
  -d '{"to_email": "probe@example.com"}' \
  "https://$HOST/v0/check_email")" || noauth_code="000"
case "$noauth_code" in
  401|403) ;;
  *) fail "check_email without the secret returned $noauth_code, expected 401 or 403" ;;
esac

secret="$(grep -E '^RCH__HEADER_SECRET=' .env | head -n 1 | cut -d= -f2-)"
[[ -n "$secret" && "$secret" != "change-me" ]] || fail "RCH__HEADER_SECRET is not set in .env"

[[ -f "$ADDR_FILE" ]] || fail "$ADDR_FILE not found (copy test-addresses.example.txt and fill it in)"

total=0
unknown=0
while IFS= read -r addr; do
  addr="${addr//[[:space:]]/}"
  [[ -z "$addr" || "$addr" == \#* ]] && continue
  if [[ ! "$addr" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+$ ]]; then
    echo "  skipped a line that is not an email address"
    continue
  fi

  total=$((total + 1))
  # The header is read from a file descriptor, so the secret is not on the command line.
  resp="$(curl -s --max-time 90 \
    -X POST -H 'Content-Type: application/json' \
    -H @<(printf 'x-reacher-secret: %s\n' "$secret") \
    -d "{\"to_email\": \"$addr\"}" \
    "https://$HOST/v0/check_email")" || resp=""
  result="$(grep -o '"is_reachable"[[:space:]]*:[[:space:]]*"[a-z_]*"' <<<"$resp" | head -n 1 | sed 's/.*"\([a-z_]*\)"$/\1/')"
  result="${result:-none}"
  [[ "$result" == "unknown" || "$result" == "none" ]] && unknown=$((unknown + 1))
  echo "  $addr -> $result"
done < "$ADDR_FILE"

(( total > 0 )) || fail "no email addresses in $ADDR_FILE"
(( unknown < total )) || fail "every test address came back unknown (port 25 blocked, or the IP is listed)"

echo "OK reacher $HOST version 200, no-key 401/403, $((total - unknown)) of $total test addresses answered"
