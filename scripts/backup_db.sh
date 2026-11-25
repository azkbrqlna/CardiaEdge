#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${1:-./backups}"
mkdir -p "$BACKUP_DIR"
STAMP="$(date +%Y%m%d_%H%M%S)"
OUT_FILE="${BACKUP_DIR}/cardiaedge_${STAMP}.sql.gz"

source .env 2>/dev/null || true
DB_USER="${POSTGRES_USER:-cardiaedge}"
DB_NAME="${POSTGRES_DB:-cardiaedge_db}"

docker compose exec -T db pg_dump -U "$DB_USER" "$DB_NAME" | gzip > "$OUT_FILE"
echo "Backup tersimpan ke: $OUT_FILE"
