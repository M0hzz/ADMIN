#!/bin/bash
set -euo pipefail

# Only run in remote (web) environments
if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

# Install npm dependencies for the ListIntersection project
cd "$CLAUDE_PROJECT_DIR/ListIntersection/ListIntersection"
npm install
