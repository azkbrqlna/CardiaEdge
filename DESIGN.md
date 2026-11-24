# DESIGN.md — Sistem Desain DetoxNet: "Warm Ivory & Clarity"

Dokumen ini adalah acuan positif identitas visual, estetika, dan interaksi untuk seluruh modul antarmuka DetoxNet.

---

## 1. Filosofi & Visi Estetika

* **Konsep:** *"Warm Ivory & Clarity"*
* **Prinsip Utama:** *"Produk Nyata yang Berempati"*
  * Antarmuka didesain sebagai produk digital yang hidup, tenang, dan siap pakai secara profesional, bukan prototipe perlombaan yang dipenuhi label teknis atau stempel kompetisi.
  * Menghilangkan ornamen artifisial, label metadata berlebihan, dan ukuran font raksasa yang mengintimidasi.
  * Mengutamakan ketenangan visual (*digital serenity*), kehangatan gading (*warm ivory / `#FDFCE8`*), dan kejelasan informasi.
* **Karakter Visual:** Hangat (*warm ivory*), jernih, berbobot, ilmiah, dan berempati. Menghindari warna hitam pekat neon atau putih klinis rumah sakit yang dingin.

---

## 2. Palet Warna Warm Ivory & Proporsi 60-30-10

| Peran | Token | Hex (Mode Terang - Warm Ivory) | Hex (Mode Gelap - Obsidian Deep) | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **60% Dominan** | `bg` | `#FDFCE8` (Warm Ivory) | `#0C0E12` (Obsidian Deep) | Latar belakang kanvas utama |
| **60% Dominan** | `surface` | `#FFFFFF` | `#161920` (Surface Dark) | Permukaan kartu, panel, dialog |
| **60% Dominan** | `border` / `hairline` | `#EBEAD0` (Soft Ivory Stone) | `rgba(255, 255, 255, 0.08)` | Garis pemisah, batas kartu halus |
| **30% Struktural** | `ink` | `#1A1A16` (Deep Warm Charcoal) | `#F4F4F5` (Zinc 100) | Teks utama, judul tegas |
| **30% Struktural** | `ink-muted` | `#707062` (Stone 500) | `#A1A1AA` (Zinc 400) | Teks sekunder, deskripsi, label |
| **30% Struktural** | `ocean` | `#0F3A47` (Deep Ocean Navy) | `#38BDF8` (Sky 400) | Aksen heading arketipe |
| **30% Struktural** | `primary` | `#0F766E` (Serene Teal) | `#14B8A6` (Teal 500) | Brand, tombol primer, gauge |
| **30% Struktural** | `mist` | `#F6F5DC` (Ivory Mist) | `#112328` (Teal Dark) | Latar belakang badge halus, kontainer |
| **10% Aksen Aksi** | `accent` | `#E06D53` (Warm Terracotta) | `#F43F5E` (Rose 600) | Aksen sorotan, pemicu risiko tinggi |

### Indikator Tingkat Risiko (Ikon + Teks, Kontras Aman WCAG AA)
* **Risk Low:** `#059669` (Emerald 600) + Ikon Centang + Teks "Rendah"
* **Risk Moderate:** `#D97706` (Amber 600) + Ikon Info + Teks "Sedang"
* **Risk High:** `#EA580C` (Orange 600) + Ikon Peringatan + Teks "Tinggi"
* **Risk Severe:** `#DC2626` (Red 600) + Ikon Perhatian + Teks "Perlu Perhatian"

---

## 3. Tipografi & Hierarki Skala

* **Display & Judul Utama:** `Plus Jakarta Sans` (Bold/Extrabold dengan kerning proporsional `-0.02em`, ukuran judul terkendali `2.5rem` hingga `3.25rem`, tidak berlebihan).
* **Aksen Sastra & Frasa Refleksi:** `Playfair Display` (Italic Serif) untuk frasa kunci seperti *"kebiasaan layar,"* dan *"kejernihan hidup."* memberikan sentuhan humanis dan reflektif.
* **Body & Data:** `Inter` (Line-height `1.6`, nyaman untuk pembacaan esai dan artikel refleksi).
* **Monospace:** `JetBrains Mono` / `ui-monospace` untuk jam, persentase, dan angka metrik.

---

## 4. Perilaku Interaktif & Taktil

1. **Auto-Clamping Slider:** Pada *What-If Simulator*, jika slider `daily_screen_time_hours` diturunkan melewati `social_media_hours`, otomatis geser `social_media_hours` ke bawah agar form tidak pernah mengirim payload tidak valid (`422`).
2. **Debounce:** Pemanggilan simulasi API di-debounce 250 ms untuk menjaga responsivitas tanpa membanjiri server.
3. **Micro-interactions:** 
   - Tombol memiliki efek *press down* halus (`active:scale-[0.98]`).
   - Kartu interaktif menggunakan hover elevation subtil (`hover:border-teal-600/40`).
   - Skeleton loading bertahap dengan gradien shimmer tenang.
4. **Zero Dark Pattern:** Tidak ada hitungan mundur yang menekan, tidak ada ancaman kehilangan streak (*no streak shaming*).
