from __future__ import annotations

from typing import Dict

from app.schemas import ImmediateAction, PlanDay, RecoveryPlanResponse

_FALLBACK_CATALOG: Dict[str, tuple[ImmediateAction, list[PlanDay]]] = {
    "Fight-or-Flight Overload": (
        ImmediateAction(
            title="Turunkan Ketegangan dalam 3 Menit",
            technique="Cyclic Sighing",
            duration_minutes=3,
            steps=[
                "Duduk tegak santai dan lepaskan ketegangan bahu.",
                "Tarik napas melalui hidung hingga paru terasa hampir penuh.",
                "Tarik napas kedua singkat lewat hidung untuk mengisi ruang udara tersisa.",
                "Hembuskan perlahan lewat mulut dua kali lebih lama dari tarikan.",
            ],
            rationale=(
                "Hembusan napas panjang merangsang saraf vagus untuk meredam dominasi "
                "saraf simpatetik dan menurunkan ketegangan otonom."
            ),
        ),
        [
            PlanDay(
                day=1,
                title="Jeda Napas 3 Menit Setelah Scan",
                description="Lakukan 6 siklus Cyclic Sighing di kursi kerja tanpa menatap notifikasi ponsel.",
                breathing_technique="Cyclic Sighing",
                estimated_minutes=5,
            ),
            PlanDay(
                day=2,
                title="Tunda Kafein 60 Menit Pagi",
                description="Mulai pagi dengan 1 gelas air putih dan beri jarak sebelum kopi atau teh pekat pertama.",
                breathing_technique="Coherent Breathing (5-5)",
                estimated_minutes=5,
            ),
            PlanDay(
                day=3,
                title="Jeda Mikro Setiap 60 Menit",
                description="Berdiri sejenak, putar bahu ke belakang, lalu ambil 4 siklus hembusan napas panjang.",
                breathing_technique="Cyclic Sighing",
                estimated_minutes=5,
            ),
            PlanDay(
                day=4,
                title="Jalan Santai Tanpa Layar",
                description="Berjalan santai 10 menit di area terbuka atau koridor untuk melepas ketegangan kognitif.",
                breathing_technique="Napas Diafragma Santai",
                estimated_minutes=10,
            ),
            PlanDay(
                day=5,
                title="Batas Kafein 8 Jam Sebelum Tidur",
                description="Hentikan minuman berkafein di sore hari agar fase pemulihan malam bekerja optimal.",
                breathing_technique="Box Breathing (4-4-4-4)",
                estimated_minutes=5,
            ),
            PlanDay(
                day=6,
                title="Ritual Turun Tempo Sebelum Tidur",
                description="Redupkan cahaya layar 30 menit sebelum tidur dan lakukan 4 siklus napas tenang.",
                breathing_technique="Pernapasan 4-7-8 Ringan",
                estimated_minutes=8,
            ),
            PlanDay(
                day=7,
                title="Evaluasi Scan Pagi & Refleksi",
                description="Lakukan scan PulseCam 20 detik dalam kondisi duduk tenang dan amati perubahan RMSSD.",
                breathing_technique="Coherent Breathing (5-5)",
                estimated_minutes=5,
            ),
        ],
    ),
    "Exhausted & Depleted": (
        ImmediateAction(
            title="Reset Energi Tanpa Kafein Tambahan",
            technique="Pernapasan 4-7-8 Ringan",
            duration_minutes=4,
            steps=[
                "Duduk bersandar nyaman dengan kedua telapak kaki menapak lantai.",
                "Tarik napas halus lewat hidung selama 4 hitungan.",
                "Tahan napas dengan lembut selama 4 hingga 7 hitungan sesuai kenyamanan.",
                "Hembuskan perlahan selama 8 hitungan sembari melemaskan rahang.",
            ],
            rationale=(
                "Memperlambat laju napas membantu menghemat energi simpatetik dan menyiapkan "
                "tubuh untuk fase pemulihan parasimpatetik."
            ),
        ),
        [
            PlanDay(
                day=1,
                title="Istirahat Mata & Napas Sore",
                description="Pejamkan mata 4 menit jauh dari layar untuk menurunkan kelelahan saraf visual.",
                breathing_technique="Pernapasan 4-7-8 Ringan",
                estimated_minutes=5,
            ),
            PlanDay(
                day=2,
                title="Jaga Jam Tidur Konsisten",
                description="Tetapkan waktu mulai beristirahat 30 menit lebih awal dari malam sebelumnya.",
                breathing_technique="Pernapasan 4-7-8 Ringan",
                estimated_minutes=10,
            ),
            PlanDay(
                day=3,
                title="Cahaya Matahari Pagi 10 Menit",
                description="Dapatkan paparan cahaya pagi alami setelah bangun untuk menstabilkan ritme sirkadian.",
                breathing_technique="Coherent Breathing (5-5)",
                estimated_minutes=10,
            ),
            PlanDay(
                day=4,
                title="Hidrasi & Ganti Kafein Siang",
                description="Ganti cangkir kopi kedua dengan air putih atau minuman hangat bebas kafein.",
                breathing_technique="Napas Diafragma Santai",
                estimated_minutes=5,
            ),
            PlanDay(
                day=5,
                title="Peregangan Punggung & Leher Ringan",
                description="Lakukan peregangan lembut 5 menit sebelum menyelesaikan tugas harian.",
                breathing_technique="Coherent Breathing (5-5)",
                estimated_minutes=5,
            ),
            PlanDay(
                day=6,
                title="Digital Sunset 45 Menit",
                description="Aktifkan mode hangat layar dan hindari tugas berat menjelang jam tidur.",
                breathing_technique="Pernapasan 4-7-8 Ringan",
                estimated_minutes=10,
            ),
            PlanDay(
                day=7,
                title="Cek Kesiapan Pemulihan Pagi",
                description="Ukur ulang denyut dan SDNN di pagi hari setelah tidur cukup untuk melihat pemulihan.",
                breathing_technique="Coherent Breathing (5-5)",
                estimated_minutes=5,
            ),
        ],
    ),
    "Stimulated & Tense": (
        ImmediateAction(
            title="Stabilkan Fokus & Ritme Jantung",
            technique="Box Breathing (4-4-4-4)",
            duration_minutes=4,
            steps=[
                "Tarik napas tenang melalui hidung selama 4 hitungan.",
                "Tahan napas dengan rileks selama 4 hitungan tanpa mengencangkan bahu.",
                "Hembuskan perlahan selama 4 hitungan.",
                "Beri jeda kosong 4 hitungan sebelum mengulang siklus berikutnya.",
            ],
            rationale=(
                "Ritme napas simetris membantu menyeimbangkan kembali aktivitas simpatetik akibat "
                "stimulasi kerja intens atau kafein."
            ),
        ),
        [
            PlanDay(
                day=1,
                title="Reset Fokus dengan Box Breathing",
                description="Lakukan 5 siklus Box Breathing sebelum memulai sesi belajar atau rapat penting.",
                breathing_technique="Box Breathing (4-4-4-4)",
                estimated_minutes=5,
            ),
            PlanDay(
                day=2,
                title="Seimbangkan Kafein dengan Air Putih",
                description="Setiap 1 cangkir minuman berkafein, imbangi dengan 1 gelas besar air putih.",
                breathing_technique="Coherent Breathing (5-5)",
                estimated_minutes=5,
            ),
            PlanDay(
                day=3,
                title="Atur Blok Fokus 50/10",
                description="Bekerja fokus 50 menit lalu ambil jeda sadar 10 menit tanpa berpindah ke media sosial.",
                breathing_technique="Box Breathing (4-4-4-4)",
                estimated_minutes=10,
            ),
            PlanDay(
                day=4,
                title="Turunkan Tempo Sore Hari",
                description="Lakukan jalan kaki ringan 10 menit untuk menyalurkan sisa ketegangan stimulasi.",
                breathing_technique="Cyclic Sighing",
                estimated_minutes=10,
            ),
            PlanDay(
                day=5,
                title="Audit Jam Kafein Terakhir",
                description="Catat jam kafein terakhir hari ini dan usahakan sebelum pukul 14.00.",
                breathing_technique="Napas Diafragma Santai",
                estimated_minutes=5,
            ),
            PlanDay(
                day=6,
                title="Relaksasi Rahang & Bahu Malam",
                description="Lepaskan ketegangan otot atas dengan hembusan napas panjang sebelum tidur.",
                breathing_technique="Pernapasan 4-7-8 Ringan",
                estimated_minutes=8,
            ),
            PlanDay(
                day=7,
                title="Tinjau Keseimbangan Otonom",
                description="Ulangi scan PulseCam saat istirahat untuk membandingkan penurunan rasio LF/HF.",
                breathing_technique="Coherent Breathing (5-5)",
                estimated_minutes=5,
            ),
        ],
    ),
    "Rest-and-Digest Balanced": (
        ImmediateAction(
            title="Jaga Keseimbangan Parasimpatetik",
            technique="Coherent Breathing (5-5)",
            duration_minutes=3,
            steps=[
                "Duduk dengan postur tegak namun rileks.",
                "Tarik napas halus selama 5 detik melalui hidung.",
                "Hembuskan perlahan selama 5 detik tanpa memaksa.",
            ],
            rationale=(
                "Frekuensi sekitar 6 napas per menit menjaga koherensi variabilitas detak "
                "jantung (HRV) dan tonus parasimpatetik tetap stabil."
            ),
        ),
        [
            PlanDay(
                day=1,
                title="Pertahankan Jeda Napas Sadar",
                description="Luangkan 3 menit di sela aktivitas siang untuk Coherent Breathing (5-5).",
                breathing_technique="Coherent Breathing (5-5)",
                estimated_minutes=5,
            ),
            PlanDay(
                day=2,
                title="Jaga Konsistensi Tidur Malam",
                description="Pertahankan durasi tidur 7–8 jam dengan jadwal bangun yang stabil.",
                breathing_technique="Coherent Breathing (5-5)",
                estimated_minutes=5,
            ),
            PlanDay(
                day=3,
                title="Aktivitas Fisik Ringan-Sedang",
                description="Lakukan jalan cepat atau bersepeda santai 20 menit untuk menjaga kebugaran vagal.",
                breathing_technique="Napas Diafragma Santai",
                estimated_minutes=20,
            ),
            PlanDay(
                day=4,
                title="Hidrasi & Nutrisi Teratur",
                description="Pastikan asupan air cukup sepanjang hari untuk mendukung stabilitas denyut nadi.",
                breathing_technique="Box Breathing (4-4-4-4)",
                estimated_minutes=5,
            ),
            PlanDay(
                day=5,
                title="Jeda Transisi Kerja ke Istirahat",
                description="Tutup sesi kerja dengan 4 siklus napas tenang sebagai penanda waktu istirahat.",
                breathing_technique="Cyclic Sighing",
                estimated_minutes=5,
            ),
            PlanDay(
                day=6,
                title="Malam Tenang Minim Stimulasi",
                description="Hindari paparan cahaya layar terang menjelang tidur agar kualitas tidur terjaga.",
                breathing_technique="Coherent Breathing (5-5)",
                estimated_minutes=10,
            ),
            PlanDay(
                day=7,
                title="Scan Mingguan Baseline Pagi",
                description="Lakukan scan PulseCam pagi untuk mencatat baseline RMSSD dan BPM Anda.",
                breathing_technique="Coherent Breathing (5-5)",
                estimated_minutes=5,
            ),
        ],
    ),
}


def get_fallback_plan(profile_name: str) -> RecoveryPlanResponse:
    """Kembalikan protokol pemulihan statis terstruktur sesuai profil otonom."""
    immediate_action, plan_days = _FALLBACK_CATALOG.get(
        profile_name,
        _FALLBACK_CATALOG["Stimulated & Tense"],
    )
    return RecoveryPlanResponse(
        source="fallback",
        immediate_action=immediate_action.model_copy(deep=True),
        plan=[day.model_copy(deep=True) for day in plan_days],
    )
