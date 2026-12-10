#!/bin/sh
# Copy the Forgejo wiki onto the GitHub wiki.
# Reads the Forgejo host and token from ~/.config/forgejo. Does not print them.
set -eu

HOST_FILE="${HOME}/.config/forgejo/host"
TOKEN_FILE="${HOME}/.config/forgejo/token"
[ -s "$HOST_FILE" ] && [ -s "$TOKEN_FILE" ] || {
  echo "sync-wiki: Forgejo host or token file is missing" >&2
  exit 1
}

HOST=$(sed -n '1s/[[:space:]]*$//p' "$HOST_FILE")
HOST=${HOST%/}
TOKEN=$(tr -d '\r\n' < "$TOKEN_FILE")
case "$HOST" in
  http://*|https://*) ;;
  *) echo "sync-wiki: host must be http or https" >&2; exit 1 ;;
esac

WORKDIR=$(mktemp -d)
cleanup() { rm -rf "$WORKDIR"; }
trap cleanup EXIT

GIT_CONFIG_COUNT=1 \
GIT_CONFIG_KEY_0=http.extraHeader \
GIT_CONFIG_VALUE_0="Authorization: token ${TOKEN}" \
git clone --quiet "${HOST}/senjusama2012/pitbook.wiki.git" "$WORKDIR/wiki"

cd "$WORKDIR/wiki"
if ! git ls-remote https://github.com/SenjuSama2012/pitbook.wiki.git >/dev/null 2>&1; then
  echo "sync-wiki: GitHub wiki git repo does not exist yet. Save the first wiki page on GitHub while signed in, then run this again." >&2
  exit 1
fi
git remote add github https://github.com/SenjuSama2012/pitbook.wiki.git
# GitHub wikis publish the master branch.
if git rev-parse --verify --quiet refs/heads/master >/dev/null; then
  git push --quiet github master:master
elif git rev-parse --verify --quiet refs/heads/main >/dev/null; then
  git push --quiet github main:master
else
  echo "sync-wiki: wiki clone has no master or main branch" >&2
  exit 1
fi
echo "sync-wiki: GitHub wiki updated"
