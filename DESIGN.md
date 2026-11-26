# DESIGN.md — Sistem Desain CardiaEdge: Dual-Surface Editorial & Botanical Calm (v3.1)

Dokumen ini adalah **sumber kebenaran tunggal untuk identitas visual, token warna, tipografi, dan interaksi**. Jika `AGENTS.md` atau `rancangan.md` bertentangan dengan dokumen ini soal tampilan, **DESIGN.md yang menang**. Pemilik dokumen: Anggota 2 (UI/UX).

> **Catatan revisi v3.1 (Penyelarasan Implementasi Terkini):** CardiaEdge menerapkan pendekatan **Dual-Surface**:
> 1. **Landing Page (`/` — Editorial Deep Teal & Mint):** menggunakan gradien Deep Teal (`#004B47` / `#005F5A`), Soft Mint (`#DDEEEC` / `#E8F3F1`), Putih (`#FFFFFF`), aksen Bright Teal (`#0FA8A3`) & Coral CTA (`#FF5A52`), `Lenis` smooth scroll, dan pinned hero parallax.
> 2. **Halaman Aplikasi (`/auth`, `/scan`, `/dashboard`, `/recovery`, `/breathe`, `/settings` — Warm Editorial & Botanical Calm):** menggunakan token CSS variables **Kertas Udang (`#D4C3A3`)**, **Botanical Pine (`#184635`)**, **Terracotta (`#B3482C`)**, serta mode gelap **Obsidian Deep (`#0E1013`)** beserta uji kontras WCAG.

---

## 1. Filosofi & Visi Estetika

* **Konsep:** *"Warm Editorial & Botanical Calm"* — tenang seperti ruang baca bernuansa kertas hangat dan jurnal bioteknologi/klinis berkelas, bukan ruang gawat darurat rumah sakit yang dingin atau antarmuka neon *cyberpunk*.
* **Prinsip Utama:** *Teknologi biometrik yang menenangkan dan berempati.* Mengukur denyut jantung dan stres saraf tidak boleh memicu kecemasan baru. Antarmuka terasa seperti produk kesehatan siap pakai, bukan prototipe lomba. Tidak ada stempel/banner kompetisi di area hero; penyebutan kompetisi hanya di catatan kaki footer.
* **Metafora tema (*Champions of the Deep*):** *"Membaca ritme terdalam di balik denyut nadimu."* Menyelam dari permukaan kesibukan harian menuju sinyal biologis paling jujur—memetakan apakah sistem saraf berada dalam badai simpatetik (*Fight-or-Flight*) atau ketenangan parasimpatetik (*Rest-and-Digest*). Metafora hadir lewat bahasa editorial dan gerakan gelombang nadi yang organik.
* **Karakter Visual:** hangat, presisi ilmiah, tenang, berempati. Hindari warna neon menyilaukan, gradien ungu-pink, dan efek visual *sci-fi* berlebihan pada wajah pengguna.

### 1.1 Hero Full-Bleed & Scroll Reveal (Landing `/`)
* **Pinned Hero (`PolpharmaHero`):** wadah `md:h-[155vh]` dengan panggung sticky `md:sticky md:top-0 min-h-[100svh] md:h-[100svh]` (pakai `svh`, bukan `vh`, agar tidak melompat oleh address bar mobile). Latar belakang memakai gradien Deep Teal ke Mint (`#005F5A → #0A7A76 → #9AC8C4`) beserta dua lingkaran Venn-merge translusen yang bergerak berlawanan saat scroll.
* **Lembaran & sekuens konten bawah (`PolpharmaScrollSections` & `PolpharmaDataSections`):** terdiri atas Intro Privasi (`#004B47`), Foto Parallax Penuh (`pb-biotech-lab.jpg`), Strip Statistik Inti (`20 dtk`, `0 KB`, `4`), sekuens *Cara Kerja* dengan *word-fill* mengikuti scroll, *Pinned Statement* (*circle clip-path wipe* + `pb-glass-spheres.jpg`), *Pinned 4-Step Pillars*, *Glass Interstitial*, *Alur Pemindaian*, Tabel *Profil Otonom*, Carousel Modul (*draggable*), **Audit Ilmiah** (`CARDIA_SOURCES`), CTA Penutup, dan Footer.
* **Navbar adaptif (`LandingNavbar`):** membaca atribut `data-nav-theme="dark" | "light"` dari section yang sedang berada di bawah puncak viewport dan berpindah otomatis antara mode kaca Deep Teal (teks putih) dan pil putih (`#0A3D3A`), dilengkapi pil *Simulasi Demo* mengambang di kanan bawah pada desktop/tablet.
* **Smooth Scrolling (`SmoothScrollProvider`):** memakai `Lenis` pada landing `/` dan otomatis nonaktif ketika `prefers-reduced-motion: reduce` aktif.

### 1.2 Aturan Foto & Aset Visual (Landing `/`)
1. **Lisensi & Atribusi:** aset visual di `apps/web/public/hero/*.jpg` (`pb-biotech-lab.jpg`, `pb-glass-spheres.jpg`, `hero-calm-pulse.jpg`) adalah visual *AI-generated* lokal milik tim (`AI GENERATED`), dicatat di `apps/web/src/data/photoCredits.ts` (`PHOTO_CREDITS`), dan ditampilkan atribusinya di footer. Hindari foto wajah orang yang dikenali tanpa izin tertulis.
2. **Format & Bobot Saat Ini:** aset di `apps/web/public/hero/` saat ini berformat `.jpg` (~475–734 KB); foto di bagian atas/hero memakai `sizes` responsif, sedangkan konversi/kompresi ke `.webp` ≤ 250 KB direkomendasikan sebagai optimasi menjelang rilis final.
3. **Keterbacaan (scrim):** teks putih di atas foto/gradien wajib ≥ 4.5:1 dengan overlay gradien Deep Teal (`#004B47`) yang memadai.
4. **Aksesibilitas gerak:** di bawah `prefers-reduced-motion: reduce`, seluruh animasi scroll-linked, parallax, smooth scroll `Lenis`, dan efek *word-fill* dimatikan (teks tampil penuh secara statis).
5. **Performa mobile:** parallax hanya memakai `transform` dan `opacity` melalui `requestAnimationFrame` dengan listener `passive: true`. Di layar `< 768 px`, efek parallax multi-plane dinonaktifkan agar scroll tetap ringan.
6. Foto dekoratif menggunakan `alt=""` atau deskripsi ringkas non-redundan, sedangkan makna konten disampaikan lewat teks editorial.

---

## 2. Palet Warna (Dipertahankan Utuh)

### 2.1 Token Final (Proporsi 60-30-10)

| Peran | Token | Mode Terang (Kertas Udang) | Mode Gelap (Obsidian Deep) | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| 60% | `--bg` | `#D4C3A3` | `#0E1013` | Kanvas utama |
| 60% | `--surface` | `#DFD0B5` | `#161920` | Kartu, panel, dialog |
| 60% | `--hairline` | `#BAA789` | `rgba(255,255,255,0.08)` | Garis, grid EKG halus, batas |
| 30% | `--ink` | `#241D17` | `#F4F4F5` | Teks utama |
| 30% | `--ink-muted` | **`#574838`** | `#A1A1AA` | Teks sekunder, satuan metrik, label |
| 30% | `--ocean` | `#153C32` | `#38BDF8` | Aksen heading arketipe otonom |
| 30% | `--primary` | `#184635` | `#2DD4BF` | Brand, tombol primer, bar Parasimpatetik (*Rest-and-Digest*), ROI Face Mesh |
| 30% | `--primary-strong` | `#103326` | `#14B8A6` | Hover tombol primer |
| 30% | `--mist` | `#C8B695` | `#112328` | Latar badge privasi, kontainer disclaimer |
| 10% | `--accent` | `#B3482C` | `#F43F5E` | **Fill tombol CTA, garis gelombang nadi (PPG/EKG), & bar Simpatetik** (lihat aturan 2.4) |
| — | `--on-primary` | `#FFFFFF` | `#0E1013` | Teks di atas `--primary` |
| — | `--on-accent` | `#FFFFFF` | `#0E1013` | Teks di atas `--accent` |

### 2.2 Token Tingkat Stres Otonom (ikon + teks label wajib, bukan hanya warna)

| Level | Label UI | Ikon (Lucide) | Fill Badge (Terang) | Teks/Ikon di Mode Gelap |
| :--- | :--- | :--- | :--- | :--- |
| Low | Rileks (Parasimpatetik) | `CheckCircle2` | `--risk-low` `#1E5E41` | `#34D399` |
| Moderate | Beban Adaptif | `Info` | `--risk-moderate` `#8A5210` | `#FBBF24` |
| High | Waspada (Simpatetik) | `AlertTriangle` | `--risk-high` `#A8431F` | `#FB923C` |
| Severe | Perlu Perhatian | `HeartHandshake` | `--risk-severe` `#B91C1C` | `#F87171` |

* **Mode terang:** badge = *fill penuh* warna risiko + teks/ikon putih (semua ≥ 6:1). **Mode gelap:** badge = latar `rgba(warna, 0.16)` + border 1px warna + teks/ikon varian terang.
* Jangan memakai warna risiko sebagai **teks polos** di atas `--bg`/`--surface` mode terang (gagal kontras). Selalu bungkus dalam badge.
* Grafik/gauge memakai warna fill di atas (≥ 3:1 untuk objek grafis).
* Nilai `rgba`/hex mode gelap harus tetap diverifikasi dengan alat kontras saat implementasi.

### 2.3 Hasil Uji Kontras Palet (hitungan WCAG 2.x)

| Pasangan | Rasio | Status | Catatan |
| :--- | :--- | :--- | :--- |
| `ink` `#241D17` di atas `bg` | 9.6 | Lulus | — |
| `primary` `#184635` di atas `bg` / `surface` | 6.2 / 7.0 | Lulus | — |
| putih di atas `primary` | 10.7 | Lulus | — |
| `ink-muted` `#574838` di atas `bg` | ≈ 5.1 | Lulus | Aman untuk teks sekunder & label grafik |
| `accent` `#B3482C` di atas `bg` / `surface` | 3.1 / 3.6 | Grafik & teks besar | Aman untuk garis waveform PPG (≥ 3:1) & fill tombol CTA; **dilarang** untuk teks kecil |
| putih di atas `accent` | 5.4 | Lulus | Tombol CTA aman |
| Moderate `#8A5210` (fill badge, teks putih) | ≥ 6.0 | Lulus | Wajib dibungkus badge |
| High `#A8431F` (fill badge, teks putih) | ≥ 6.0 | Lulus | Wajib dibungkus badge |
| Severe `#B91C1C` (fill badge, teks putih) | 6.5 | Lulus | Wajib dibungkus badge |

### 2.4 Aturan Pemakaian Warna
* `--accent` **tidak boleh** dipakai untuk teks berukuran kecil (< 18.66px bold / 24px normal). Pakai sebagai fill tombol (teks `--on-accent`), kurva sinyal denyut nadi (PPG), ikon besar, atau angka BPM/skor berukuran besar.
* Satu CTA utama per layar memakai `--accent`; tombol sekunder memakai `--primary`.
* Hindari teks `--ink-muted` di atas `--mist` untuk teks kecil (uji dulu).

### 2.5 Snippet Token (`globals.css`)
```css
:root {
  --bg:#D4C3A3; --surface:#DFD0B5; --hairline:#BAA789;
  --ink:#241D17; --ink-muted:#574838;
  --ocean:#153C32; --primary:#184635; --primary-strong:#103326; --mist:#C8B695;
  --accent:#B3482C; --on-primary:#FFFFFF; --on-accent:#FFFFFF;
  --risk-low:#1E5E41; --risk-moderate:#8A5210; --risk-high:#A8431F; --risk-severe:#B91C1C;
  color-scheme: light;
}
:root.dark {
  --bg:#0E1013; --surface:#161920; --hairline:rgba(255,255,255,0.08);
  --ink:#F4F4F5; --ink-muted:#A1A1AA;
  --ocean:#38BDF8; --primary:#2DD4BF; --primary-strong:#14B8A6; --mist:#112328;
  --accent:#F43F5E; --on-primary:#0E1013; --on-accent:#0E1013;
  color-scheme: dark;
}
```
Dark mode memakai strategi **class** (`darkMode: "class"` di Tailwind), default mengikuti `prefers-color-scheme`, dengan toggle manual tersimpan di `localStorage` (`cardiaedge:v1:theme`). Pasang skrip kecil di `<head>` untuk menerapkan class sebelum render agar tidak berkedip (*FOUC*).

### 2.6 Palet Landing Page (`/`) — Editorial Deep Teal & Mint

| Peran | Hex | Penggunaan |
| :--- | :--- | :--- |
| Deep Teal Primary | `#004B47` / `#005F5A` | Hero gradient, section gelap, panel pilar, footer |
| Soft Mint Surface | `#DDEEEC` / `#E8F3F1` | Section terang bergantian, kartu modul terang, Audit Ilmiah |
| Pure White | `#FFFFFF` | Section konten bersih & kartu sumber ilmiah |
| Ink Primary / Muted | `#0A3D3A` / `#435755` (`#5F7371` teks besar) | Teks utama & sekunder di atas latar terang/mint |
| Bright Teal | `#0FA8A3` | Aksen progres SVG, kartu modul tengah, indikator aktif |
| Coral CTA | `#FF5A52` | Tombol CTA primer (*Mulai scan*), dot *eyebrow*, motif `CoralFourDots` |

---

## 3. Tipografi & Hierarki

| Peran | Font | Aturan |
| :--- | :--- | :--- |
| Display / App Heading | `Plus Jakarta Sans` Bold/ExtraBold, kerning `-0.02em` | Heading aplikasi (`/auth`, `/scan`, `/dashboard`, dst.) |
| Editorial / Landing Display | `Playfair Display` *Normal & Italic* (`--font-serif`, `.font-editorial`) | Judul editorial besar di Landing `/` dan aksen *italic* |
| Body & data | `Inter`, line-height `1.6` | Minimal 16px untuk body |
| Angka biometrik | `JetBrains Mono` (`tabular-nums`, fallback `ui-monospace`) | **Wajib** `tabular-nums` agar angka BPM, timer 20.0 dtk, dan RMSSD yang bergerak real-time tidak bergetar/bergeser lebarnya |

* Muat semua font via `next/font` (self-host, tanpa request ke Google saat runtime). Batasi bobot yang dipakai (Jakarta 600/700/800, Inter 400/500/600, Playfair normal & italic 400/500, Mono 500/600) agar ringan.
* Teks Indonesia cenderung panjang: beri ruang dan hindari tombol dengan lebar tetap.

---

## 4. Spesifikasi Komponen Inti

| Komponen | Spesifikasi |
| :--- | :--- |
| **Button** | Primer: `--primary` + `--on-primary`; CTA: `--accent` + `--on-accent`; radius 12px; tinggi ≥ 44px; fokus: ring 2px `--primary` offset 2px; state `loading` (spinner + `aria-busy`) dan `disabled`. |
| **Card** | `--surface`, border 1px `--hairline`, radius 16px, padding 20–28px, bayangan sangat tipis. Hover (jika interaktif): naik 2px + bayangan halus. |
| **RiskBadge** | Sesuai 2.2; menerima `level` (`Low`/`Moderate`/`High`/`Severe`); selalu ikon + teks; ukuran `sm`/`md`. |
| **StressGauge** | SVG setengah lingkaran buatan sendiri; busur bergerak 0–100 (Autonomic Stress Score); warna busur mengikuti level; angka `JetBrains Mono` di tengah; animasi isi 600 ms (nonaktif saat reduced-motion); `role="img"` + `aria-label="Skor stres otonom 68 dari 100, tingkat Waspada"`. |
| **PulseCamViewport** | Pratinjau kamera ter-mirror (`scale-x-[-1]`), rasio 4:3 atau 16:9 responsif, overlay ROI dahi & pipi halus berwarna `--primary` (bisa dimatikan di Pengaturan), cincin progres 20 detik, badge **SQI (Signal Quality Index)** + pesan pembantu pencahayaan/gerakan, dan badge privasi *"100% Lokal di Browser"*. |
| **LivePulseChart (Chart.js)** | Grafik gelombang denyut nadi (PPG/BVP) waktu-nyata berbasis `chart.js` di atas kanvas bergrid `--hairline`. Garis kurva memakai `--accent` (ketebalan 2.5px, halus). Saat mode proyektor/presentasi, menyediakan toggle **"Layar Proyektor / Fullscreen"** agar juri bisa melihat gelombang denyut jantung dari jauh. |
| **AutonomicBalanceBar** | Dua segmen horizontal berpasangan: kiri `--accent` (**Simpatetik / Fight-or-Flight %**), kanan `--primary` (**Parasimpatetik / Rest-and-Digest %**), lengkap dengan angka mono dan deskripsi teks aksesibel. |
| **BiometricChart (Chart.js)** | Grafik tren historis BPM, RMSSD, dan Stress Score 14 hari + radar/bar 4 dimensi otonom. Warna murni dari CSS variables; sertakan tabel ringkas `sr-only` sebagai alternatif aksesibel. |
| **BreathingPacer** | Lingkaran panduan napas organik (tanpa hentakan keras) mengikuti fase *Tarik — Tahan — Hembus* berbasis timestamp `performance.now()`. Mematuhi `prefers-reduced-motion` (mengganti animasi skala dengan progress bar halus + teks fase). |
| **DisclaimerBanner** | `--mist`, ikon `Info`, menyatakan alat ini adalah skrining kebugaran berbasis rPPG, bukan diagnosis klinis medis/pengganti EKG rumah sakit. Tidak bisa ditutup di halaman hasil. |
| **ProfessionalHelpCard** | Nada hangat & suportif, tanpa melabeli menakutkan. Muncul bila `show_professional_help = true` (stres berat atau pola nadi istirahat perlu pemeriksaan lebih lanjut). Mengajak konsultasi ke dokter/layanan kesehatan terdekat tanpa nomor darurat karangan. |
| **Slider** | Native `input[type=range]` yang distilasi: label, nilai (mono), satuan, `aria-valuetext`; tombol ± untuk presisi di mobile. |
| **Toast/Inline Error** | Pesan ramah Bahasa Indonesia + tindakan ("Coba lagi" / "Gunakan Simulasi Demo"). |
| **Navbar & Footer** | Perilaku adaptif sesuai 1.1; footer memuat disclaimer non-medis, catatan privasi *"Zero Video Upload"*, kredit foto, dan catatan kompetisi. |

---

## 5. Interaksi & Gerak

1. **Landing Parallax & Scroll Reveal (desktop):** *pinned hero* (`md:h-[155vh]`) dengan Venn-merge circles, parallax foto penuh (`0.22×` / `0.08×`), *word-fill* mengikuti progres scroll, *circle clip-path wipe*, dan *pinned 4-step pillars*. Dimatikan di `< 768 px` atau `prefers-reduced-motion: reduce`.
2. **Smooth Scroll (`Lenis`):** aktif pada Landing `/` via `SmoothScrollProvider`; nonaktif otomatis saat `prefers-reduced-motion: reduce`.
3. **Aliran Real-Time Chart.js PPG:** buffer jendela geser (*sliding window* 6–8 detik terakhir) diperbarui halus tanpa *re-layout* DOM. Angka BPM dan HRV diperbarui setiap 1 detik (`tabular-nums`) agar mudah dibaca, sementara kurva BVP bergerak kontinu.
4. **Debounce simulasi What-If:** 250 ms + batalkan permintaan lama (`AbortController`); pertahankan hasil terakhir yang valid saat error.
5. **Token gerak:** durasi `150 / 250 / 600 ms`; easing `cubic-bezier(0.22, 1, 0.36, 1)`. Semua animasi dekoratif dimatikan oleh `prefers-reduced-motion` (kecuali grafik pembacaan sinyal langsung atas permintaan pengguna).
6. **Zero Dark Pattern:** tanpa notifikasi menakut-nakuti (*"Jantung Anda bahaya!"*), tanpa hitungan mundur menekan, tanpa *streak shaming*. Saat streak putus: *"Tidak apa-apa, mari ambil napas sejenak dan mulai lagi hari ini."*

---

## 6. Tata Letak Per Halaman (ringkas)

| Halaman | Struktur |
| :--- | :--- |
| `/` Landing | `LandingNavbar` adaptif → `PolpharmaHero` (gradien Deep Teal + Venn circles) → Intro Privasi → Foto Parallax → Strip Statistik (`20 dtk`, `0 KB`, `4`) → *Cara Kerja* (*word-fill*) → *Privasi Tanpa Kompromi* (*circle wipe*) → 4 Pilar Utama → Glass Interstitial → *Alur Pemindaian* → Tabel *Profil Otonom* → Carousel Modul → **Audit Ilmiah** (`CARDIA_SOURCES`) → CTA Penutup → Footer (`PHOTO_CREDITS`) |
| `/auth` | Split 2 kolom: Panel Brand `--primary` (kiri) + Form Masuk / Daftar + "Mode Tamu (Privat)" (kanan) |
| `/scan` | Bilah atas: Konteks singkat (jam tidur, kafein, aktivitas) + tombol **"Simulasi Sinyal Demo"** (3 preset tanpa butuh kamera); Tengah: Split 2 kolom (kiri `PulseCamViewport` dengan ROI Face Mesh + cincin 20 dtk; kanan `LivePulseChart` Chart.js real-time + pembacaan SQI & BPM live + mode proyektor) |
| `/dashboard` | Baris atas: Kartu Profil Otonom + `StressGauge` + `AutonomicBalanceBar`; Tengah: Grid metrik HRV (`BPM`, `RMSSD`, `SDNN`, `pNN50`, `LF/HF`, `SQI`) + Radar Otonom + Top Triggers; Bawah: What-If Recovery Simulator + Grafik Tren 14 Hari + Export Kartu + `ProfessionalHelpCard` (kondisional) + Disclaimer |
| `/recovery` | Header streak + lencana sumber (`AI` / `Standar`); Kartu **Aksi Seketika (3–5 menit)**; Daftar 7 hari regulasi otonom; Form check-in harian |
| `/breathe` | `BreathingPacer` besar di tengah, pemilih pola (*Cyclic Sighing*, *Box 4-4-4-4*, *4-7-8*), toggle opsional **"Pantau Nadi Live"** saat bernapas, panel suara latar (default mati) |
| `/settings` | Mode Malam, preferensi tampilkan overlay Face Mesh, info Guest/akun, "Hapus semua data saya" (dialog konfirmasi), "Hapus akun" |

---

## 7. Checklist Visual (Definition of Done UI)
- [ ] Semua komponen halaman aplikasi (`/auth`, `/scan`, `/dashboard`, `/recovery`, `/breathe`, `/settings`) memakai CSS variables dari `globals.css`; landing `/` mengikuti palet Deep Teal & Mint (§2.6).
- [ ] Kontras teks ≥ 4.5:1 (teks kecil) di mode terang **dan** gelap serta section landing.
- [ ] Status stres otonom selalu ikon + teks.
- [ ] Angka real-time memakai `JetBrains Mono` dengan `tabular-nums`.
- [ ] Responsif di 360px & 1280px (termasuk viewport kamera `/scan`); tidak ada scroll horizontal.
- [ ] `prefers-reduced-motion` dihormati di landing & aplikasi.
- [ ] Fokus keyboard terlihat di semua kontrol; urutan tab logis.
- [ ] Atribusi aset visual tercantum di `photoCredits.ts` dan tampil di footer.
