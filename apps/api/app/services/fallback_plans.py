from typing import Dict, List
from app.schemas import DetoxMission, PrimaryPlatform


FALLBACK_PLANS: Dict[str, List[dict]] = {
    "Late-Night Doomscroller": [
        {
            "day": 1,
            "title": "Jam Malam Layar 30 Menit",
            "description": "Jauhkan ponsel dari jangkauan tempat tidur 30 menit sebelum tidur.",
            "offline_alternative": "Membaca buku fisik atau menulis jurnal rasa syukur.",
            "estimated_minutes": 30,
        },
        {
            "day": 2,
            "title": "Aktifkan Mode Waktu Tidur",
            "description": "Nyalakan fitur Bedtime Mode (layar hitam putih/grayscale) pukul 22.00.",
            "offline_alternative": "Latihan pernapasan 4-7-8 untuk menenangkan sistem saraf.",
            "estimated_minutes": 10,
        },
        {
            "day": 3,
            "title": "Zona Bebas Layar di Kasur",
            "description": "Jadikan kasur tempat khusus istirahat tanpa layar ponsel atau laptop.",
            "offline_alternative": "Mendengarkan rekaman suara hujan atau instrumen lembut.",
            "estimated_minutes": 20,
        },
        {
            "day": 4,
            "title": "Substitusi Hiburan Malam",
            "description": "Ganti kebiasaan video pendek larut malam dengan peregangan ringan.",
            "offline_alternative": "Peregangan otot leher dan pundak sebelum tidur.",
            "estimated_minutes": 15,
        },
        {
            "day": 5,
            "title": "Alarm Fisik / Luar Jangkauan",
            "description": "Letakkan pengisi daya ponsel di meja kerja, bukan di dekat kasur.",
            "offline_alternative": "Mempersiapkan pakaian dan buku untuk aktivitas esok hari.",
            "estimated_minutes": 10,
        },
        {
            "day": 6,
            "title": "Malam Tenang Tanpa Gawai",
            "description": "Tutup seluruh gawai 1 jam sebelum tidur dan nikmati keheningan kamar.",
            "offline_alternative": "Menyeduh teh herbal hangat dan mengobrol dengan keluarga.",
            "estimated_minutes": 45,
        },
        {
            "day": 7,
            "title": "Refleksi Kualitas Istirahat",
            "description": "Bandingkan kesegaran bangun tidur minggu ini dengan minggu lalu.",
            "offline_alternative": "Jalan kaki pagi 15 menit menikmati sinar matahari.",
            "estimated_minutes": 20,
        },
    ],
    "Notification Chaser": [
        {
            "day": 1,
            "title": "Audit Suara & Getar Notifikasi",
            "description": "Matikan notifikasi suara dan getar untuk aplikasi belanja dan media sosial.",
            "offline_alternative": "Menata meja kerja atau ruang belajar.",
            "estimated_minutes": 15,
        },
        {
            "day": 2,
            "title": "Mode Jangan Ganggu Saat Fokus",
            "description": "Aktifkan Do Not Disturb (DND) selama 60 menit sesi belajar/bekerja.",
            "offline_alternative": "Membaca 5 halaman modul atau buku materi kuliah.",
            "estimated_minutes": 60,
        },
        {
            "day": 3,
            "title": "Jadwal Cek Pesan Berkala",
            "description": "Cek pesan hanya di 3 waktu: pukul 10.00, 14.00, dan 19.00.",
            "offline_alternative": "Istirahat jalan santai sejenak untuk meluruskan kaki.",
            "estimated_minutes": 15,
        },
        {
            "day": 4,
            "title": "Bersihkan Layar Utama Ponsel",
            "description": "Pindahkan aplikasi media sosial ke folder tersembunyi di halaman belakang.",
            "offline_alternative": "Menggambar sketsa atau mencatat to-do list fisik.",
            "estimated_minutes": 10,
        },
        {
            "day": 5,
            "title": "Makan Tanpa Notifikasi",
            "description": "Nikmati makan siang tanpa meletakkan ponsel di atas meja makan.",
            "offline_alternative": "Menikmati tekstur dan rasa makanan dengan penuh kesadaran (mindful eating).",
            "estimated_minutes": 25,
        },
        {
            "day": 6,
            "title": "Heningkan Grup Obrolan Non-Penting",
            "description": "Bisukan grup obrolan yang hanya memicu notifikasi berlebih tanpa urgensi.",
            "offline_alternative": "Menyiram tanaman atau merapikan rak buku.",
            "estimated_minutes": 15,
        },
        {
            "day": 7,
            "title": "Piknik Pikiran Bebas Notifikasi",
            "description": "Luangkan 2 jam penuh di akhir pekan dengan ponsel di mode hening total.",
            "offline_alternative": "Bersepeda santai atau berolahraga di taman terdekat.",
            "estimated_minutes": 60,
        },
    ],
    "Digital Overwhelmed": [
        {
            "day": 1,
            "title": "Jeda 10 Menit di Siang Hari",
            "description": "Tutup seluruh tab browser dan pejamkan mata sejenak di tengah aktivitas.",
            "offline_alternative": "Latihan peregangan mata 20-20-20.",
            "estimated_minutes": 10,
        },
        {
            "day": 2,
            "title": "Batas Batas Waktu 1 Aplikasi",
            "description": "Pasang batas waktu (App Timer) maksimal 45 menit pada aplikasi paling menyita waktu.",
            "offline_alternative": "Menuliskan perasaan atau kecemasan di kertas fisik.",
            "estimated_minutes": 15,
        },
        {
            "day": 3,
            "title": "Sore Bebas Layar",
            "description": "Lepaskan diri dari gawai selama 30 menit setelah jam kerja/kuliah selesai.",
            "offline_alternative": "Mandi air hangat dan menyeduh minuman hangat.",
            "estimated_minutes": 30,
        },
        {
            "day": 4,
            "title": "Unfollow Akun Pemicu Stres",
            "description": "Bersihkan linimasa dari 5 akun yang memicu perbandingan sosial negatif.",
            "offline_alternative": "Telepon teman dekat untuk bertukar kabar secara langsung.",
            "estimated_minutes": 15,
        },
        {
            "day": 5,
            "title": "Pilah Tab & Unduh Beban Digital",
            "description": "Tutup tumpukan tab browser yang tidak dipakai dan bookmark yang penting saja.",
            "offline_alternative": "Mendengarkan album musik favorit tanpa melihat layar.",
            "estimated_minutes": 20,
        },
        {
            "day": 6,
            "title": "Detoks Parsial Akhir Pekan",
            "description": "Jadwalkan pagi hari tanpa layar hingga pukul 11.00 siang.",
            "offline_alternative": "Memasak menu sederhana atau sarapan bersama teman.",
            "estimated_minutes": 90,
        },
        {
            "day": 7,
            "title": "Evaluasi & Komitmen Batas Digital",
            "description": "Tentukan batas waktu layar harian yang realistis untuk minggu depan.",
            "offline_alternative": "Menulis rencana mingguan di buku catatan fisik.",
            "estimated_minutes": 20,
        },
    ],
    "Mindful Navigator": [
        {
            "day": 1,
            "title": "Pertahankan Batas Seimbang",
            "description": "Catat jam penggunaan harian dan pastikan tetap dalam ritme sehat.",
            "offline_alternative": "Membaca artikel ilmu pengetahuan atau buku non-fiksi.",
            "estimated_minutes": 20,
        },
        {
            "day": 2,
            "title": "Kurasi Konten Bermakna",
            "description": "Ikuti akun-akun edukatif atau komunitas hobi yang memperkaya wawasan.",
            "offline_alternative": "Mencatat ide proyek kreatif baru.",
            "estimated_minutes": 15,
        },
        {
            "day": 3,
            "title": "Aktivitas Fisik Pengganti Layar",
            "description": "Gunakan waktu luang layar untuk olahraga atau peregangan tubuh.",
            "offline_alternative": "Jogging sore atau latihan kalistenik ringan.",
            "estimated_minutes": 30,
        },
        {
            "day": 4,
            "title": "Fokus Mendalam (Deep Work)",
            "description": "Jalankan 2 sesi pomodoro 25 menit tanpa distraksi ponsel.",
            "offline_alternative": "Menyelesaikan tugas kuliah atau proyek dengan fokus penuh.",
            "estimated_minutes": 50,
        },
        {
            "day": 5,
            "title": "Koneksi Sosial Nyata",
            "description": "Ganti interaksi komentar di media sosial dengan obrolan langsung.",
            "offline_alternative": "Bertemu kawan lama untuk berbincang santai.",
            "estimated_minutes": 45,
        },
        {
            "day": 6,
            "title": "Eksplorasi Hobi Luring",
            "description": "Habiskan 1 jam untuk aktivitas tangan non-digital.",
            "offline_alternative": "Menulis jurnal, melukis, atau merawat tanaman.",
            "estimated_minutes": 60,
        },
        {
            "day": 7,
            "title": "Rayakan Keseimbangan Digital",
            "description": "Tinjau pencapaian ritme hidup yang seimbang dan nikmati akhir pekan.",
            "offline_alternative": "Jalan-jalan santai di alam terbuka atau taman kota.",
            "estimated_minutes": 30,
        },
    ],
}


def get_fallback_plan(persona_name: str, primary_platform: PrimaryPlatform) -> List[DetoxMission]:
    base_plan = FALLBACK_PLANS.get(persona_name, FALLBACK_PLANS["Mindful Navigator"])
    missions = []
    for item in base_plan:
        missions.append(
            DetoxMission(
                day=item["day"],
                title=item["title"],
                description=f"{item['description']} (Terutama saat mengakses {primary_platform.value})",
                offline_alternative=item["offline_alternative"],
                estimated_minutes=item["estimated_minutes"],
            )
        )
    return missions
