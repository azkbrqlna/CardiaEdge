# DESIGN.md — Sistem Desain DetoxNet: "Deep Calm & Clarity"

Dokumen ini adalah acuan positif identitas visual, estetika, dan interaksi untuk seluruh modul antarmuka DetoxNet pada Techcomfest 2027.

---

## 1. Filosofi & Visi Estetika

* **Konsep:** *"Deep Calm & Clarity"*
* **Metafora Utama:** *"Menyelam ke dalam kebiasaan digitalmu"* (Menyelaras dengan tema *Champions of the Deep*).
  * Persona Digital = "Karakter/penghuni kedalaman" yang ditemukan saat mengenali diri.
  * Detox Plan = "Perjalanan perlahan naik kembali ke permukaan".
  * Daily Streak = "Napas panjang & konsistensi ritme hidup".
* **Karakter Visual:** Tenang, lega, berbobot, ilmiah, dan berempati. Hindari kesan *gaming* neon yang riuh atau kesan *clinical hospital* yang dingin menakutkan.

---

## 2. Palet Warna & Aturan Proporsi 60-30-10

| Peran | Token | Hex (Mode Terang) | Hex (Mode Gelap) | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **60% Dominan** | `bg` | `#F8FAFC` (Slate 50) | `#0F172A` (Slate 900) | Latar belakang kanvas utama |
| **60% Dominan** | `surface` | `#FFFFFF` | `#1E293B` (Slate 800) | Permukaan kartu, panel, dialog |
| **60% Dominan** | `border` | `#E2E8F0` (Slate 200) | `#334155` (Slate 700) | Garis pemisah, batas kartu halus |
| **30% Struktural** | `ocean` | `#0B3B4C` | `#38BDF8` (Sky 400) | Heading utama, navbar brand, teks tegas |
| **30% Struktural** | `primary` | `#0D9488` (Teal 600) | `#14B8A6` (Teal 500) | Aksen brand, tombol sekunder, gauge utama |
| **30% Struktural** | `primary-strong` | `#0F766E` (Teal 700) | `#2DD4BF` (Teal 400) | Teks teal berukuran kecil (kontras aman WCAG AA) |
| **30% Struktural** | `mist` | `#ECFEFF` (Cyan 50) | `#134E4A` (Teal 900) | Latar belakang badge halus, bar progres |
| **10% Aksen Aksi** | `accent` | `#FB7185` (Rose 500) | `#F43F5E` (Rose 600) | Tombol CTA utama, angka metrik terpenting |

### Indikator Tingkat Risiko (Wajib Ikon + Teks, bukan warna saja)
* **Risk Low:** `#10B981` (Emerald 500) + Ikon Centang + Teks "Rendah"
* **Risk Moderate:** `#EAB308` (Yellow 500) + Ikon Info + Teks "Sedang"
* **Risk High:** `#F97316` (Orange 500) + Ikon Peringatan + Teks "Tinggi"
* **Risk Severe:** `#DC2626` (Red 600) + Ikon Perhatian + Teks "Perlu Perhatian"

---

## 3. Tipografi & Hierarki Skala

* **Display & Heading:** `Plus Jakarta Sans` (Sans-serif modern, geometric dengan karakter hangat, kerning rapat `-0.02em` pada judul besar).
* **Body & Data:** `Inter` (Sans-serif dengan x-height optimal, keterbacaan tinggi pada teks panjang dan data tabel, line-height `1.6`).
* **Monospace:** `JetBrains Mono` / `ui-monospace` untuk angka statistik, jam, dan waktu timer.

---

## 4. Perilaku Interaktif & Taktil

1. **Auto-Clamping Slider:** Pada *What-If Simulator*, jika slider `daily_screen_time_hours` diturunkan melewati `social_media_hours`, otomatis geser `social_media_hours` ke bawah agar form tidak pernah mengirim payload tidak valid (`422`).
2. **Debounce:** Pemanggilan simulasi API di-debounce 250 ms untuk menjaga responsivitas tanpa membanjiri server.
3. **Micro-interactions:** 
   - Tombol memiliki efek *press down* halus (`active:scale-[0.98]`).
   - Kartu interaktif menggunakan hover elevation subtil (`hover:border-teal-300 dark:hover:border-teal-700`).
   - Skeleton loading bertahap dengan gradien shimmer tenang.
4. **Zero Dark Pattern:** Tidak ada hitungan mundur yang menekan, tidak ada ancaman kehilangan streak (*no streak shaming*).
