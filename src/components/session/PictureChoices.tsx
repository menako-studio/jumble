import { useTranslation } from 'react-i18next';
import type { UnitQuestion } from '../../content/schema.ts';
import { useLang } from '../learn/useLang.ts';
import { Scene } from '../scene/Scene.tsx';

interface PictureChoicesProps {
  question: UnitQuestion;
  /** Kalimat tiap gambar, menurut urutan tampil. */
  options: string[];
  tried: string[];
  /** Soalnya sudah selesai: hanya gambar yang benar yang tetap terang. */
  final: boolean;
  onChoose: (sentence: string) => void;
}

/** Tiga gambar sebagai pilihan jawaban. */
export function PictureChoices({ question: q, options, tried, final, onChoose }: PictureChoicesProps) {
  const { t } = useTranslation();
  const lang = useLang();
  return (
    <div role="group" aria-label={t('learn.q.pick_scene')} className="mx-auto flex h-full w-full max-w-[560px] flex-col gap-2 px-4 py-1">
      {options.map((sentence, i) => {
        const { scene, meaning } = q.pictures![sentence];
        const right = final && sentence === q.correctAnswer;
        const missed = tried.includes(sentence) && sentence !== q.correctAnswer;
        return (
          <button
            key={sentence}
            type="button"
            // Pembaca layar mendapat arti gambarnya, jadi kalimat Inggrisnya tetap harus dipahami.
            aria-label={`${t(right ? 'learn.q.rightPicture' : 'learn.q.picture', { n: i + 1 })}: ${lang === 'id' && meaning ? meaning.id : sentence}`}
            aria-disabled={final || missed}
            onClick={() => onChoose(sentence)}
            className={`relative min-h-0 flex-1 overflow-hidden border-4 ${right ? 'border-daun' : missed ? '-rotate-1 border-kunyit' : 'border-nila/20'} ${final && !right ? 'opacity-40' : ''}`}
          >
            <span aria-hidden="true" className="absolute inset-0 block">
              <Scene scene={scene} moment="benar" label="" />
            </span>
          </button>
        );
      })}
    </div>
  );
}
