#!/usr/bin/env bash
# Copy dist/ into a folder of a website.   Usage: tools/deploy.sh /path/to/site/folder
# Safe by design: it only writes into a folder that is new, empty, or was created by this script.
set -euo pipefail
cd "$(dirname "$0")/.."
T="${1:-}"
[ -n "$T" ] || { echo "usage: tools/deploy.sh /absolute/path/to/site/folder"; exit 1; }
case "$T" in /*) ;; *) echo "the target must be an absolute path"; exit 1;; esac
T="${T%/}"
DEPTH=$(echo "$T" | tr -cd '/' | wc -c)
[ "$DEPTH" -ge 4 ] || { echo "refusing: '$T' is too close to the filesystem root"; exit 1; }
[ -f dist/index.html ] || { echo "dist/ is missing: run  python3 build.py site  first"; exit 1; }
if [ -d "$T" ] && [ -n "$(ls -A "$T")" ] && [ ! -f "$T/.gmr-site" ]; then
  echo "refusing: '$T' exists, is not empty, and was not created by this script"; exit 1
fi
mkdir -p "$T"
touch dist/.gmr-site
if command -v rsync >/dev/null 2>&1; then
  rsync -a --delete dist/ "$T/"
else
  find "$T" -mindepth 1 -delete
  cp -a dist/. "$T/"
fi
echo "deployed $(find "$T" -name index.html | wc -l) pages to $T"
