#!/bin/sh
# Nightly backup of PDIA content + uploads (same pattern as Baraza).
set -e
STAMP=$(date +%Y%m%d-%H%M%S)
DEST=/opt/pdia-data/backups
mkdir -p "$DEST"

cp /opt/pdia-data/content.json "$DEST/content-$STAMP.json"
tar czf "$DEST/uploads-$STAMP.tar.gz" -C /opt/pdia-data uploads

find "$DEST" -name 'content-*.json' -mtime +14 -delete
find "$DEST" -name 'uploads-*.tar.gz' -mtime +14 -delete

echo "Backup complete: $STAMP"
