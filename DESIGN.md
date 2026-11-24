# DESIGN.md — Sistem Desain DetoxNet: "Warm Linen & Botanical Calm"

Dokumen ini adalah acuan positif identitas visual, estetika, dan interaksi untuk seluruh modul antarmuka DetoxNet.

---

## 1. Filosofi & Visi Estetika

* **Konsep:** *"Warm Linen & Botanical Calm"*
* **Prinsip Utama:** *"Produk Nyata yang Berempati & Alami"*
  * Antarmuka didesain sebagai produk digital yang tenang, matang, dan siap pakai secara profesional, bukan prototipe perlombaan yang dipenuhi label teknis atau stempel kompetisi.
  * Mengeliminasi kontras warna sintetis yang janggal. Mengganti perpaduan kuning/sian dengan harmoni **Warm Ceramic Linen (`#F6F4EF`)** dan aksen **Deep Botanical Pine (`#1D4A38`)** yang menenangkan sistem saraf mata.
  * Bagian visual hero menggunakan kanvas narasi visual dinamis (*Cinematic Screen-Time Slideshow*) yang menampilkan realitas gulir malam hari, kelelahan layar, dan ketenangan jeda digital.
* **Karakter Visual:** Alami, hangat, berbobot, ilmiah, dan berempati.

---

## 2. Palet Warna Warm Linen & Botanical Calm (Proporsi 60-30-10)

| Peran | Token | Hex (Mode Terang - Warm Linen) | Hex (Mode Gelap - Obsidian Deep) | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **60% Dominan** | `bg` | `#F6F4EF` (Warm Ceramic Linen) | `#0E1013` (Obsidian Deep) | Latar belakang kanvas utama |
| **60% Dominan** | `surface` | `#FFFFFF` | `#161920` (Surface Dark) | Permukaan kartu, panel, dialog |
| **60% Dominan** | `border` / `hairline` | `#E5E0D8` (Warm Stone Border) | `rgba(255, 255, 255, 0.08)` | Garis pemisah, batas kartu halus |
| **30% Struktural** | `ink` | `#191A19` (Deep Carbon Ink) | `#F4F4F5` (Zinc 100) | Teks utama, judul tegas |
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

* **Display & Judul Utama:** `Plus Jakarta Sans` (Bold/Extrabold dengan kerning proporsional `-0.02em`, ukuran judul terkendali `2.5rem` hingga `3.25rem`, tidak berlebihan).
* **Aksen Sastra & Frasa Refleksi:** `Playfair Display` (Italic Serif) untuk frasa kunci seperti *"kebiasaan layar,"* dan *"kejernihan hidup."* memberikan sentuhan humanis dan reflektif.
* **Body & Data:** `Inter` (Line-height `1.6`, nyaman untuk pembacaan esai dan artikel refleksi).
* **Monospace:** `JetBrains Mono` / `ui-monospace` untuk jam, persentase, dan angka metrik.

---

## 4. Perilaku Interaktif & Hero Visual

1. **Cinematic Screen-Time Gallery (Hero Visual):** Menggantikan kartu statis dengan transisi visual otomatis (crossfade 4.5 detik) yang memperlihatkan spektrum kebiasaan digital: dari gulir layar larut malam, kelelahan layar di meja kerja, hingga momen pemulihan membaca tanpa gawai.
2. **Auto-Clamping Slider:** Pada *What-If Simulator*, jika slider `daily_screen_time_hours` diturunkan melewati `social_media_hours`, otomatis geser `social_media_hours` ke bawah agar form tidak pernah mengirim payload tidak valid (`422`).
3. **Debounce:** Pemanggilan simulasi API di-debounce 250 ms untuk menjaga responsivitas tanpa membanjiri server.
4. **Zero Dark Pattern:** Tidak ada hitungan mundur yang menekan, tidak ada ancaman kehilangan streak (*no streak shaming*).
