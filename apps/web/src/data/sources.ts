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
    description: 'Rata-rata durasi harian penggunaan internet masyarakat Indonesia, dengan kelompok usia muda menghabiskan waktu layar tertinggi.',
    source_name: 'APJII & DataReportal Indonesia',
    source_year: 2024,
    url: 'https://datareportal.com/reports/digital-2024-indonesia',
  },
  {
    id: 'who-2023',
    metric: '1 dari 7 Remaja',
    description: 'Mengalami gangguan kesejahteraan psikologis secara global, di mana durasi tidur yang terganggu oleh gawai menjadi salah satu faktor pemicu.',
    source_name: 'World Health Organization (WHO)',
    source_year: 2023,
    url: 'https://www.who.int/news-room/fact-sheets/detail/adolescent-mental-health',
  },
  {
    id: 'sleep-health-2023',
    metric: '48% Gangguan Tidur',
    description: 'Peningkatan risiko tidur tidak nyenyak dan sering terbangun saat memainkan ponsel di tempat tidur sebelum terlelap.',
    source_name: 'National Sleep Foundation',
    source_year: 2023,
    url: 'https://www.sleepfoundation.org/how-sleep-works/technology-in-the-bedroom',
  },
];
