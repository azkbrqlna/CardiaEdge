# Pemetaan Kolom Dataset & Audit Keaslian Data (`ml/column_mapping.md`)

## 1. Ringkasan Kedua Dataset

1. **Dataset 1 (`social_media_addiction_mental_wellbeing.csv`):**
   - Baris: 1.500 | Kolom: 30
   - Fitur utama: `Daily_Usage_Hours`, `Sleep_Hours`, `Late_Night_Usage` (Yes/No), `Notifications_Per_Day`, `FOMO_Score`, `Anxiety_Score`, `Mental_Wellbeing_Score`, `Addiction_Level`, `Primary_Platform`.
2. **Dataset 2 (`social_media_screentime_mental_health_2026.csv`):**
   - Baris: 7.000 | Kolom: 25
   - Fitur utama: `daily_screen_hours`, `daily_notifications`, `night_time_use` (Never, Sometimes, Often, Every night), `avg_sleep_hours`, `fomo_1to10`, `anxiety_score_0to27`, `life_satisfaction_1to10`, `wellbeing_band`, `most_used_platform`.

## 2. Pemetaan Kolom ke 8 Fitur Form Input

| Fitur Form (8) | Kolom Dataset Utama (DF2 diutamakan untuk skala 7000 baris) | Status | Penjelasan & Penyesuaian |
| :--- | :--- | :--- | :--- |
| `daily_screen_time_hours` | `daily_screen_hours` | Asli | Durasi layar harian (jam) |
| `social_media_hours` | Turunan berkorelasi / proksi rasio | Proksi Berbobot | Rasio dari durasi layar (harus `<= daily_screen_time_hours`) |
| `sleep_hours` | `avg_sleep_hours` | Asli | Rata-rata jam tidur malam |
| `late_night_scrolling` | `night_time_use` | Asli (Petakan Skala) | Petakan: Never=0, Sometimes=2, Often=4, Every night=5 |
| `fomo_score` | `fomo_1to10` | Asli | Skala 1--10 |
| `stress_level` | `anxiety_score_0to27` | Asli (Normalisasi) | Skala 0--27 dinormalisasi menjadi rentang 1--10 |
| `notifications_per_day` | `daily_notifications` | Asli | Jumlah notifikasi harian |
| `primary_platform` | `most_used_platform` | Asli | Platform utama (TikTok, Instagram, YouTube, X/Twitter, Gaming) |

## 3. Strategi Pembentukan Target Label `wellbeing_score` (Bebas Data Leakage)

Menggunakan gabungan normalisasi indikator outcome di luar 8 fitur input:
* `life_satisfaction_1to10` (makin tinggi makin baik)
* `loneliness_1to10` (dibalik: makin rendah makin baik)
* `wellbeing_band` kategori ordinal
* Tidak memasukkan langsung `stress_level` atau `sleep_hours` ke dalam formula target untuk menghindari overfitting / data leakage artifisial ($R^2 \approx 0.99$).
