export interface EvidenceSource {
  id: string;
  title: string;
  organization: string;
  year: number;
  summary: string;
  url: string;
}

export const CARDIA_SOURCES: EvidenceSource[] = [
  {
    id: 'who-cvd-2022',
    title: 'Cardiovascular diseases (CVDs) — Fact Sheet',
    organization: 'World Health Organization (WHO)',
    year: 2022,
    summary:
      'Diperkirakan 19,8 juta orang meninggal akibat penyakit kardiovaskular pada 2022 (~32% dari seluruh kematian global), menegaskan pentingnya kesadaran kesehatan jantung sejak dini.',
    url: 'https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)',
  },
  {
    id: 'who-workplace-stress',
    title: 'Mental health at work — Fact Sheet',
    organization: 'World Health Organization (WHO)',
    year: 2024,
    summary:
      'Sekitar 12 miliar hari kerja hilang setiap tahun akibat depresi dan kecemasan dengan dampak ekonomi sekitar US$ 1 triliun per tahun, mendorong perlunya deteksi beban stres lebih awal.',
    url: 'https://www.who.int/news-room/fact-sheets/detail/mental-health-at-work',
  },
  {
    id: 'shaffer-ginsberg-2017',
    title: 'An Overview of Heart Rate Variability Metrics and Norms',
    organization: 'Frontiers in Public Health (Shaffer & Ginsberg)',
    year: 2017,
    summary:
      'RMSSD merupakan metrik ranah waktu utama untuk menilai aktivitas vagal (saraf parasimpatetik), sekaligus mengulas konteks pengukuran ultra-short-term (10 detik–1 menit).',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5624990/',
  },
  {
    id: 'wang-pos-2017',
    title: 'Algorithmic Principles of Remote-PPG (POS)',
    organization: 'IEEE Transactions on Biomedical Engineering (Wang et al.)',
    year: 2017,
    summary:
      'Memperkenalkan metode Plane-Orthogonal-to-Skin (POS) yang memproyeksikan kanal RGB kulit secara ortogonal untuk mengekstrak sinyal denyut nadi tanpa kontak meski ada gerak ringan.',
    url: 'https://doi.org/10.1109/TBME.2016.2609282',
  },
];
