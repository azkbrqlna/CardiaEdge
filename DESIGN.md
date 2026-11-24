# DESIGN.md — Sistem Desain DetoxNet: "Warm Cinematic Editorial & Botanical Calm"

Dokumen ini adalah acuan positif identitas visual, estetika, dan interaksi untuk seluruh modul antarmuka DetoxNet.

---

## 1. Filosofi & Visi Estetika

* **Konsep:** *"Warm Cinematic Editorial & Botanical Calm"*
* **Prinsip Utama:** *"Produk Nyata yang Berempati & Berbobot Sinematik"*
  * Antarmuka didesain sebagai produk digital yang hidup, tenang, dan siap pakai secara profesional, bukan prototipe perlombaan yang dipenuhi label teknis atau stempel kompetisi.
  * **Hero Full-Bleed Photographic Background & Pure Flat Parallax Motion:**
    * Bagian atas hero menggunakan latar belakang fotografi sinematik resolusi tinggi yang berganti dinamis (*auto-crossfade*), menggambarkan spektrum kebiasaan layar nyata (gulir larut malam di kamar tidur, kelelahan layar meja kerja, hingga pemulihan membaca tanpa gawai).
    * **Desain Rata Murni (Tanpa Bentuk Overlay / Sheet Drawer):** Tidak menggunakan lengkungan kartu melayang (*no rounded sheet*), tidak menggunakan bayangan tebal kartu melayang (*no floating box-shadow*), tidak menggunakan pegangan tirai (*no pull-tab*), dan tanpa lapisan film gelap buatan (*no artificial dark tint*).
    * **Efek Parallax Murni (*Pure Flat Parallax Scroll*):**
      * Latar belakang foto bergerak pada kecepatan 0.45x scroll (`translate3d(0, scrollY * 0.45px, 0)`), menciptakan ilusi kedalaman ruang 3 dimensi yang taktil.
      * Teks judul dan elemen aksi melayang halus (0.2x scroll) dan memudar perlahan seiring scroll.
      * Section berikutnya (Audit Ilmiah) naik secara alami dengan batas arsitektural rata yang bersih (`border-t hairline-border`), melintasi panggung hero dengan kedalaman optis murni tanpa terkesan seperti modal/overlay buatan.
    * **Navbar Adaptif Berpindah Mode:** Saat di puncak hero, navbar berlatar transparan kaca gelap dengan teks putih. Saat section bawah menggulir naik melewati 40px scroll, navbar bertransisi mulus menjadi bilah kaca linen frosted dengan kontras teks gelap yang kokoh.
* **Karakter Visual:** Sinematik, hangat, berbobot, ilmiah, dan berempati.

---

## 2. Palet Warna Warm Linen & Botanical Calm (Proporsi 60-30-10)

| Peran | Token | Hex (Mode Terang - Warm Linen) | Hex (Mode Gelap - Obsidian Deep) | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **60% Dominan** | `bg` | `#F6F4EF` (Warm Ceramic Linen) | `#0E1013` (Obsidian Deep) | Latar belakang kanvas utama |
| **60% Dominan** | `surface` | `#FFFFFF` | `#161920` (Surface Dark) | Permukaan kartu, panel, dialog |
| **60% Dominan** | `border` / `hairline` | `#E5E0D8` (Warm Stone Border) | `rgba(255, 255, 255, 0.08)` | Garis pemisah, batas kartu halus |
| **30% Struktural** | `ink` | `#191A19` (Deep Carbon Ink) | `#F4F4F5` (Zinc 100) | Teks utama, judul bagian bawah |
| **30% Struktural** | `ink-muted` | `#6B6861` (Warm Earth Slate) | `#A1A1AA` (Zinc 400) | Teks sekunder, deskripsi, label |
| **30% Struktural** | `ocean` | `#133E35` (Deep Botanical Pine) | `#38BDF8` (Sky 400) | Aksen heading arketipe |
| **30% Struktural** | `primary` | `#1D4A38` (Deep Forest Evergreen) | `#2DD4BF` (Teal 400) | Brand, tombol primer, elemen fokus |
| **30% Struktural** | `primary-strong` | `#15382B` (Dark Forest Pine) | `#14B8A6` (Teal 500) | Hover tombol, teks berukuran kecil |
| **30% Struktural** | `mist` | `#EDE9E0` (Organic Sand Mist) | `#112328` (Teal Dark) | Latar belakang badge halus, kontainer |
| **10% Aksen Aksi** | `accent` | `#C86749` (Warm Terracotta Clay) | `#F43F5E` (Rose 600) | Aksen sorotan, pemicu risiko tinggi |

### Indikator Tingkat Risiko (Ikon + Teks, Kontras Aman WCAG AA)
* **Risk Low:** `#1E5E41` (Deep Forest) + Ikon Centang + Teks "Rendah"
* **Risk Moderate:** `#B46E1B` (Warm Amber) + Ikon Info + Teks "Sedang"
* **Risk High:** `#C85A32` (Terracotta) + Ikon Peringatan + Teks "Tinggi"
* **Risk Severe:** `#B91C1C` (Deep Red) + Ikon Perhatian + Teks "Perlu Perhatian"

---

## 3. Tipografi & Hierarki Skala

* **Hero Display (Di Atas Foto Sinematik):**
  * `Plus Jakarta Sans` Bold/Extrabold dalam warna putih murni (`#FFFFFF`) dengan kerning rapat `-0.02em` untuk kata *"Menyelami"* dan *"Menemukan"*.
  * `Playfair Display` Italic Serif dalam warna aksen putih lembut / soft mint untuk frasa *"kebiasaan layar,"* dan *"kejernihan hidup."*.
* **Judul Bagian Bawah:** `Plus Jakarta Sans` (Ukuran terkendali `2.25rem` hingga `3rem`, warna `var(--ink)`).
* **Body & Data:** `Inter` (Line-height `1.6`, nyaman untuk pembacaan esai dan artikel refleksi).
* **Monospace:** `JetBrains Mono` / `ui-monospace` untuk jam, persentase, dan angka metrik.

---

## 4. Perilaku Hero Sinematik & Interaksi

1. **Full-Bleed Screen-Time Carousel with Scroll-Driven Parallax:**
   - Menggunakan transisi *crossfade* otomatis (interval 4.5 detik) dengan kontrol navigasi indikator slide dan tombol manual.
   - Mengusung **Parallax multi-plane**: Background bergerak 0.4x scroll dengan slow zoom, teks hero melayang 0.18x scroll, dan lembaran konten bawah naik 1.0x scroll.
   - Menghindari lapisan overlay gelap tebal; kejernihan foto dipertahankan dengan filter optis alami dan text shadow tajam.
   - Navbar beradaptasi dinamis: transparan di puncak hero, lalu frosted linen solid saat lembaran tirai menggulir menutupi hero.
2. **Auto-Clamping Slider:** Pada *What-If Simulator*, jika slider `daily_screen_time_hours` diturunkan melewati `social_media_hours`, otomatis geser `social_media_hours` ke bawah agar form tidak pernah mengirim payload tidak valid (`422`).
3. **Debounce:** Pemanggilan simulasi API di-debounce 250 ms untuk menjaga responsivitas tanpa membanjiri server.
4. **Zero Dark Pattern:** Tidak ada hitungan mundur yang menekan, tidak ada ancaman kehilangan streak (*no streak shaming*).
