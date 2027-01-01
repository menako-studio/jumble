// Tombol dan keping kertas potong. Ukurannya paling kecil 56 px.

const base = 'kertas inline-flex min-h-14 items-center justify-center gap-2 px-5 py-2 text-center text-xl font-bold';

export const primary = `${base} guntingan-1 text-kapur [--kertas:theme(colors.nila)]`;
/** Ajakan di samping tombol utama, di atas kapur. */
export const soft = `${base} guntingan-2 text-nila [--kertas:theme(colors.siang)]`;
/** Aksi tambahan: tanpa kertas, supaya tidak tertukar dengan keping kata. Warnanya ikut latar. */
export const quiet = '-ml-2 inline-flex min-h-14 items-center gap-2 px-2 text-xl font-bold';
/** Di atas tanah atau langit, dan tombol utama di atas nila atau daun. */
export const plain = `${base} guntingan-3 text-nila [--kertas:theme(colors.kapur)]`;
/** Tombol utama yang belum bisa ditekan, di atas nila. */
export const waiting = `${base} guntingan-3 cursor-default text-kapur [--kertas:rgb(255_255_255/0.14)]`;

/** Latar gelap: teks dan cincin fokus berwarna kapur. */
export const dark = 'text-kapur [--cincin:theme(colors.kapur)]';

const CUTS = ['guntingan-1', 'guntingan-2', 'guntingan-3'];
const TONES = {
  siang: '[--kertas:theme(colors.siang)]',
  /** Sedang dipilih di kuis. */
  kapur: '[--kertas:theme(colors.kapur)]',
  /** Belum pas: selain warna, juga miring dan dijelaskan teks umpan balik. */
  kunyit: '-rotate-3 [--kertas:theme(colors.kunyit)]',
};

/** Keping kata. */
export function chip(i: number, tone: keyof typeof TONES = 'siang'): string {
  return `kertas inline-flex min-h-14 min-w-14 items-center justify-center px-4 text-[1.375rem] font-bold text-nila ${CUTS[i % CUTS.length]} ${TONES[tone]}`;
}
