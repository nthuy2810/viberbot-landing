#!/usr/bin/env bash
# Write latest.json and nginx alias 302s for a public GitHub release.
# Installer binaries are never downloaded or copied: every alias points at a
# GitHub release asset. Implementation lives in scripts/publish-release-feed.py.
#
# Usage:
#   scripts/sync-downloads.sh
#   TAG=v0.9.6 scripts/sync-downloads.sh
#   DEST=/opt/viberbot-landing/downloads TAG=v0.9.6 scripts/sync-downloads.sh
#   # Then copy only latest.json and nginx-aliases.conf to the VPS, and reload nginx.
#
# Env:
#   REPO    Public GitHub repo (default: nthuy2810/viberbot-landing)
#   TAG     Release tag; empty means the latest release
#   DEST    Directory to write latest.json and nginx-aliases.conf
#           (default: <repo>/downloads)
#   GITHUB_TOKEN  Optional, only to lift the anonymous API rate limit
#
# Deprecated (ignored): REMOTE, KEEP_OLD. This script no longer rsyncs or
# stores installer files.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

if ! command -v python3 >/dev/null 2>&1; then
  echo "python3 is required to write the manifest and nginx aliases." >&2
  exit 1
fi

if [ -n "${REMOTE:-}" ] || [ "${KEEP_OLD:-0}" = "1" ]; then
  echo "note: REMOTE and KEEP_OLD are ignored; binaries are not copied. Write the feed locally, then copy only latest.json and nginx-aliases.conf to the VPS." >&2
fi

exec python3 "$SCRIPT_DIR/publish-release-feed.py"
