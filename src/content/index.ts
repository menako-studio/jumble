// Pemuat konten: menggabungkan course.json dengan semua berkas di units/.
// Menambah unit cukup dengan menaruh berkas JSON baru; tidak ada komponen yang perlu diubah.
import courseJson from './course.json';
import { expandUnits, unitOrder, validateCourse } from './schema.ts';
import type { Course, CourseUnitRef, RawUnit, Unit } from './schema.ts';

export const course = courseJson as Course;

const files = import.meta.glob<RawUnit>('./units/*.json', { eager: true, import: 'default' });

export const units: Record<string, Unit> = expandUnits(
  course,
  Object.fromEntries(Object.values(files).map((unit) => [unit.id, unit])),
);

/** Unit yang sudah punya isi, dalam urutan kursus. Unit lain tampil sebagai "segera". */
export const playableOrder: string[] = unitOrder(course).filter((id) => id in units);

export function getUnit(id: string): Unit | undefined {
  return Object.hasOwn(units, id) ? units[id] : undefined;
}

/** Judul dan topik unit, juga untuk unit yang belum punya isi. */
export function getUnitRef(id: string): CourseUnitRef | undefined {
  for (const tense of course.tenses) {
    const ref = tense.units.find((u) => u.id === id);
    if (ref) return ref;
  }
  return undefined;
}

if (import.meta.env.DEV) {
  for (const message of validateCourse(course, units)) console.error(`[content] ${message}`);
}
