#!/usr/bin/env bash
set -euo pipefail
DUMP_FILE="${1:?Gunakan: ./scripts/restore-db.sh <path/to/backup.sql.gz>}"
if [ -n "${DATABASE_URL:-}" ]; then
  gunzip -c "$DUMP_FILE" | psql "$DATABASE_URL" -v ON_ERROR_STOP=1
else
  gunzip -c "$DUMP_FILE" | docker exec -i zerocode-hub-db psql -U postgres -d zerocode_hub -v ON_ERROR_STOP=1
fi
echo "Restore selesai dari: $DUMP_FILE"
