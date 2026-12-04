# Dokumentasi Uji Pengguna & Handoff Staging — CardiaEdge

> **Kompetisi:** Web Application Competition Techcomfest 2027 (Sub-Tema 3: Smart Lifestyle & Digital Wellbeing)
> **Tim:** Anggota 3 (Data, Auth, Dashboard, Recovery Coach & Integrasi Sesi)

---

## 1. Ringkasan Alur Pengguna (Wajib Login)

1. **Akses Publik & Autentikasi Wajib:**
   - Halaman `/` dan `/auth` dapat diakses publik.
   - Seluruh halaman aplikasi (`/scan`, `/dashboard`, `/recovery`, `/breathe`, `/settings`) diproteksi oleh `proxy.ts` (server-side) dan `<RequireAuth>` / `useRequireAuth()` (client-side), sehingga pengunjung yang belum login otomatis diarahkan ke `/auth?next=...&reason=required`.
2. **Otentikasi Aman:**
   - Pendaftaran (`POST /api/auth/register`) dan Masuk (`POST /api/auth/login`) menggunakan validasi Zod ketat dan hashing `bcryptjs` (cost 12).
   - Sesi disimpan dalam cookie `ce_session` (`httpOnly`, `sameSite=lax`, `secure` di produksi HTTPS).
3. **Storage Adapter ke PostgreSQL (`remoteStorage`):**
   - Seluruh data pemindaian (`/scan`), dashboard (`/dashboard`), protokol 7 hari (`/recovery`), dan check-in harian disimpan ke PostgreSQL melalui Route Handlers `/api/data/*`.
   - Setiap query SQL di server menggunakan parameter terproteksi (`$1, $2`) dan **selalu** memfilter `user_id` dari sesi server (menjamin isolasi data ketat antar-akun).
4. **Privasi Total & Penghapusan Data:**
   - Pengguna dapat menghapus seluruh riwayat scan/log melalui `DELETE /api/data/me/data` atau menghapus akun beserta seluruh data terkait melalui `DELETE /api/data/me` (dengan `ON DELETE CASCADE` di PostgreSQL).

---

## 2. Catatan Staging HTTPS & Akses Kamera (`getUserMedia`)

Sesuai aturan keamanan peramban modern dan rancangan arsitektur §8.4:
- API `navigator.mediaDevices.getUserMedia()` untuk pemindaian rPPG wajah **wajib** berjalan di atas protokol aman (**HTTPS**) atau `localhost`.
- Pada lingkungan pengembangan lokal (`http://localhost` / `http://localhost:3000`), peramban mengizinkan akses kamera secara langsung.
- Pada staging/produksi VPS dengan Caddy reverse proxy, sertifikat TLS otomatis diaktifkan pada domain publik (`{$SITE_ADDRESS}`), memastikan modul Face Mesh MediaPipe & POS rPPG DSP dapat berjalan tanpa blokiran izin kamera.

---

## 3. Catatan Handoff Lintas Folder & Integrasi

| Modul / Folder | Tanggung Jawab | Status Integrasi |
| :--- | :--- | :--- |
| `ml/` & `apps/api/` | A1 — ML HRV (Random Forest, K-Means), FastAPI (`/analyze`, `/simulate`, `/generate-plan`), Gemini + fallback. | ✅ Berjalan stateless; diakses Next.js lewat `/ai/*` (Caddy reverse proxy). |
| `apps/web/src/lib/rppg/` & UI A2 | A2 — MediaPipe Face Mesh, POS DSP, Live Chart.js PPG, Landing, `/scan`, `/breathe`, `/settings`. | ✅ Terproteksi wajib login dan menyimpan hasil ke PostgreSQL via `remoteStorage`. |
| `apps/web/src/server/` & `/app/api/` | A3 — Skema PostgreSQL, Auth JWT, Repository, Route Handlers Data (`scans`, `plans`, `logs`), Dashboard, Recovery Coach. | ✅ Selesai penuh dengan isolasi data. |

---

## 4. Verifikasi Otomatis & Templat Uji Silang BPM Nyata

### 4.1 Verifikasi Unit DSP rPPG (`apps/web/src/lib/rppg/rppg.test.ts`)
- Sinyal sintetis **60 BPM (1.0 Hz)** dengan drift pencahayaan 0.15 Hz → lulus (galat < 2 BPM).
- Sinyal sintetis **72 BPM (1.2 Hz)** dengan drift pencahayaan 0.15 Hz → lulus (galat < 2 BPM).
- Sinyal sintetis **90 BPM (1.5 Hz)** dengan drift pencahayaan 0.15 Hz → lulus (galat < 2 BPM).
- Kalkulasi **RMSSD & SDNN** pada deret puncak terkontrol → lulus.

### 4.2 Lembar Uji Silang BPM Nyata (Isi saat Uji 3–5 Penguji)
> *Catatan: Isi kolom berikut hanya dengan data pengukuran nyata terhadap pulse oximeter / smartwatch agar tetap jujur secara ilmiah.*

| Penguji | Kondisi Cahaya | BPM PulseCam (rPPG) | BPM Pembanding (Oximeter/Watch) | Selisih (\|Δ BPM\|) | SQI (%) | Catatan UX |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| P-01 | *(isi saat uji)* | — | — | — | — | — |
| P-02 | *(isi saat uji)* | — | — | — | — | — |
| P-03 | *(isi saat uji)* | — | — | — | — | — |

