# DESIGN.md — Sistem Desain CardiaEdge: "Warm Editorial & Botanical Calm" (v3)

Dokumen ini adalah **sumber kebenaran tunggal untuk identitas visual, token warna, tipografi, dan interaksi**. Jika `AGENTS.md` atau `rancangan.md` bertentangan dengan dokumen ini soal tampilan, **DESIGN.md yang menang**. Pemilik dokumen: Anggota 2 (UI/UX).

> **Catatan revisi v3 (Perombakan Total → CardiaEdge / PulseCam):** Seluruh identitas produk, metafora, tata letak halaman, dan spesifikasi komponen dirombak total untuk platform skrining kardiovaskular & stres otonom berbasis kamera (*rPPG*). **Palet warna (Kertas Udang, Botanical Pine, Terracotta, dan Obsidian Deep) beserta uji kontras WCAG dipertahankan utuh.**

---

## 1. Filosofi & Visi Estetika

* **Konsep:** *"Warm Editorial & Botanical Calm"* — tenang seperti ruang baca bernuansa kertas hangat dan jurnal klinis berkelas, bukan ruang gawat darurat rumah sakit yang dingin atau antarmuka neon *cyberpunk*.
* **Prinsip Utama:** *Teknologi biometrik yang menenangkan dan berempati.* Mengukur denyut jantung dan stres saraf tidak boleh memicu kecemasan baru. Antarmuka terasa seperti produk kesehatan siap pakai, bukan prototipe lomba. Tidak ada stempel/banner kompetisi di area hero; penyebutan kompetisi hanya di catatan kaki footer.
* **Metafora tema (*Champions of the Deep*):** *"Membaca ritme terdalam di balik denyut nadimu."* Menyelam dari permukaan kesibukan harian menuju sinyal biologis paling jujur—memetakan apakah sistem saraf berada dalam badai simpatetik (*Fight-or-Flight*) atau ketenangan parasimpatetik (*Rest-and-Digest*). Metafora hadir lewat bahasa editorial dan gerakan gelombang nadi yang organik.
* **Karakter Visual:** hangat, presisi ilmiah, tenang, berempati. Hindari warna neon menyilaukan, gradien ungu-pink, dan efek visual *sci-fi* berlebihan pada wajah pengguna.

### 1.1 Hero Full-Bleed & Parallax Reveal
* Latar hero berupa foto sinematik yang berganti otomatis (*auto-crossfade*), menggambarkan suasana tenang hingga momen fokus/istirahat: cahaya pagi di meja kerja, seseorang menarik napas dalam di dekat jendela, dan suasana malam yang tenang tanpa tekanan alat medis.
* **Panggung hero terkunci di puncak:** `sticky top-0 h-[100svh]` (pakai `svh`, bukan `vh`, agar tidak melompat oleh address bar mobile). Foto tidak bertranslasi ke bawah, sehingga tidak ada celah putih di bawah navbar.
* **Lembaran konten bawah** (Audit Ilmiah & 4 Arketipe Otonom) meluncur naik menutup hero: `relative z-10 bg-[var(--bg)] border-t border-[var(--hairline)]`.
* Teks hero memudar halus (*gentle fade-out*) saat lembaran mulai menutupinya.
* **Navbar adaptif:** di puncak hero = transparan kaca dengan teks putih; setelah scroll > 40px = bilah *frosted linen* (`backdrop-blur`) dengan teks `--ink`. Transisi 200 ms.

### 1.2 Aturan Foto Hero (wajib)
1. **Lisensi:** hanya foto milik sendiri/tim atau berlisensi bebas pakai komersial (mis. Unsplash/Pexels). Simpan atribusi (fotografer + tautan) di `apps/web/src/data/photoCredits.ts` dan tampilkan di footer. Hindari foto wajah orang yang dikenali kecuali memakai foto sendiri dengan izin tertulis.
2. **Jumlah & bobot:** 3–4 foto, format **WebP/AVIF**, lebar 1920 px, target ≤ 250 KB per foto. Foto pertama dimuat `priority`; sisanya *lazy*. Sediakan `blur placeholder`.
3. **Keterbacaan (scrim):** teks putih di atas foto harus ≥ 4.5:1. Gunakan **scrim tipis** (gradien dari bawah/kiri, opasitas ≤ 45%) + `text-shadow` halus, bukan overlay gelap tebal. Uji dengan foto yang **paling terang**. Pilih foto bernada tengah-gelap sebagai prioritas.
4. **Aksesibilitas gerak:** crossfade otomatis wajib punya **tombol Jeda/Putar** dan indikator slide yang bisa difokus keyboard. Di bawah `prefers-reduced-motion: reduce`: tanpa crossfade otomatis, tanpa zoom, tanpa parallax (tampilkan foto pertama statis).
5. **Performa mobile:** parallax hanya memakai `transform` (tanpa animasi `top/height`), listener `scroll` bersifat *passive* atau memakai `requestAnimationFrame`. Di layar < 768 px, kurangi ke fade-out teks saja (tanpa parallax multi-plane).
6. Foto bersifat dekoratif: `alt=""` dan `aria-hidden`, sedangkan makna hero disampaikan lewat teks.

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

---

## 3. Tipografi & Hierarki

| Peran | Font | Aturan |
| :--- | :--- | :--- |
| Hero Display | `Plus Jakarta Sans` Bold/ExtraBold, putih `#FFFFFF`, kerning `-0.02em` | Kata "Membaca", "Meredakan" |
| Hero Aksen | `Playfair Display` *Italic* (putih lembut) | Frasa "ritme jantung," dan "badai stres." |
| Heading bagian bawah | `Plus Jakarta Sans`, `2.25rem`–`3rem`, `var(--ink)` | Gunakan `clamp()` agar responsif |
| Body & data | `Inter`, line-height `1.6` | Minimal 16px untuk body |
| Angka biometrik | `JetBrains Mono` (`tabular-nums`, fallback `ui-monospace`) | **Wajib** `tabular-nums` agar angka BPM, timer 20.0 dtk, dan RMSSD yang bergerak real-time tidak bergetar/bergeser lebarnya |

* Muat semua font via `next/font` (self-host, tanpa request ke Google saat runtime). Batasi bobot yang dipakai (Jakarta 600/700/800, Inter 400/500/600, Playfair italic 400/500, Mono 500/600) agar ringan.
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

1. **Parallax multi-plane (desktop):** latar 0.4× scroll + *slow zoom* halus, teks hero 0.18× scroll, lembaran bawah 1.0×. Hanya `transform`/`opacity`.
2. **Crossfade hero:** interval 4.5 detik, durasi transisi 900 ms, ada tombol Jeda.
3. **Aliran Real-Time Chart.js PPG:** buffer jendela geser (*sliding window* 6–8 detik terakhir) diperbarui halus tanpa *re-layout* DOM. Angka BPM dan HRV diperbarui setiap 1 detik (`tabular-nums`) agar mudah dibaca, sementara kurva BVP bergerak kontinu.
4. **Debounce simulasi What-If:** 250 ms + batalkan permintaan lama (`AbortController`); pertahankan hasil terakhir yang valid saat error.
5. **Token gerak:** durasi `150 / 250 / 600 ms`; easing `cubic-bezier(0.22, 1, 0.36, 1)`. Semua animasi dekoratif dimatikan oleh `prefers-reduced-motion` (kecuali grafik pembacaan sinyal langsung atas permintaan pengguna).
6. **Zero Dark Pattern:** tanpa notifikasi menakut-nakuti (*"Jantung Anda bahaya!"*), tanpa hitungan mundur menekan, tanpa *streak shaming*. Saat streak putus: *"Tidak apa-apa, mari ambil napas sejenak dan mulai lagi hari ini."*

---

## 6. Tata Letak Per Halaman (ringkas)

| Halaman | Struktur |
| :--- | :--- |
| `/` Landing | Hero sinematik → (lembaran naik) **Audit Ilmiah** (3 statistik bersumber) → **4 Arketipe Otonom** → Cara Kerja rPPG (3 langkah: Kamera → Sinyal Kapiler → Pemulihan) → CTA "Mulai Scan 20 Detik" → Footer |
| `/auth` | Kartu tunggal terpusat: Masuk / Daftar (tab) + tombol "Lanjut sebagai Tamu" |
| `/scan` | Bilah atas: Konteks singkat (jam tidur, kafein, aktivitas) + tombol **"Simulasi Sinyal Demo"** (3 preset tanpa butuh kamera); Tengah: Split 2 kolom (kiri `PulseCamViewport` dengan ROI Face Mesh + cincin 20 dtk; kanan `LivePulseChart` Chart.js real-time + pembacaan SQI & BPM live + mode proyektor) |
| `/dashboard` | Baris atas: Kartu Profil Otonom + `StressGauge` + `AutonomicBalanceBar`; Tengah: Grid metrik HRV (`BPM`, `RMSSD`, `SDNN`, `pNN50`, `LF/HF`, `SQI`) + Radar Otonom + Top Triggers; Bawah: What-If Recovery Simulator + Grafik Tren 14 Hari + Export Kartu + `ProfessionalHelpCard` (kondisional) + Disclaimer |
| `/recovery` | Header streak + lencana sumber (`AI` / `Standar`); Kartu **Aksi Seketika (3–5 menit)**; Daftar 7 hari regulasi otonom; Form check-in harian |
| `/breathe` | `BreathingPacer` besar di tengah, pemilih pola (*Cyclic Sighing*, *Box 4-4-4-4*, *4-7-8*), toggle opsional **"Pantau Nadi Live"** saat bernapas, panel suara latar (default mati) |
| `/settings` | Mode Malam, preferensi tampilkan overlay Face Mesh, info Guest/akun, "Hapus semua data saya" (dialog konfirmasi), "Hapus akun" |

---

## 7. Checklist Visual (Definition of Done UI)
- [ ] Semua token berasal dari CSS variables; tidak ada hex hardcode di komponen.
- [ ] Kontras teks ≥ 4.5:1 (teks kecil) di mode terang **dan** gelap; hero lolos dengan foto paling terang.
- [ ] Status stres otonom selalu ikon + teks.
- [ ] Angka real-time memakai `JetBrains Mono` dengan `tabular-nums`.
- [ ] Responsif di 360px & 1280px (termasuk viewport kamera `/scan`); tidak ada scroll horizontal.
- [ ] `prefers-reduced-motion` dihormati; hero punya tombol jeda.
- [ ] Fokus keyboard terlihat di semua kontrol; urutan tab logis.
- [ ] Foto hero ≤ 250 KB, atribusi tercantum.
