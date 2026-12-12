#!/usr/bin/env bash
set -euo pipefail
[ -f .env ] && set -a && source .env && set +a
BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
mkdir -p "$BACKUP_DIR"
STAMP="$(date +%Y%m%d_%H%M%S)"
OUT_FILE="$BACKUP_DIR/zerocode_hub_${STAMP}.sql.gz"
DB_URL="${DATABASE_URL:-postgresql://postgres:postgres@127.0.0.1:5436/zerocode_hub}"

pg_dump "$DB_URL" | gzip > "$OUT_FILE"
find "$BACKUP_DIR" -name "zerocode_hub_*.sql.gz" -mtime +"$RETENTION_DAYS" -delete
echo "Backup selesai: $OUT_FILE"
