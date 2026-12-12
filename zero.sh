#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

DB_CONTAINER="zerocode-hub-db"
DB_URL_DEFAULT="postgresql://postgres:postgres@127.0.0.1:5436/zerocode_hub"

ensure_db() {
  for _ in $(seq 1 20); do
    if pg_isready -h 127.0.0.1 -p 5436 -U postgres >/dev/null 2>&1; then
      return 0
    fi
    sleep 0.3
  done
  echo "Peringatan: PostgreSQL di port 5436 belum aktif (pastikan service di kiri sudah berjalan)." >&2
}

free_ports() {
  fuser -k 8787/tcp 5173/tcp 4173/tcp >/dev/null 2>&1 || true
}

cmd="${1:-dev}"

case "$cmd" in
  dev)
    ensure_db
    free_ports
    trap 'kill 0' EXIT
    (cd apps/api-rust && cargo run) &
    npm --workspace=apps/web run dev -- --host 127.0.0.1 --port 5173
    ;;
  preview)
    ensure_db
    free_ports
    npm --workspace=apps/web run build
    cargo build --release --manifest-path apps/api-rust/Cargo.toml
    trap 'kill 0' EXIT
    (PORT=8787 DATABASE_URL="$DB_URL_DEFAULT" ./apps/api-rust/target/release/zerocode-hub-api) &
    (cd apps/web && npx vite preview --host 127.0.0.1 --port 4173)
    ;;
  build)
    npm --workspace=apps/web run typecheck
    (cd apps/api-rust && cargo check)
    npm --workspace=apps/web run build
    cargo build --release --manifest-path apps/api-rust/Cargo.toml
    ;;
  backup)
    ensure_db
    DATABASE_URL="$DB_URL_DEFAULT" ./scripts/backup-db.sh
    ;;
  status)
    docker ps -a --filter "name=$DB_CONTAINER" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" || true
    ss -tulpn 2>/dev/null | grep -E "5436|8787|5173|4173" || echo "Tidak ada port aplikasi/DB yang sedang listening."
    git status -s
    ;;
  *)
    echo "Penggunaan: ./zero.sh [dev|preview|build|backup|status]"
    exit 1
    ;;
esac
