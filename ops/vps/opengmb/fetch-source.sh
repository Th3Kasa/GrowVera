#!/usr/bin/env bash
# Fetch the pinned OpenGMB source into ./src and pin its base image by digest.
#
# Upstream: https://github.com/synectus/OpenGMB (MIT). No git tags and no published image.
# Only the commit below is built. To update, change COMMIT here, run this script, then run docker compose up -d --build.
#
# Steps:
#   1. Clone the upstream repository into ./src, or fetch it if ./src exists.
#   2. Check out the pinned commit (detached). Local edits in ./src are discarded.
#   3. Confirm HEAD equals the pin.
#   4. Pin the three "FROM node:22-slim" lines in src/deploy/selfhost/Dockerfile to a digest.
#
# Run on the VPS, in /opt/growvera/opengmb. Never run anything from ./src by hand: it is third-party code,
# and it only runs inside the image built from the pinned commit.
#
# Prints "OK fetch-source <commit>" and exits 0 on success.
# Prints "FAIL fetch-source <reason>" and exits 1 otherwise.

set -euo pipefail

cd "$(dirname "$0")"

REPO_URL="https://github.com/synectus/OpenGMB.git"
COMMIT="fb5ef2ff9ab686ac8f336387907b0b4082b1dc72"
NODE_DIGEST="sha256:bb1bfa8eeb0ecbb463fc52f1b689d147b73f53cc57ab6cf0d22eb27504e27070"
DOCKERFILE="src/deploy/selfhost/Dockerfile"

fail() {
  echo "FAIL fetch-source $1"
  exit 1
}

command -v git >/dev/null 2>&1 || fail "git not found"

if [[ -d src/.git ]]; then
  git -C src fetch --quiet origin || fail "fetch from $REPO_URL failed"
else
  git clone --quiet "$REPO_URL" src || fail "clone of $REPO_URL failed (is ./src an empty folder or a leftover?)"
fi

git -C src checkout --quiet --force --detach "$COMMIT" || fail "commit $COMMIT not found upstream"

head="$(git -C src rev-parse HEAD)"
[[ "$head" == "$COMMIT" ]] || fail "HEAD is $head, expected $COMMIT"

[[ -f "$DOCKERFILE" ]] || fail "$DOCKERFILE not found"

# Pin only the lines that are not pinned yet. Running this script twice changes nothing the second time.
sed -i "s|^FROM node:22-slim\([[:space:]]\)|FROM node:22-slim@$NODE_DIGEST\1|" "$DOCKERFILE"

pinned="$(grep -c "^FROM node:22-slim@$NODE_DIGEST[[:space:]]" "$DOCKERFILE" || true)"
[[ "$pinned" == "3" ]] || fail "expected 3 pinned FROM node:22-slim lines in $DOCKERFILE, found $pinned"

unpinned="$(grep -cE '^FROM node:22-slim([[:space:]]|$)' "$DOCKERFILE" || true)"
[[ "$unpinned" == "0" ]] || fail "$unpinned unpinned FROM node:22-slim lines left in $DOCKERFILE"

echo "OK fetch-source $COMMIT (3 base image lines pinned)"
