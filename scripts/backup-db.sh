#!/usr/bin/env bash
set -euo pipefail
BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
mkdir -p "$BACKUP_DIR"
STAMP="$(date +%Y%m%d_%H%M%S)"
OUT_FILE="$BACKUP_DIR/zerocode_hub_${STAMP}.sql.gz"

if [ -n "${DATABASE_URL:-}" ]; then
  pg_dump "$DATABASE_URL" | gzip > "$OUT_FILE"
else
  docker exec zerocode-hub-db pg_dump -U postgres zerocode_hub | gzip > "$OUT_FILE"
fi

find "$BACKUP_DIR" -name "zerocode_hub_*.sql.gz" -mtime +"$RETENTION_DAYS" -delete
echo "Backup selesai: $OUT_FILE"
