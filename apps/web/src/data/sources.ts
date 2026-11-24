export interface SourceStat {
  id: string;
  metric: string;
  description: string;
  source_name: string;
  source_year: number;
  url: string;
}

export const WELLBEING_SOURCES: SourceStat[] = [
  {
    id: 'apjii-2024',
    metric: '7,7 Jam/Hari',
    description: 'Rata-rata durasi harian generasi muda Indonesia berselancar di internet.',
    source_name: 'Asosiasi Penyelenggara Jasa Internet Indonesia (APJII)',
    source_year: 2024,
    url: 'https://apjii.or.id/survei',
  },
  {
    id: 'who-2023',
    metric: '1 dari 7 Remaja',
    description: 'Mengalami gangguan kesejahteraan psikologis terkait pola tidur dan kebiasaan digital yang tidak teratur.',
    source_name: 'World Health Organization (WHO)',
    source_year: 2023,
    url: 'https://www.who.int/news-room/fact-sheets/detail/adolescent-mental-health',
  },
  {
    id: 'sleep-health-2022',
    metric: '48% Penurunan Kualitas Tidur',
    description: 'Terjadi saat seseorang melakukan scrolling media sosial di tempat tidur kurang dari 30 menit sebelum tidur.',
    source_name: 'National Sleep Foundation & Sleep Health Journal',
    source_year: 2022,
    url: 'https://www.sleephealthjournal.org',
  },
];
