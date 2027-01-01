// Tombol dan keping kertas potong. Ukurannya paling kecil 56 px.

const base = 'kertas inline-flex min-h-14 items-center justify-center gap-2 px-5 text-xl font-bold';

export const primary = `${base} guntingan-1 text-kapur [--kertas:theme(colors.nila)]`;
/** Aksi tambahan: tanpa kertas, supaya tidak tertukar dengan keping kata. */
export const quiet = '-ml-2 inline-flex min-h-14 items-center gap-2 px-2 text-xl font-bold text-nila';
/** Di atas tanah atau langit. */
export const plain = `${base} guntingan-3 text-nila [--kertas:theme(colors.kapur)]`;

const CUTS = ['guntingan-1', 'guntingan-2', 'guntingan-3'];

/** Keping kata. Kata yang belum pas ditandai warna, kemiringan, dan teks umpan balik. */
export function chip(i: number, wrong: boolean): string {
  const look = wrong ? '-rotate-3 [--kertas:theme(colors.kunyit)]' : '[--kertas:theme(colors.siang)]';
  return `kertas inline-flex min-h-14 min-w-14 items-center justify-center px-4 text-[1.375rem] font-bold text-nila ${CUTS[i % CUTS.length]} ${look}`;
}
