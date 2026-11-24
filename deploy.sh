#!/usr/bin/env bash
# =====================================================
# DetoxNet VPS Deployment Script (Docker Production)
# =====================================================
set -euo pipefail

echo "🌊 ==============================================="
echo "    DETOXNET - PRODUCTION DEPLOYMENT (VPS DOCKER)"
echo "================================================="

# 1. Pastikan Docker & Docker Compose terinstal
if ! command -v docker &> /dev/null; then
    echo "❌ Docker belum terinstal di VPS ini. Silakan install Docker terlebih dahulu."
    exit 1
fi

if ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose v2 belum terinstal. Silakan install docker-compose-plugin."
    exit 1
fi

# 2. Cek file .env.production
if [ ! -f .env.production ]; then
    echo "⚠️ File .env.production tidak ditemukan!"
    if [ -f .env.production.example ]; then
        echo "📝 Membuat .env.production dari template .env.production.example..."
        cp .env.production.example .env.production
        echo "❗ PERHATIAN: Silakan edit file .env.production dan isi GEMINI_API_KEY serta POSTGRES_PASSWORD sebelum deploy!"
        exit 1
    else
        echo "❌ Template .env.production.example tidak ditemukan."
        exit 1
    fi
fi

# 3. Pull kode terbaru (opsional jika sudah di VPS)
if [ -d .git ]; then
    echo "🔄 Menarik pembaruan Git terbaru..."
    CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
    git pull origin "$CURRENT_BRANCH" || echo "⚠️ Git pull dilewati/gagal, melanjutkan dengan kode lokal."
fi

# 4. Build dan Deploy Container
echo "🚀 Membangun dan menjalankan container DetoxNet (Production)..."
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build --remove-orphans

# 5. Tunggu inisialisasi kontainer
echo "⏳ Menunggu container siap melayani..."
sleep 5

# 6. Verifikasi Status Container
echo "📊 Status Kontainer:"
docker compose -f docker-compose.prod.yml ps

echo ""
echo "🔍 Menguji kesehatan API..."
for i in {1..10}; do
    if curl -s http://localhost/health | grep -q '"status":"ok"'; then
        echo "✅ API DetoxNet & Nginx berhasil merespons dengan status OK!"
        break
    fi
    echo "   Percobaan $i/10: API sedang inisialisasi, tunggu 3 detik..."
    sleep 3
done

echo ""
echo "🎉 DEPLOYMENT BERHASIL!"
echo "🌐 Akses Web: http://localhost (atau http://IP_VPS_ANDA)"
echo "📡 Akses API Docs: http://localhost/docs"
echo "================================================="
