import { pick } from '../../content/schema.ts';
import type { CourseUnitRef, Unit } from '../../content/schema.ts';
import { useLang } from './useLang.ts';

/** Kartu pembuka unit: nama unit dan satu kalimat tentang isinya. Hanya dibaca. */
export function UnitIntro({ unit, unitRef }: { unit: Unit; unitRef?: CourseUnitRef }) {
  const lang = useLang();

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
      {unitRef && (
        <p
          lang="en"
          className="w-full rounded-3xl bg-sky-100 px-6 py-10 text-[40px] font-black leading-tight text-sky-900 [text-wrap:balance]"
        >
          {unitRef.topic}
        </p>
      )}
      <div className="flex flex-col gap-2">
        <h1 className="text-[30px] font-black leading-tight text-ink-900 [text-wrap:balance]">
          {unitRef ? pick(unitRef.title, lang) : unit.id}
        </h1>
        <p className="text-xl font-bold leading-snug text-ink-700 [text-wrap:balance]">{pick(unit.intro, lang)}</p>
      </div>
    </div>
  );
}
