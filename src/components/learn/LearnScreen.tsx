import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { pick } from '../../content/schema.ts';
import type { LearnScreenData } from '../../content/schema.ts';
import { isSpeechSupported, speak, stopSpeech } from '../../lib/speech';
import { useLang } from './useLang.ts';

/** Satu layar materi: satu aturan, satu contoh. Hanya dibaca, jadi tidak ada yang berbentuk tombol jawaban. */
export function LearnScreen({ screen }: { screen: LearnScreenData }) {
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

  // Arti contoh hanya membantu pembaca berbahasa Indonesia.
  const meaning = lang === 'id' ? pick(screen.meaning, lang) : '';

  return (
    <div className="flex flex-1 flex-col justify-center">
      <article className="flex flex-col items-center gap-6 rounded-3xl border-2 border-surface-border bg-white px-5 py-8 text-center">
        <h1 className="text-[26px] font-black leading-tight text-ink-900 [text-wrap:balance]">
          {pick(screen.rule, lang)}
        </h1>

        <div className="flex w-full flex-col items-center gap-2 rounded-2xl bg-sky-50 px-4 py-6">
          <p lang="en" className="text-[32px] font-black leading-snug text-ink-900 [text-wrap:balance]">
            {screen.example.words.map((word, i) => (
              <span key={i}>
                {i > 0 && ' '}
                {screen.example.highlight.includes(i) ? (
                  <span className="text-sky-700 underline decoration-sky-400 decoration-4 underline-offset-8">
                    {word}
                  </span>
                ) : (
                  word
                )}
              </span>
            ))}
          </p>
          {meaning && <p className="text-lg font-bold text-ink-700">{meaning}</p>}
        </div>

        {isSpeechSupported() && (
          <button
            type="button"
            onClick={listen}
            disabled={speaking}
            className="flex min-h-12 items-center gap-2 rounded-full px-4 text-[17px] font-extrabold text-sky-800 hover:bg-sky-50 disabled:text-ink-500"
          >
            <Volume2 aria-hidden="true" className="h-6 w-6" strokeWidth={2.4} />
            <span>{t('learn.session.listen')}</span>
          </button>
        )}
      </article>
    </div>
  );
}
