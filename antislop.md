# antislop.md — Aturan Filter Anti-Slop DetoxNet

> Diadaptasi dari framework **AntiSlop** karya **Miqdad Badjuber** (`miqdadbadjuber/anti-slop`) dan standar keunggulan **Impeccable**.
> Aturan ini wajib dipatuhi oleh setiap pengembang dan AI Coding Agent saat menulis kode, menyusun UI, dan membuat teks antarmuka.

---

## 1. Filosofi Inti: "Filter, Bukan Sekadar Gaya"

Tujuan antislop adalah memastikan antarmuka dan kode terasa **dikerjakan secara teliti oleh perancang profesional manusia**, bukan hasil rata-rata matematis generik dari model kecerdasan buatan.

---

## 2. Hard Gates (Larangan Keras — Gagal Otomatis Jika Dilanggar)

1. **HG-01 (Nol Halusinasi Metrik):** Dilarang mencantumkan statistik palsu seperti *"99.9% pengguna berhasil detoks"* atau *"Terbukti meningkatkan fokus 4x lipat"*. Seluruh statistik wajib bersumber ilmiah riil dan dicatat di `apps/web/src/data/sources.ts`.
2. **HG-02 (Aksesibilitas Kontras & Semantik):**
   - Rasio kontras teks normal minimal $4.5:1$ terhadap latar belakang (WCAG AA).
   - Elemen interaktif wajib memiliki `focus-visible:ring-2` yang jelas untuk navigasi keyboard.
   - Wajib menggunakan elemen HTML semantik (`<main>`, `<nav>`, `<section>`, `<article>`, `<button>`, `<fieldset>`), bukan `<div>` bertingkat tanpa arti.
3. **HG-03 (Bebas Diagnosis Medis):** DetoxNet adalah alat refleksi digital kebiasaan, bukan instrumen diagnosis psikologis klinis. Wajib menyertakan disclaimer di halaman hasil, dashboard, dan footer.
4. **HG-04 (Konsistensi Relasi Data):** `social_media_hours` tidak boleh melebihi `daily_screen_time_hours`. Validasi wajib aktif di client, backend schema, dan check constraint database.

---

## 3. Filter Klise Visual (Anti-Slop UI)

* ❌ **Dilarang:** Gradien ungu-neon ke biru (*purple-to-blue AI gradient*) mengambang di atas kartu putih.
* ❌ **Dilarang:** Badge kapsul melayang dengan emoji kilauan (*"✨ AI Powered Magic ✨"*).
* ❌ **Dilarang:** Grid 3 kolom klise dengan kartu identik yang masing-masing berisi lingkaran warna pastel dan satu ikon di tengahnya.
* ❌ **Dilarang:** Border tipis glowing berwarna ungu/cyan tanpa fungsi struktural.
* ✅ **Gunakan:** Permukaan kartu bervolume jelas dengan border slate halus (`#E2E8F0` / `#334155`), aksen teal laut yang tenang, tipografi dengan ritme hierarki kuat, dan visualisasi chart data kustom yang fungsional.

---

## 4. Filter Copywriting (Bahasa Indonesia Autentik)

* ❌ **Dilarang:** Gaya bahasa korporat kaku hiperbolik (*"Selamat datang di era revolusi kecerdasan buatan terdepan untuk mentransformasi pengalaman wellbeing Anda"*).
* ❌ **Dilarang:** Bahasa menyalahkan pengguna atau membuat cemas (*"Anda mengalami kecanduan parah!", "Streak Anda hancur karena malas!"*).
* ✅ **Gunakan:** Bahasa Indonesia yang hangat, bersahabat, empatik, dan realistis untuk pelajar/mahasiswa:
  * *"Kenali ritme layarmu tanpa rasa bersalah."*
  * *"Pola ini butuh sedikit perhatian ekstra."*
  * *"Streak terhenti sejenak bukan masalah. Setiap hari baru adalah kesempatan mengambil napas segar."*

---

## 5. Filter Kebersihan Kode (Code Hygiene)

* ❌ **Dilarang:** Komentar malas yang hanya menarasikan sintaks kode:
  ```typescript
  // BAD:
  // Fungsi untuk menghitung streak
  const calculateStreak = () => ...
  ```
* ❌ **Dilarang:** Placeholder stub yang belum selesai seperti `// TODO: implement later` atau fungsi tiruan kosong di jalur produksi.
* ✅ **Wajib:** Penanganan status lengkap pada setiap modul:
  * *Loading state* (skeleton dinamis yang proporsional).
  * *Empty state* yang memandu pengguna mengambil langkah berikutnya.
  * *Error recovery* dengan tombol tindakan (*"Coba lagi"*).
