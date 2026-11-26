# antislop.md — Aturan Filter Anti-Slop CardiaEdge

> Diadaptasi dari framework **AntiSlop** karya **Miqdad Badjuber** (`miqdadbadjuber/anti-slop`) dan standar keunggulan **Impeccable**.
> Aturan ini wajib dipatuhi oleh setiap pengembang dan AI Coding Agent saat menulis kode, menyusun UI, dan membuat teks antarmuka **CardiaEdge**.

---

## 1. Filosofi Inti: "Filter, Bukan Sekadar Gaya"

Tujuan antislop adalah memastikan antarmuka dan kode terasa **dikerjakan secara teliti oleh perancang profesional manusia**, bukan hasil rata-rata matematis generik dari model kecerdasan buatan.

---

## 2. Hard Gates (Larangan Keras — Gagal Otomatis Jika Dilanggar)

1. **HG-01 (Nol Halusinasi Metrik):** Dilarang mencantumkan statistik palsu seperti *"99.9% akurasi klinis"* atau *"Terbukti menurunkan stres 4x lipat"*. Seluruh statistik eksternal wajib bersumber ilmiah riil dan dicatat di `apps/web/src/data/sources.ts`.
2. **HG-02 (Aksesibilitas Kontras & Semantik):**
   - Rasio kontras teks normal minimal $4.5:1$ terhadap latar belakang (WCAG AA).
   - Elemen interaktif wajib memiliki `focus-visible:ring-2` atau outline fokus yang jelas untuk navigasi keyboard.
   - Wajib menggunakan elemen HTML semantik (`<main>`, `<nav>`, `<section>`, `<article>`, `<button>`, `<fieldset>`), bukan `<div>` bertingkat tanpa arti.
3. **HG-03 (Bebas Diagnosis Medis):** CardiaEdge adalah alat skrining kebugaran kardiovaskular & kesadaran stres otonom berbasis rPPG, bukan instrumen diagnosis medis atau pengganti EKG klinis. Wajib menyertakan disclaimer di `/scan`, `/dashboard`, dan footer.
4. **HG-04 (Privasi Zero-Video-Upload & Konsistensi Rentang Biometrik):** Video wajah wajib diproses 100% di browser dan tidak pernah dikirim ke server/database. Validasi rentang metrik HRV & konteks gaya hidup (`rancangan.md` §5.2) wajib konsisten antara client, schema backend (Zod / Pydantic), dan check constraint PostgreSQL.

---

## 3. Filter Klise Visual (Anti-Slop UI)

* ❌ **Dilarang:** Gradien ungu-neon ke biru (*purple-to-blue AI gradient*) mengambang di atas kartu putih.
* ❌ **Dilarang:** Badge kapsul melayang dengan emoji kilauan (*"✨ AI Powered Magic ✨"*).
* ❌ **Dilarang:** Grid 3 kolom klise dengan kartu identik yang masing-masing berisi lingkaran warna pastel dan satu ikon di tengahnya.
* ❌ **Dilarang:** Border tipis glowing berwarna ungu/cyan tanpa fungsi struktural maupun efek *sci-fi* berlebihan di atas wajah pengguna.
* ✅ **Gunakan:** Sistem desain dual-surface sesuai `DESIGN.md` (Landing editorial Deep Teal & Soft Mint; halaman aplikasi Warm Editorial *Kertas Udang / Botanical Pine / Terracotta* + dark mode *Obsidian Deep*), tipografi dengan hierarki jelas, dan visualisasi data/sinyal yang fungsional.

---

## 4. Filter Copywriting (Bahasa Indonesia Autentik)

* ❌ **Dilarang:** Gaya bahasa korporat kaku hiperbolik (*"Selamat datang di era revolusi kecerdasan buatan terdepan untuk mentransformasi kesehatan jantung Anda"*).
* ❌ **Dilarang:** Bahasa menakut-nakuti atau menyalahkan pengguna (*"Jantung Anda dalam bahaya aritmia!"*, *"Streak Anda hancur karena malas!"*).
* ✅ **Gunakan:** Bahasa Indonesia yang hangat, tenang, berempati, dan realistis untuk mahasiswa maupun pekerja:
  * *"Membaca ritme jantung, memetakan stres otonom dari kamera biasa."*
  * *"Pola ritme & beban stres ini perlu perhatian lebih lanjut."*
  * *"Tidak apa-apa, mari ambil napas sejenak dan mulai lagi hari ini."*

---

## 5. Filter Kebersihan Kode (Code Hygiene)

* ❌ **Dilarang:** Komentar malas yang hanya menarasikan sintaks kode:
  ```typescript
  // BAD:
  // Fungsi untuk menghitung streak
  const calculateStreak = () => ...
  ```
* ❌ **Dilarang:** Placeholder stub tanpa catatan step yang jelas atau fungsi tiruan kosong di jalur produksi.
* ✅ **Wajib:** Penanganan status lengkap pada setiap modul:
  * *Loading state* (skeleton dinamis yang proporsional).
  * *Empty state* yang memandu pengguna mengambil langkah berikutnya.
  * *Error recovery* dengan tombol tindakan (*"Coba lagi"* atau *"Gunakan Simulasi Sinyal Demo"*).
