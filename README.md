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
├── docker-compose.yml        # Konfigurasi container DB, API, dan Web (Dev)
├── docker-compose.prod.yml   # Konfigurasi container Produksi untuk VPS
├── deploy.sh                 # Script deployment 1-klik untuk VPS
├── docker/
│   ├── postgres/init.sql     # Skrip inisialisasi skema PostgreSQL
│   └── nginx/nginx.conf      # Reverse Proxy Nginx untuk VPS (Port 80/443)
├── AGENTS.md                 # Panduan aturan kerja tim 3 orang
├── rancangan.md              # Kontrak API, model ML, dan roadmap lomba
├── DESIGN.md                 # Panduan visual 'Deep Calm & Clarity' 60-30-10
├── antislop.md               # Filter anti-slop (Miqdad Badjuber framework)
├── ml/                       # Eksperimen, dataset Kaggle, training K-Means & RF
├── apps/
│   ├── web/                  # Next.js 15 (App Router, Tailwind CSS, Recharts)
│   └── api/                  # Python FastAPI, inference ML, Gemini AI
└── docs/                     # Model card, panduan VPS, & laporan user testing
```

---

## 5. Metodologi Machine Learning & AI

DetoxNet mengimplementasikan arsitektur AI yang dapat dipertanggungjawabkan (*explainable AI*) dan bebas halusinasi:

```mermaid
flowchart LR
    Input["Form Input (8 Fitur)"] --> Preprocess["StandardScaler & OneHot"]
    Preprocess --> KMeans["K-Means Clustering (k=4)<br/>7 Fitur Perilaku"]
    Preprocess --> RF["Random Forest Regressor<br/>8 Fitur Perilaku & Platform"]
    
    KMeans --> Persona["4 Persona Digital<br/>(Late-Night, Notification, dll)"]
    RF --> Score["Digital Wellbeing Score<br/>(Skala 0 - 100)"]
    
    Persona --> Synthesis["Kombinasi Logika Deterministik<br/>+ Ambang Risiko Klinis"]
    Score --> Synthesis
    
    Synthesis --> Output["Dashboard Refleksi Diri<br/>+ 4 Radar Metrics + Top Triggers"]
    Synthesis --> Gemini["Google Gemini 2.5 Flash<br/>(Rencana Detoks 7 Hari Terstruktur)"]
```

1. **Segmentasi Persona Digital (*K-Means Clustering*, $k=4$):**
   - Dilatih hanya pada **7 fitur numerik perilaku** (durasi layar, medsos, tidur, late-night scrolling, FOMO, stres, notifikasi) yang distandarisasi dengan `StandardScaler`. Platform aplikasi diabaikan dari clustering agar cluster murni mencerminkan kebiasaan, bukan merek aplikasi.
   - Menghasilkan 4 persona terkalibrasi: *Late-Night Doomscroller*, *Notification Chaser*, *Digital Overwhelmed / Multi-tasker*, dan *Mindful Navigator*.
2. **Prediksi Skor Kesejahteraan (*Random Forest Regressor*):**
   - Dilatih pada 8 fitur dengan `min_samples_leaf=5` untuk memastikan transisi skor halus saat simulasi *What-If*.
   - Target label (`wellbeing_score`) dibentuk tanpa *data leakage* (menggunakan indikator luaran murni: kepuasan hidup, kesepian, dan kategori band kesejahteraan).
   - Performa: $R^2 = 0.4177$, $\text{MAE} = 7.79$, 5-Fold Cross-Validation $R^2 = 0.4104$ (mengungguli baseline Linear Regression $R^2 = 0.3802$).
3. **Generative AI (*Google Gemini 2.5 Flash* dengan Fallback Cerdas):**
   - Menghasilkan rekomendasi rencana aksi 7 hari dengan aktivitas luring pengganti (*offline alternatives*) yang realistis untuk pelajar/mahasiswa Indonesia.
   - Dilengkapi *fallback plan* deterministik per persona berstatus HTTP 200 jika API Gemini mencapai kuota atau offline.

> Dokumentasi ilmiah lengkap, tabel centroid skala asli, dan audit dataset tersedia di [docs/model_card.md](file:///D:/Programming/JavaScript/NextJS/detoxnet/docs/model_card.md).

---

## 6. Prinsip Etika & Batasan Medis

- **Alat Refleksi Diri, Bukan Diagnosis Medis:** DetoxNet dirancang untuk menumbuhkan kesadaran kebiasaan digital, bukan mendiagnosis gangguan psikologis atau kecanduan secara klinis.
- **Rujukan Bantuan Profesional:** Pengguna dengan level risiko *Severe* atau tingkat stres sangat tinggi secara otomatis diberikan kartu rujukan mencari bantuan profesional konseling/layanan kesehatan jiwa setempat.
- **Privasi & Mode Guest:** Mode Guest menyimpan seluruh data di `localStorage` peramban tanpa mengirim data ke server. API inferensi bersifat *stateless*.

