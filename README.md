# DetoxNet — AI-Powered Digital Wellbeing & Detox Companion

> **Techcomfest 2027 Web Application Competition**  
> **Tema Utama:** *Champions of the Deep: Pioneer of Ultimate Tech Core*  
> **Sub-Tema:** Sub-Tema 3 — *Smart Lifestyle & Digital Wellbeing* (SDG 3: *Good Health and Well-being*)  
> **Format Tim:** 3 Orang (AI/ML & Backend Lead, Frontend UI/UX, Database & Integration)

---

## 1. Gambaran Umum

**DetoxNet** adalah aplikasi web refleksi dan pendamping detoks digital yang memadukan **Machine Learning** (*K-Means Clustering* untuk persona digital dan *Random Forest* untuk prediksi *Digital Wellbeing Score*) serta **Generative AI** (*Google Gemini*) untuk menyusun rencana pemulihan kebiasaan layar personal selama 7 hari.

### Fitur Kunci
* **Digital Habit Assessment (4 Langkah):** Evaluasi durasi layar, media sosial, waktu tidur, *late-night scrolling*, tingkat stres, FOMO, dan notifikasi.
* **AI Persona & Risk Analyzer:** 4 persona (*Late-Night Doomscroller*, *Notification Chaser*, *Digital Overwhelmed*, *Mindful Navigator*) dan skor 0--100.
* **Interactive Wellbeing Dashboard:** Score Gauge, Radar Chart keseimbangan hidup, dan riwayat progres.
* **What-If Simulator:** Penggeser interaktif dengan *auto-clamping* untuk melihat dampak perubahan kebiasaan terhadap skor secara seketika (*real-time*).
* **AI Detox Coach:** Rencana aksi harian 7 hari berprogres dengan alternatif luring (*offline alternative*) dan pelacakan *streak*.
* **Privasi Penuh (Mode Guest):** Mendukung penggunaan tanpa registrasi (*Zero-Server Storage*, tersimpan aman di `localStorage`).

---

## 2. Struktur Monorepo

```text
detoxnet/
├── AGENTS.md                 # Aturan pengerjaan tim & kepemilikan folder
├── rancangan.md              # Kontrak API, skema DB & roadmap langkah tim
├── DESIGN.md                 # Sistem desain 'Deep Calm & Clarity'
├── antislop.md               # Filter anti-slop (Miqdad Badjuber framework)
├── supabase/                 # Skema PostgreSQL & RLS idempoten
├── docs/                     # Model card & laporan user testing
├── ml/                       # Eksperimen, dataset Kaggle, training K-Means & RF
├── apps/
│   ├── web/                  # Next.js 15 (App Router, Tailwind CSS, Recharts)
│   └── api/                  # Python FastAPI, inference ML, Gemini AI
```

---

## 3. Menjalankan Proyek Secara Lokal

### Prasyarat
* Node.js v20+ & npm
* Python 3.11+
* Supabase Account & Gemini API Key (opsional jika menggunakan mode mock)

### Frontend (`apps/web`)
```bash
cd apps/web
npm install
npm run dev
# Buka http://localhost:3000 di browser
```

### Backend (`apps/api`)
```bash
cd apps/api
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
# Akses dokumentasi API di http://localhost:8000/docs
```
