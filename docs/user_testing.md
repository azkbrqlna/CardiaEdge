# Dokumentasi Uji Pengguna & Handoff Staging — CardiaEdge

> **Kompetisi:** Web Application Competition Techcomfest 2027 (Sub-Tema 3: Smart Lifestyle & Digital Wellbeing)
> **Tim:** Anggota 3 (Data, Auth, Dashboard, Recovery Coach & Integrasi Sesi)

---

## 1. Ringkasan Pengujian Alur (Guest vs User)

### A. Alur Tamu (Guest Mode)
1. **Akses Tanpa Akun:** Pengguna membuka `/` atau langsung ke `/scan` tanpa masuk. Mode Guest aktif secara lokal.
2. **Pemindaian & Penyimpanan Lokal:** 
   - Pengguna dapat memilih salah satu dari 3 preset **Simulasi Sinyal Demo** (atau menggunakan kamera perangkat).
   - Data biometrik, hasil analisis otonom, dan rencana pemulihan disimpan di `localStorage` (`cardiaedge:v1:scans`, `cardiaedge:v1:protocol`, `cardiaedge:v1:logs`).
3. **Dashboard & Pemulihan:** Halaman `/dashboard` dan `/recovery` membaca data dari `guestStorage` secara real-time, menampilkan grafik tren, Stress Score, dan checklist 7 hari tanpa memerlukan koneksi database server.

### B. Alur Pengguna Terdaftar (User Mode)
1. **Otentikasi Aman:** 
   - Pendaftaran (`POST /api/auth/register`) dan Masuk (`POST /api/auth/login`) menggunakan validasi Zod ketat dan hashing `bcryptjs` (cost 12).
   - Sesi disimpan dalam cookie `ce_session` (`httpOnly`, `sameSite=lax`, aman di produksi).
2. **Storage Adapter Transparan (`remoteStorage`):**
   - Saat `useSession()` mendeteksi status `authenticated`, aplikasi secara otomatis beralih ke `remoteStorage` yang berbicara ke Route Handlers `/api/data/*`.
   - Setiap query SQL di server menggunakan parameter terproteksi (`$1, $2`) dan **selalu** memfilter `user_id` dari sesi server (menjamin isolasi data ketat antar-akun).
3. **Privasi Total & Penghapusan Data:**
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
| `apps/web/src/lib/rppg/` & UI A2 | A2 — MediaPipe Face Mesh, POS DSP, Live Chart.js PPG, Landing, `/scan`, `/breathe`, `/settings`. | ✅ Berhasil memanggil `api.analyze()` dan menyimpan hasil via `StorageAdapter`. |
| `apps/web/src/server/` & `/app/api/` | A3 — Skema PostgreSQL, Auth JWT, Repository, Route Handlers Data (`scans`, `plans`, `logs`), Dashboard, Recovery Coach. | ✅ Selesai penuh dan terverifikasi dengan isolasi data. |

---

## 4. Kesimpulan Checklist Anggota 3 (A3)
Seluruh checklist pengerjaan Anggota 3 dari Step 0 hingga Step 3 (termasuk verifikasi alur Guest & User serta privasi data) telah **selesai dan terverifikasi penuh** pada repositori monorepo CardiaEdge.
