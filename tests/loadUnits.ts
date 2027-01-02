// Unit seperti yang dilihat aplikasi: soal ulangan dan pilih gambar sudah dirakit.
import { readFileSync, readdirSync } from 'node:fs';
import { expandUnits } from '../src/content/schema.ts';
import type { Course, RawUnit, Unit } from '../src/content/schema.ts';

const read = (path: string) => JSON.parse(readFileSync(new URL(`../src/content/${path}`, import.meta.url), 'utf8'));

export const realCourse: Course = read('course.json');
const raw: RawUnit[] = readdirSync(new URL('../src/content/units', import.meta.url)).map((file) => read(`units/${file}`));
export const realUnits: Record<string, Unit> = expandUnits(realCourse, Object.fromEntries(raw.map((unit) => [unit.id, unit])));

/** Tanpa soal salinan (ulangan dan pilih gambar): untuk aturan yang berlaku pada tulisan unit itu sendiri. */
export const ownUnits: Record<string, Unit> = Object.fromEntries(
  Object.entries(realUnits).map(([id, unit]) => [
    id,
    { ...unit, practice: unit.practice.filter((q) => q.id !== `${id}-r1` && q.type !== 'pick_scene') },
  ]),
);
