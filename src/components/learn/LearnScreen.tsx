import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { pick } from '../../content/schema.ts';
import type { LearnScreenData } from '../../content/schema.ts';
import { isSpeechSupported, speak, stopSpeech } from '../../lib/speech';
import { useLang } from './useLang.ts';

interface LearnScreenProps {
  screen: LearnScreenData;
  /** Isi unit ini masih contoh, belum materi final. */
  placeholder: boolean;
}

const tile =
  'inline-flex min-h-[60px] items-center justify-center rounded-2xl border-2 border-b-4 px-5 text-2xl font-black';
const tilePlain = 'border-surface-border bg-white text-ink-900';
const tileMarked = 'border-duo-blue-light bg-sky-50 text-sky-800';

/** Satu layar materi: satu aturan, satu contoh. */
export function LearnScreen({ screen, placeholder }: LearnScreenProps) {
  const { t } = useTranslation();
  const lang = useLang();
  const [speaking, setSpeaking] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stopSpeech();
    };
  }, []);

  const listen = () => {
    setSpeaking(true);
    void speak(screen.example.words.join(' ')).then(() => {
      if (mounted.current) setSpeaking(false);
    });
  };

  const meaning = pick(screen.meaning, lang);

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-7 text-center">
      {placeholder && (
        <span className="inline-flex min-h-[26px] items-center rounded-full border border-dashed border-slate-400 bg-slate-100 px-3 text-sm font-extrabold text-ink-500">
          {t('learn.session.placeholder')}
        </span>
      )}

      <h1 className="text-[30px] font-black leading-tight text-ink-900">{pick(screen.rule, lang)}</h1>

      <p lang="en" className="flex flex-wrap justify-center gap-2.5">
        {screen.example.words.map((word, i) => (
          <span
            key={i}
            className={`${tile} ${speaking || screen.example.highlight.includes(i) ? tileMarked : tilePlain}`}
          >
            {word}
          </span>
        ))}
      </p>

      {isSpeechSupported() && (
        <button
          type="button"
          onClick={listen}
          className="flex min-h-[52px] items-center gap-2.5 rounded-full border-2 border-surface-border bg-white px-5 text-[17px] font-extrabold text-ink-700 hover:bg-slate-50"
        >
          <Volume2 aria-hidden="true" className="h-6 w-6" strokeWidth={2.4} />
          <span>{t('learn.session.listen')}</span>
        </button>
      )}

      {meaning && <p className="text-[19px] font-bold text-ink-500">{meaning}</p>}
    </div>
  );
}
