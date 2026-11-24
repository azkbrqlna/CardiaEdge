# Panduan Deployment DetoxNet ke VPS Menggunakan Docker

Dokumen ini adalah panduan lengkap dan praktis untuk melakukan deployment seluruh ekosistem **DetoxNet (Frontend Next.js, Backend FastAPI + Model ML, Database PostgreSQL, dan Reverse Proxy Nginx)** ke server VPS Anda sendiri menggunakan **Docker & Docker Compose**.

---

## 1. Spesifikasi Minimum VPS yang Disarankan
- **Sistem Operasi:** Ubuntu 22.04 LTS atau 24.04 LTS (disarankan) / Debian 12.
- **CPU:** 1 vCPU (2 vCPU lebih optimal saat build).
- **RAM:** Minimum 2 GB RAM (tambahkan swap 2 GB jika RAM pas-pasan 1-2 GB).
- **Penyimpanan:** 20 GB SSD.
- **Port Terbuka:** Port `80` (HTTP), `443` (HTTPS), dan `22` (SSH).

---

## 2. Persiapan VPS (Install Docker & Docker Compose)
Jika VPS Anda masih baru dan belum memiliki Docker, jalankan perintah resmi berikut di terminal VPS:

```bash
# 1. Update paket sistem
sudo apt update && sudo apt upgrade -y

# 2. Install dependensi & Docker via script resmi otomatis
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 3. Masukkan user Anda ke grup docker (agar bisa jalan tanpa sudo)
sudo usermod -aG docker $USER
newgrp docker

# 4. Verifikasi instalasi
docker --version
docker compose version
```

> **Tips Jika RAM VPS Hanya 1-2 GB:**
> Tambahkan swap 2GB agar proses build Next.js tidak kehabisan memori (*out of memory*):
> ```bash
> sudo fallocate -l 2G /swapfile
> sudo chmod 600 /swapfile
> sudo mkswap /swapfile
> sudo swapon /swapfile
> echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
> ```

---

## 3. Clone Repository & Konfigurasi Lingkungan

Di VPS Anda:

```bash
# 1. Clone repository
git clone https://github.com/USERNAME/detoxnet.git
cd detoxnet

# 2. Checkout branch dev (atau main)
git checkout dev

# 3. Buat file .env.production dari template
cp .env.production.example .env.production

# 4. Edit file konfigurasi
nano .env.production
```

Isi variabel penting pada `.env.production`:
- `POSTGRES_PASSWORD`: Buat password database yang kuat dan aman.
- `GEMINI_API_KEY`: Masukkan API Key Google Gemini Anda (`AIzaSy...`).
- `NEXT_PUBLIC_APP_URL`: Masukkan IP VPS atau domain Anda (misal: `http://103.187.xxx.xxx` atau `https://detoxnet.com`).
- `CORS_ORIGINS`: Masukkan domain/IP VPS yang sama.

Simpan dengan menekan `CTRL + O`, `Enter`, lalu keluar dengan `CTRL + X`.

---

## 4. Eksekusi Deployment (Satu Langkah)

Jadikan script deployment dapat dieksekusi dan jalankan:

```bash
chmod +x deploy.sh
./deploy.sh
```

Atau jika ingin menjalankan perintah Docker Compose secara langsung:

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
```

Script ini akan otomatis:
1. Menyiapkan database PostgreSQL dan menjalankan skema `init.sql`.
2. Membangun image Python 3.11 FastAPI beserta seluruh artefak model ML (`.joblib` dan `.json`).
3. Membangun image Next.js dalam mode **standalone** yang sangat ringan dan hemat RAM.
4. Menjalankan Nginx Reverse Proxy di port `80` untuk menyatukan frontend dan backend.

---

## 5. Arsitektur Jaringan di VPS

Dengan konfigurasi `docker-compose.prod.yml` dan `docker/nginx/nginx.conf`:

```text
                  Internet (Pengguna / Juri Lomba)
                                │
                                ▼
                       Port 80 / 443 (Nginx)
                                │
        ┌───────────────────────┴───────────────────────┐
        ▼                                               ▼
Rute: / (Halaman Utama,                         Rute: /api/v1/ (Inference ML)
Assessment, Dashboard, Focus)                   Rute: /docs (Swagger UI)
Rute: /_next/static/ (Cache)                    Rute: /health (Status API)
        │                                               │
        ▼                                               ▼
detoxnet-web-prod (Port 3000)                   detoxnet-api-prod (Port 8000)
                                                        │
                                                        ▼
                                                detoxnet-db-prod (PostgreSQL)
```

**Keunggulan Arsitektur Ini:**
- **Zero CORS Issues:** Frontend dan API berada di bawah satu domain/IP yang sama melalui reverse proxy Nginx.
- **Port Internal Aman:** Port 5432 (Database) dan 8000 (FastAPI) tidak perlu dibuka ke publik internet, hanya bisa diakses antar-kontainer di dalam Docker network.
- **Performa Tinggi:** Aset statis Next.js di-cache langsung oleh Nginx selama 1 tahun.

---

## 6. Uji Coba & Verifikasi

Setelah kontainer berjalan, uji langsung dari terminal VPS atau browser Anda:

```bash
# 1. Cek kesehatan API & Model ML
curl http://localhost/health

# Hasil yang diharapkan:
# {"status":"ok","models_loaded":true,"model_version":"2026-12-01","llm_configured":true}

# 2. Cek endpoint analisis AI
curl -X POST http://localhost/api/v1/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "daily_screen_time_hours": 9.5,
    "social_media_hours": 6.0,
    "sleep_hours": 4.5,
    "late_night_scrolling": 5,
    "fomo_score": 9,
    "stress_level": 8,
    "notifications_per_day": 180,
    "primary_platform": "TikTok"
  }'

# 3. Buka di browser:
# http://IP_VPS_ANDA -> Web DetoxNet
# http://IP_VPS_ANDA/docs -> Dokumentasi Interaktif Swagger FastAPI
```

---

## 7. Setup Domain & SSL Gratis (HTTPS) — Opsional

Jika Anda sudah menghubungkan nama domain ke IP VPS (via A Record di DNS):

### Opsi A: Menggunakan Cloudflare (Paling Mudah)
1. Arahkan DNS domain ke IP VPS Anda di Cloudflare.
2. Aktifkan **Proxy (Awan Oranye)** di Cloudflare.
3. Di tab **SSL/TLS**, pilih mode **Flexible** atau **Full**.
4. Website Anda langsung aman ber-HTTPS tanpa perlu konfigurasi sertifikat di VPS!

### Opsi B: Menggunakan Certbot Standalone di VPS
```bash
# Hentikan Nginx sementara
docker compose -f docker-compose.prod.yml stop nginx

# Install Certbot dan minta sertifikat
sudo apt install certbot -y
sudo certbot certonly --standalone -d domainanda.com -d www.domainanda.com

# Jalankan Nginx kembali
docker compose -f docker-compose.prod.yml start nginx
```

---

## 8. Pemeliharaan, Monitoring & Update Kode

### Melihat Log Kontainer
```bash
# Log seluruh layanan secara real-time
docker compose -f docker-compose.prod.yml logs -f

# Hanya log backend AI
docker compose -f docker-compose.prod.yml logs -f api

# Hanya log frontend
docker compose -f docker-compose.prod.yml logs -f web
```

### Update Aplikasi Saat Ada Kode Baru
Setiap kali tim melakukan push ke GitHub, cukup jalankan perintah ini di VPS:
```bash
./deploy.sh
```

### Backup Database PostgreSQL
```bash
# Export dump database
docker exec -t detoxnet-db-prod pg_dump -U detoxnet detoxnet_db > backup_detoxnet_$(date +%Y%m%d).sql
```
