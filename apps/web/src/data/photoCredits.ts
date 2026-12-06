export interface PhotoCredit {
  id: string;
  photographer: string;
  source: string;
  url: string;
}

export const PHOTO_CREDITS: PhotoCredit[] = [
  {
    id: 'rppg-optics',
    photographer: 'Tim CardiaEdge',
    source: 'Ilustrasi Optik rPPG',
    url: '',
  },
  {
    id: 'calm-privacy',
    photographer: 'Tim CardiaEdge',
    source: 'Visual Privasi Lokal',
    url: '',
  },
  {
    id: 'autonomic-recovery',
    photographer: 'Tim CardiaEdge',
    source: 'Visual Pemulihan Otonom',
    url: '',
  },
];
