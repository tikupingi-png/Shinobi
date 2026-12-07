#!/bin/bash
# Build outside /workspace/shinobi so bundle.py keeps this folder's data.js (it would regenerate from ../db otherwise).
set -e; APP=$(cd "$(dirname "$0")/.." && pwd); T=$(mktemp -d); cp -r "$APP" "$T/app"; (cd "$T/app" && python3 tools/bundle.py); cmp "$T/app/data.js" "$APP/data.js"; cp "$T/app/index.html" "$APP/index.html"; rm -rf "$T"; echo built
