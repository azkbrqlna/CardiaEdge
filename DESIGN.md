# DESIGN.md — Sistem Desain DetoxNet: "Warm Cinematic Editorial & Botanical Calm" (v2)

Dokumen ini adalah **sumber kebenaran tunggal untuk identitas visual, token warna, tipografi, dan interaksi**. Jika `AGENTS.md` atau `rancangan.md` bertentangan dengan dokumen ini soal tampilan, **DESIGN.md yang menang**. Pemilik dokumen: Anggota 2 (UI/UX).

> **Catatan revisi v2:** token kontras diperbaiki berdasarkan perhitungan rasio WCAG (lihat Bagian 2.3), warna risiko dibuat aman untuk teks, ditambahkan aturan foto hero (lisensi, bobot, scrim, reduced-motion, tombol jeda), spesifikasi komponen, dan snippet token siap pakai.

---

## 1. Filosofi & Visi Estetika

* **Konsep:** *"Warm Cinematic Editorial & Botanical Calm"* — tenang seperti ruang baca bernuansa kertas hangat, berbobot seperti sampul majalah sinematik.
* **Prinsip Utama:** *Produk nyata yang berempati.* Antarmuka terasa seperti produk siap pakai, bukan prototipe lomba. Tidak ada stempel/banner kompetisi di area hero; penyebutan kompetisi hanya di catatan kaki footer.
* **Metafora tema (*Champions of the Deep*):** "menyelam ke dalam kebiasaan digitalmu". Persona = penghuni kedalaman yang ditemukan; Detox Plan = perjalanan naik ke permukaan; Streak = napas panjang. Metafora hanya hadir sebagai **bahasa dan ilustrasi halus**, tidak menambah kompleksitas fitur.
* **Karakter Visual:** sinematik, hangat, berbobot, ilmiah, berempati. Hindari neon, gradien ungu-pink, dan nuansa *gaming*.

### 1.1 Hero Full-Bleed & Parallax Reveal
* Latar hero berupa foto sinematik yang berganti otomatis (*auto-crossfade*), menggambarkan spektrum kebiasaan layar: gulir larut malam di kamar tidur, kelelahan layar di meja kerja, hingga pemulihan membaca tanpa gawai.
* **Panggung hero terkunci di puncak:** `sticky top-0 h-[100svh]` (pakai `svh`, bukan `vh`, agar tidak melompat oleh address bar mobile). Foto tidak bertranslasi ke bawah, sehingga tidak ada celah putih di bawah navbar.
* **Lembaran konten bawah** (Audit Ilmiah & Arketipe) meluncur naik menutup hero: `relative z-10 bg-[var(--bg)] border-t border-[var(--hairline)]`.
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

## 2. Palet Warna

### 2.1 Token Final (Proporsi 60-30-10)

| Peran | Token | Mode Terang (Kertas Udang) | Mode Gelap (Obsidian Deep) | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| 60% | `--bg` | `#D4C3A3` | `#0E1013` | Kanvas utama |
| 60% | `--surface` | `#DFD0B5` | `#161920` | Kartu, panel, dialog |
| 60% | `--hairline` | `#BAA789` | `rgba(255,255,255,0.08)` | Garis & batas halus |
| 30% | `--ink` | `#241D17` | `#F4F4F5` | Teks utama |
| 30% | `--ink-muted` | **`#574838`** *(diperbaiki dari `#645444`)* | `#A1A1AA` | Teks sekunder & label |
| 30% | `--ocean` | `#153C32` | `#38BDF8` | Aksen heading arketipe |
| 30% | `--primary` | `#184635` | `#2DD4BF` | Brand, tombol primer, fokus |
| 30% | `--primary-strong` | `#103326` | `#14B8A6` | Hover tombol primer |
| 30% | `--mist` | `#C8B695` | `#112328` | Latar badge halus, kontainer |
| 10% | `--accent` | `#B3482C` | `#F43F5E` | **Fill tombol CTA & elemen besar** (lihat aturan 2.4) |
| — | `--on-primary` | `#FFFFFF` | `#0E1013` | Teks di atas `--primary` |
| — | `--on-accent` | `#FFFFFF` | `#0E1013` | Teks di atas `--accent` |

### 2.2 Token Tingkat Risiko (ikon + teks label wajib, bukan hanya warna)

| Level | Label UI | Ikon (Lucide) | Fill Badge (Terang) | Teks/Ikon di Mode Gelap |
| :--- | :--- | :--- | :--- | :--- |
| Low | Rendah | `CheckCircle2` | `--risk-low` `#1E5E41` | `#34D399` |
| Moderate | Sedang | `Info` | `--risk-moderate` **`#8A5210`** | `#FBBF24` |
| High | Tinggi | `AlertTriangle` | `--risk-high` **`#A8431F`** | `#FB923C` |
| Severe | Perlu Perhatian | `HeartHandshake` | `--risk-severe` `#B91C1C` | `#F87171` |

* **Mode terang:** badge = *fill penuh* warna risiko + teks/ikon putih (semua ≥ 6:1). **Mode gelap:** badge = latar `rgba(warna, 0.16)` + border 1px warna + teks/ikon varian terang.
* Jangan memakai warna risiko sebagai **teks polos** di atas `--bg`/`--surface` mode terang (gagal kontras). Selalu bungkus dalam badge.
* Grafik/gauge memakai warna fill di atas (≥ 3:1 untuk objek grafis).
* Nilai `rgba`/hex mode gelap harus tetap diverifikasi dengan alat kontras saat implementasi.

### 2.3 Hasil Uji Kontras Palet Awal (hitungan WCAG 2.x)

| Pasangan | Rasio | Status | Tindakan |
| :--- | :--- | :--- | :--- |
| `ink` `#241D17` di atas `bg` | 9.6 | Lulus | — |
| `primary` `#184635` di atas `bg` / `surface` | 6.2 / 7.0 | Lulus | — |
| putih di atas `primary` | 10.7 | Lulus | — |
| `ink-muted` lama `#645444` di atas `bg` | **4.2** | **Gagal teks kecil** | Diganti `#574838` (≈ 5.1) |
| `accent` `#B3482C` di atas `bg` / `surface` | **3.1 / 3.6** | **Gagal teks kecil** | Hanya fill tombol & teks besar |
| putih di atas `accent` | 5.4 | Lulus | Tombol CTA aman |
| Moderate lama `#B46E1B` sebagai teks di `surface` | **2.7** | **Gagal** | Diganti `#8A5210` sebagai fill badge |
| High lama `#C85A32` sebagai teks di `surface` | **2.8** | **Gagal** | Diganti `#A8431F` sebagai fill badge |
| Severe `#B91C1C` sebagai teks di `surface` | 4.3 | Hampir | Dipakai sebagai fill badge (putih 6.5) |

### 2.4 Aturan Pemakaian Warna
* `--accent` **tidak boleh** dipakai untuk teks berukuran kecil (< 18.66px bold / 24px normal). Pakai sebagai fill tombol (teks `--on-accent`), garis, ikon besar, atau angka besar.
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
Dark mode memakai strategi **class** (`darkMode: "class"` di Tailwind), default mengikuti `prefers-color-scheme`, dengan toggle manual tersimpan di `localStorage` (`detoxnet:v1:theme`). Pasang skrip kecil di `<head>` untuk menerapkan class sebelum render agar tidak berkedip (*FOUC*).

---

## 3. Tipografi & Hierarki

| Peran | Font | Aturan |
| :--- | :--- | :--- |
| Hero Display | `Plus Jakarta Sans` Bold/ExtraBold, putih `#FFFFFF`, kerning `-0.02em` | Kata "Menyelami", "Menemukan" |
| Hero Aksen | `Playfair Display` *Italic* (putih lembut / soft mint) | Frasa "kebiasaan layar," dan "kejernihan hidup." |
| Heading bagian bawah | `Plus Jakarta Sans`, `2.25rem`–`3rem`, `var(--ink)` | Gunakan `clamp()` agar responsif |
| Body & data | `Inter`, line-height `1.6` | Minimal 16px untuk body |
| Angka metrik | `JetBrains Mono` (fallback `ui-monospace`) | Skor, persen, jam, timer |

* Muat semua font via `next/font` (self-host, tanpa request ke Google saat runtime). Batasi bobot yang dipakai (mis. Jakarta 600/700/800, Inter 400/500/600, Playfair italic 400/500, Mono 500) agar ringan.
* Teks Indonesia cenderung panjang: beri ruang dan hindari tombol dengan lebar tetap.

---

## 4. Spesifikasi Komponen Inti

| Komponen | Spesifikasi |
| :--- | :--- |
| **Button** | Primer: `--primary` + `--on-primary`; CTA: `--accent` + `--on-accent`; radius 12px; tinggi ≥ 44px; fokus: ring 2px `--primary` offset 2px; state `loading` (spinner + `aria-busy`) dan `disabled`. |
| **Card** | `--surface`, border 1px `--hairline`, radius 16px, padding 20–28px, bayangan sangat tipis. Hover (jika interaktif): naik 2px + bayangan halus. |
| **RiskBadge** | Sesuai 2.2; menerima `level`; selalu ikon + teks; ukuran `sm`/`md`. |
| **ScoreGauge** | SVG setengah lingkaran buatan sendiri (tanpa library); warna busur mengikuti level risiko; angka di tengah `JetBrains Mono`; animasi isi 600 ms (nonaktif saat reduced-motion); `role="img"` + `aria-label="Skor wellbeing 44 dari 100, tingkat risiko Tinggi"`. |
| **Radar/Line Chart (Recharts)** | Warna dari CSS variable (`--primary`, `--ocean`, `--accent`, `--hairline`); tooltip memakai `--surface`; sertakan tabel ringkas tersembunyi (`sr-only`) sebagai alternatif aksesibel. |
| **Stepper (Assessment)** | Indikator 4 langkah, label teks (bukan hanya angka), tombol Kembali/Lanjut konsisten, simpan jawaban saat berpindah langkah. |
| **Slider** | Native `input[type=range]` yang distilasi: label, nilai (mono), satuan, `aria-valuetext` (mis. "5,5 jam"); tombol ± untuk presisi di mobile. |
| **DisclaimerBanner** | `--mist`, ikon `Info`, 1–2 kalimat; tidak bisa ditutup di halaman hasil. |
| **ProfessionalHelpCard** | Nada hangat, tanpa label menakutkan; berisi ajakan bicara dengan konselor/psikolog/layanan kesehatan jiwa setempat. Tidak memuat angka nomor darurat karangan; pakai tautan/daftar yang sudah diverifikasi tim. |
| **Toast/Inline Error** | Pesan ramah Bahasa Indonesia + tindakan ("Coba lagi"). |
| **Navbar & Footer** | Perilaku adaptif sesuai 1.1; footer memuat disclaimer "bukan diagnosis", kredit foto, dan catatan kompetisi. |

---

## 5. Interaksi & Gerak

1. **Parallax multi-plane (desktop):** latar 0.4× scroll + *slow zoom* halus, teks hero 0.18× scroll, lembaran bawah 1.0×. Hanya `transform`/`opacity`.
2. **Crossfade hero:** interval 4.5 detik, durasi transisi 900 ms, ada tombol Jeda.
3. **Auto-Clamping Slider (What-If):** jika `daily_screen_time_hours` diturunkan di bawah `social_media_hours`, geser `social_media_hours` mengikuti; jika `social_media_hours` dinaikkan melebihi `daily_screen_time_hours`, batasi (clamp) pada nilai maksimum yang sah. Payload tidak boleh memicu `422`.
4. **Debounce simulasi:** 250 ms + batalkan permintaan lama (`AbortController`); pertahankan hasil terakhir yang valid saat error.
5. **Token gerak:** durasi `150 / 250 / 600 ms`; easing `cubic-bezier(0.22, 1, 0.36, 1)`. Semua animasi dimatikan oleh `prefers-reduced-motion`.
6. **Zero Dark Pattern:** tanpa hitungan mundur menekan, tanpa ancaman kehilangan streak, tanpa *streak shaming*. Saat streak putus: "Tidak apa-apa, kita mulai lagi hari ini."

---

## 6. Tata Letak Per Halaman (ringkas)

| Halaman | Struktur |
| :--- | :--- |
| `/` Landing | Hero sinematik → (lembaran naik) **Audit Ilmiah** (3 statistik bersumber) → **Arketipe** (4 kartu persona) → Cara Kerja (3 langkah) → CTA "Coba Demo" → Footer |
| `/auth` | Kartu tunggal terpusat: Masuk / Daftar (tab) + tombol "Lanjut sebagai Tamu" |
| `/assessment` | Stepper 4 langkah, bar preset "Isi Data Demo" di atas, ringkasan di langkah terakhir |
| `/dashboard` | Baris atas: Kartu Persona + ScoreGauge; Radar + Top Triggers; What-If Simulator; Line Chart progres; kartu bantuan profesional (kondisional); disclaimer |
| `/coach` | Header streak + lencana sumber rencana; daftar 7 misi (aksen hari aktif); form check-in harian |
| `/focus` | Timer besar di tengah, kontrol minimal, panel 20-20-20 & suara latar |
| `/settings` | Mode Malam, info Guest/akun, "Hapus semua data saya" (dialog konfirmasi) |

---

## 7. Checklist Visual (Definition of Done UI)
- [ ] Semua token berasal dari CSS variables; tidak ada hex hardcode di komponen.
- [ ] Kontras teks ≥ 4.5:1 (teks kecil) di mode terang **dan** gelap; hero lolos dengan foto paling terang.
- [ ] Status risiko selalu ikon + teks.
- [ ] Responsif di 360px & 1280px; tidak ada scroll horizontal.
- [ ] `prefers-reduced-motion` dihormati; hero punya tombol jeda.
- [ ] Fokus keyboard terlihat di semua kontrol; urutan tab logis.
- [ ] Foto hero ≤ 250 KB, atribusi tercantum.
