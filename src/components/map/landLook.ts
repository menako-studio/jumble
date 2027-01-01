// Rupa tiap lahan di peta. Langitnya menandai waktu: sekarang, lampau, nanti.

export interface LandLook {
  sky: string;
  place: 'halaman' | 'warung' | 'sekolah' | 'rumah' | 'sepeda' | 'ayunan' | 'desa';
}

/** Tanah lahan yang sudah terbuka. Sama dengan token `tanah`. */
export const OPEN_GROUND = '#EBC48E';

const TIME: Record<string, { sky: string; pale: string }> = {
  present: { sky: '#A8DCEB', pale: '#CDEBF3' },
  past: { sky: '#F2A65A', pale: '#F8CB9B' },
  future: { sky: '#B7B2E3', pale: '#D3CFEF' },
};

const PLACE: Record<string, LandLook['place']> = {
  'present-1': 'halaman',
  'present-2': 'warung',
  'present-3': 'sekolah',
  'past-1': 'rumah',
  'past-2': 'sepeda',
  'past-3': 'ayunan',
};

export const timeOf = (tense: string) => TIME[tense] ?? TIME.present;

export const lookOf = (tense: string, unitId?: string): LandLook => ({
  sky: timeOf(tense).sky,
  place: (unitId && PLACE[unitId]) || 'desa',
});
