#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${1:-./backups}"
mkdir -p "$BACKUP_DIR"
STAMP="$(date +%Y%m%d_%H%M%S)"
OUT_FILE="${BACKUP_DIR}/cardiaedge_${STAMP}.sql.gz"

if [ -f .env ]; then
  set -a
  # Bersihkan CRLF jika .env dibuat di Windows
  # shellcheck disable=SC1090
  source <(tr -d '\r' < .env)
  set +a
fi

DB_USER="${POSTGRES_USER:-cardiaedge}"
DB_NAME="${POSTGRES_DB:-cardiaedge_db}"

docker compose exec -T db pg_dump -U "$DB_USER" "$DB_NAME" | gzip > "$OUT_FILE"
echo "Backup tersimpan ke: $OUT_FILE"
