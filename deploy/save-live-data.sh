#!/bin/sh
# ═══════════════════════════════════════════════════════════════════════════════
# PDIA — Save live data from the running container before redeploy
#
# This script extracts content.json and uploads from the VPS docker volume
# and commits them to the repo so the Docker build includes the latest content.
#
# Usage: bash deploy/save-live-data.sh
# ═══════════════════════════════════════════════════════════════════════════════
set -e

echo "=== Saving live PDIA data ==="

# Copy live content.json into the repo
cp /opt/pdia-data/content.json /opt/pdia/repo/content.json
echo "  ✅ content.json saved to repo"

# Copy uploads into the repo for inclusion in Docker build
rm -rf /opt/pdia/repo/uploads
cp -r /opt/pdia-data/uploads /opt/pdia/repo/uploads
echo "  ✅ uploads/ saved to repo"

echo "=== Data saved. Now you can: ==="
echo "  cd /opt/pdia/repo && git add content.json uploads/ && git commit -m 'chore: sync live content and uploads' && git push"