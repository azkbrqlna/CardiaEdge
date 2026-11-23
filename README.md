# DetoxNet — AI-Powered Digital Wellbeing & Detox Companion

> **Techcomfest 2027 Web Application Competition**  
> **Tema Utama:** *Champions of the Deep: Pioneer of Ultimate Tech Core*  
> **Sub-Tema:** Sub-Tema 3 — *Smart Lifestyle & Digital Wellbeing* (SDG 3: *Good Health and Well-being*)  
> **Format Tim:** 3 Orang (AI/ML & Backend Lead, Frontend UI/UX, Database & Integration)

---

## 1. Gambaran Umum

**DetoxNet** adalah aplikasi web refleksi dan pendamping detoks digital yang memadukan **Machine Learning** (*K-Means Clustering* untuk persona digital dan *Random Forest* untuk prediksi *Digital Wellbeing Score*) serta **Generative AI** (*Google Gemini*) untuk menyusun rencana pemulihan kebiasaan layar personal selama 7 hari.

---

## 2. Arsitektur Docker Compose (Lokal & Mandiri)

DetoxNet dirancang untuk dapat dijalankan secara utuh dan mandiri (*self-contained*) menggunakan **Docker Compose** dengan 3 container utama:

```mermaid
graph TD
    User["Browser (Pengguna / Juri)"]
    
    subgraph DockerCompose ["Docker Compose Environment"]
        Web["detoxnet-web (Next.js 15 Standalone) :3000"]
        API["detoxnet-api (FastAPI + ML Models) :8000"]
        DB[("detoxnet-db (PostgreSQL 16) :5432")]
        
        Web -->|REST API| API
        API -->|SQL Connection| DB
    end
    
    User -->|Akses UI| Web
    User -->|Akses API Docs| API
```

1. **`db` (PostgreSQL 16 Alpine):** Database relasional mandiri. Skrip [docker/postgres/init.sql](file:///D:/Programming/JavaScript/NextJS/files/docker/postgres/init.sql) otomatis dieksekusi saat container pertama kali menyala, dengan persistensi data volume `postgres_data`.
2. **`api` (Python FastAPI):** Backend API untuk inferensi machine learning, validasi Pydantic v2, rate limiting berbasis reverse-proxy, dan koneksi ke PostgreSQL.
3. **`web` (Next.js 15 App Router):** Frontend modern dengan sistem desain *"Deep Calm & Clarity"*, mode standalone ringan, Recharts, dan Tailwind CSS.

---

## 3. Menjalankan Proyek dengan Docker (Rekomendasi)

Cukup satu perintah di direktori root untuk menjalankan seluruh stack:

```bash
# 1. Salin konfigurasi environment
cp .env.example .env

# 2. Bangun dan jalankan seluruh container
docker compose up --build
```

Setelah container berjalan:
* **Aplikasi Web:** Buka [http://localhost:3000](http://localhost:3000)
* **Dokumentasi API (Swagger UI):** Buka [http://localhost:8000/docs](http://localhost:8000/docs)
* **Status Health Check:** [http://localhost:8000/health](http://localhost:8000/health)

Untuk menghentikan container:
```bash
docker compose down
```

---

## 4. Struktur Direktori Monorepo

```text
detoxnet/
├── docker-compose.yml        # Konfigurasi container DB, API, dan Web
├── docker/
│   └── postgres/init.sql     # Skrip inisialisasi PostgreSQL murni
├── AGENTS.md                 # Panduan aturan kerja tim 3 orang
├── rancangan.md              # Kontrak API, model ML, dan roadmap lomba
├── DESIGN.md                 # Panduan visual 'Deep Calm & Clarity' 60-30-10
├── antislop.md               # Filter anti-slop (Miqdad Badjuber framework)
├── ml/                       # Eksperimen, dataset Kaggle, training K-Means & RF
├── apps/
│   ├── web/                  # Next.js 15 (App Router, Tailwind CSS, Recharts)
│   └── api/                  # Python FastAPI, inference ML, Gemini AI
└── docs/                     # Model card & laporan user testing
```
