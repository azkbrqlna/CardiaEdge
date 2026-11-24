# DESIGN.md — Sistem Desain DetoxNet: "Hydrangea Calm & Warm Cream"

Dokumen ini adalah acuan positif identitas visual, estetika, palet warna, dan aturan copywriting untuk seluruh antarmuka DetoxNet.

---

## 1. Filosofi & Visi Estetika

* **Konsep:** *"Hydrangea Calm & Warm Cream Canvas"*
* **Inspirasi:** Bunga Hydrangea biru lembut dalam vas keramik aqua berpadu dengan kanvas cream linen hangat.
* **Karakter Visual:** Tenang, jernih, berempati, manusiawi, dan bebas dari kesan artifisial / AI slop.
* **Prinsip Utama:** Menghadirkan ketenangan visual saat mata pengguna sedang lelah menatap layar.

---

## 2. Palet Warna Hydrangea & Cream (Proporsi 60-30-10)

| Peran | Token | Hex (Mode Terang - Warm Cream) | Hex (Mode Gelap - Hydrangea Twilight) | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **60% Dominan** | `bg` | `#F5F2EB` (Warm Cream Linen) | `#111722` (Slate Navy Dark) | Latar belakang kanvas utama |
| **60% Dominan** | `surface` | `#FFFFFF` (Pure Ceramic White) | `#18212E` (Deep Slate Card) | Permukaan kartu, panel, dialog |
| **60% Dominan** | `border` / `hairline` | `#E2DBD0` (Soft Stone Hairline) | `rgba(154, 188, 226, 0.12)` | Garis batas kartu & pemisah halus |
| **30% Struktural** | `ink` | `#1C2B3C` (Deep Slate Navy) | `#F7F5EE` (Cream Light) | Teks utama judul dan paragraf penting |
| **30% Struktural** | `ink-muted` | `#53677E` (Slate Blue Muted) | `#A0B4C8` (Silver Slate) | Teks sekunder, deskripsi, label |
| **30% Struktural** | `primary` | `#476485` (Hydrangea Slate Blue) | `#94BCE4` (Soft Sky Blue) | Brand, tombol aksi utama, fokus |
| **30% Struktural** | `primary-strong` | `#344B66` (Deep Hydrangea Navy) | `#7AA2CB` (Sky Focus) | Hover tombol utama |
| **30% Struktural** | `secondary` | `#6A9E96` (Vintage Aqua Sage) | `#82B3AA` (Aqua Sage Dark) | Aksen ketenangan dan pilar pemulihan |
| **30% Struktural** | `mist` | `#DFE8E4` (Whisper Celadon Mist) | `#1E2B3A` (Slate Navy Sub-container) | Latar belakang badge halus |
| **10% Aksen Aksi** | `accent` | `#82A9D1` (Soft Hydrangea Sky) | `#B2D1F2` (Sky Highlight) | Sorotan fokus, tombol sekunder |

### Indikator Tingkat Risiko (Ikon + Teks, Kontras WCAG AA)
* **Risk Low:** `#2D7A5C` (Forest Green) + Ikon Centang + Teks "Rendah / Seimbang"
* **Risk Moderate:** `#B8731E` (Warm Amber) + Ikon Info + Teks "Sedang"
* **Risk High:** `#C4572D` (Terracotta) + Ikon Peringatan + Teks "Tinggi"
* **Risk Severe:** `#B82C2C` (Deep Red) + Ikon Perhatian + Teks "Perlu Perhatian"

---

## 3. Tipografi & Hierarki Skala

* **Heading:** `Plus Jakarta Sans` dengan tracking terkendali (`-0.025em`) untuk ketegasan yang ramah.
* **Aksen Editorial:** `Playfair Display` Italic untuk frasa kunci reflektif seperti *"tidur lelapmu"*, *"tanpa rasa cemas"*.
* **Body Text:** `Inter` dengan line-height `1.6` yang nyaman dibaca tanpa melelahkan mata.
* **Monospace Data:** Font mono untuk angka statistik, jam, dan persentase metrik.

---

## 4. Kepatuhan Filter Anti-Slop (Miqdad Badjuber Framework)

1. **R-02 (Larangan Em-Dash):** Tidak menggunakan karakter em-dash (`—`) dalam teks antarmuka. Gunakan koma, titik, titik dua, atau kurung.
2. **R-17 (Nol Halusinasi Angka):** Seluruh statistik bersumber valid dari APJII 2024, WHO 2023, dan Sleep Health 2022.
3. **R-24 (Navigasi Sebenarnya):** Seluruh tautan navbar mengarah ke bagian halaman yang benar-benar ada.
4. **R-25 (Kontras Warna):** Memenuhi standar WCAG AA dengan rasio kontras teks $\ge 4.5:1$.
5. **R-26 (Elemen Berfungsi Nyata):** Setiap tombol memiliki interaksi nyata, bukan dekorasi pasif.
6. **R-34 (Dual Theme Berfungsi):** Mode terang (Cream) dan mode gelap (Hydrangea Twilight) teruji bekerja dengan kontras sempurna.
