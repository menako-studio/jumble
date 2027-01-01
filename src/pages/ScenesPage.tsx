// Halaman pemeriksaan gambar (/adegan), hanya ada saat pengembangan. Karena itu teksnya tidak diterjemahkan.
// ?tebak menampilkan contoh Materi tanpa teks, untuk ditebak orang yang belum melihat spec.
import { useEffect, useState } from 'react';
import { Scene } from '../components/scene/Scene';
import { undrawn } from '../components/scene/bodies.ts';
import { getUnit } from '../content/index.ts';
import type { Scene as SceneData } from '../content/schema.ts';
import { missFor, momentFor } from '../learn/scene.ts';
import type { SceneMoment } from '../learn/scene.ts';
import { correctText } from '../learn/session.ts';

interface Entry {
  id: string;
  sentence: string;
  meaning: string;
  scene: SceneData;
  moments: SceneMoment[];
}

function entries(): Entry[] {
  const unit = getUnit('present-1')!;
  const examples = unit.learn.map(({ example, meaning, scene }, i): Entry => ({
    id: `m${i + 1}`,
    sentence: `${example.words.join(' ')}.`,
    meaning: meaning?.id ?? '',
    scene: scene!,
    moments: scene!.hold ? ['tunggu', 'benar'] : ['tunggu', 'terpanggil', 'benar'],
  }));
  const questions = [...unit.learn.map((screen) => screen.check), ...unit.practice, ...unit.quiz];
  return [
    ...examples,
    ...questions.map((q): Entry => {
      const wrong =
        q.type === 'jumble'
          ? q.jumbledOptions!.filter((word) => !q.correctAnswer.includes(word)).map((word) => missFor(q, [word]))
          : q.options!.filter((option) => option !== q.correctAnswer).map((option) => missFor(q, option));
      const called: SceneMoment[] = q.scene!.hold ? [] : ['terpanggil'];
      return {
        id: q.id.replace('present-1-', ''),
        sentence: correctText(q),
        meaning: q.meaning?.id ?? q.prompt_id ?? '',
        scene: q.scene!,
        moments: [...new Set([momentFor(q, null), ...called, 'benar' as const, ...wrong])],
      };
    }),
  ];
}

const PLAY: SceneMoment[] = ['tunggu', 'terpanggil', 'benar'];
const button = 'guntingan-1 min-h-14 bg-siang px-4 font-bold';

function Stage({ entry, moment, height }: { entry: Entry; moment: SceneMoment; height: number }) {
  const missing = undrawn(entry.scene);
  return (
    <div style={{ height }} className="guntingan-2 min-w-0 bg-subuh">
      {missing.length > 0 ? (
        <p className="p-3 text-base">belum digambar: {missing.join(', ')}</p>
      ) : (
        <Scene scene={entry.scene} moment={moment} label={`${entry.id}, ${moment}`} />
      )}
    </div>
  );
}

function Row({ entry, text, height }: { entry: Entry; text: boolean; height: number }) {
  const [step, setStep] = useState<number | null>(null);
  useEffect(() => {
    if (step === null || step === PLAY.length - 1) return;
    const timer = setTimeout(() => setStep(step + 1), 1000);
    return () => clearTimeout(timer);
  }, [step]);
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold">
          {entry.id}
          {text && <span lang="en"> {entry.sentence}</span>}
        </h2>
        <button type="button" className={button} onClick={() => setStep(0)}>
          Mainkan
        </button>
      </div>
      {text && <p>{entry.meaning}</p>}
      {step !== null && <Stage entry={entry} moment={PLAY[step]} height={height} />}
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${height * 1.2}px), 1fr))` }}>
        {entry.moments.map((moment) => (
          <figure key={moment} className="min-w-0">
            <Stage entry={entry} moment={moment} height={height} />
            <figcaption className="text-base">{moment}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export default function ScenesPage() {
  const [all] = useState(entries);
  const [text, setText] = useState(true);
  const [small, setSmall] = useState(false);

  if (new URLSearchParams(location.search).has('tebak')) {
    return (
      <main className="mx-auto flex max-w-[640px] flex-col gap-6 bg-kapur p-4 font-atkinson text-nila">
        {all.slice(0, 4).map((entry, i) => (
          <section key={entry.id}>
            <h2 className="mb-2 text-xl font-extrabold">Gambar {i + 1}</h2>
            <Stage entry={entry} moment="benar" height={340} />
          </section>
        ))}
      </main>
    );
  }
  return (
    <main className="mx-auto flex max-w-[1200px] flex-col gap-8 bg-kapur p-4 font-atkinson text-lg text-nila">
      <div className="flex flex-wrap gap-3">
        <button type="button" className={button} aria-pressed={!text} onClick={() => setText(!text)}>
          {text ? 'Sembunyikan teks' : 'Tampilkan teks'}
        </button>
        <button type="button" className={button} aria-pressed={small} onClick={() => setSmall(!small)}>
          {small ? 'Ukuran biasa' : 'Tinggi 96 px'}
        </button>
      </div>
      {all.map((entry) => (
        <Row key={entry.id} entry={entry} text={text} height={small ? 96 : 290} />
      ))}
    </main>
  );
}
