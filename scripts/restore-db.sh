#!/usr/bin/env bash
set -euo pipefail
DUMP_FILE="${1:?Gunakan: ./scripts/restore-db.sh <path/to/backup.sql.gz>}"
TARGET_DB="${2:-}"
DB_URL="${DATABASE_URL:-postgres://postgres:postgres@127.0.0.1:5436/zerocode_hub}"

if [ -n "$TARGET_DB" ]; then
  ADMIN_URL="${DB_URL%/*}/postgres"
  psql "$ADMIN_URL" -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS \"$TARGET_DB\";"
  psql "$ADMIN_URL" -v ON_ERROR_STOP=1 -c "CREATE DATABASE \"$TARGET_DB\";"
  RESTORE_URL="${DB_URL%/*}/$TARGET_DB"
else
  RESTORE_URL="$DB_URL"
fi

gunzip -c "$DUMP_FILE" | psql "$RESTORE_URL" -v ON_ERROR_STOP=1
echo "Restore selesai ke: $RESTORE_URL"
