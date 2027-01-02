import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { pick } from '../../content/schema.ts';
import type { LearnScreenData } from '../../content/schema.ts';
import { ended } from '../../learn/scene.ts';
import type { SceneMoment } from '../../learn/scene.ts';
import { isSpeechSupported, speak, stopSpeech } from '../../lib/speech';
import { useLang } from '../learn/useLang.ts';
import { Scene } from '../scene/Scene.tsx';
import { EnText } from './EnText.tsx';
import { plain, primary } from './paperStyles.ts';
import { SentenceBoard } from './SentenceBoard.tsx';
import { StageFrame } from './StageFrame.tsx';

const STEP_MS = 900;
/** Perkenalannya dibaca dulu, baru adegannya dimainkan. */
const MEET_MS = 1600;
/** Sebagian browser tidak pernah mengabarkan suaranya gagal. */
const LISTEN_LIMIT_MS = 3000;

/** Adegan dimainkan sekali: pemain dipanggil, lalu kalimatnya kejadian. */
function usePlay(hold: boolean, meet: boolean): SceneMoment {
  const reduced = useReducedMotion();
  const [moment, setMoment] = useState<SceneMoment>('tunggu');
  useEffect(() => {
    const first = meet ? MEET_MS : STEP_MS;
    const timers = [
      ...(hold ? [] : [window.setTimeout(() => setMoment('terpanggil'), first)]),
      window.setTimeout(() => setMoment('benar'), hold ? first : first + STEP_MS),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [hold, meet]);
  return reduced ? 'benar' : moment;
}

function useListen(text: string) {
  const [speaking, setSpeaking] = useState(false);
  const timer = useRef(0);
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      stopSpeech();
    },
    [],
  );
  const listen = () => {
    if (speaking) return;
    const done = () => {
      window.clearTimeout(timer.current);
      setSpeaking(false);
    };
    setSpeaking(true);
    timer.current = window.setTimeout(done, LISTEN_LIMIT_MS);
    void speak(text).then(done);
  };
  return { speaking, listen };
}

interface LessonStageProps {
  screen: LearnScreenData;
  onNext: () => void;
  /** `false` sesaat sesudah layar berganti. */
  ready: boolean;
}

/** Satu contoh Materi: aturan di atas, kalimatnya kejadian di tengah, papan di atas tanah. */
export function LessonStage({ screen, onNext, ready }: LessonStageProps) {
  const { t } = useTranslation();
  const lang = useLang();
  const scene = screen.scene!;
  const { words, highlight } = screen.example;
  const sentence = ended(words.join(' '));
  // Arti hanya membantu pembaca berbahasa Indonesia.
  const meaning = lang === 'id' ? pick(screen.meaning, lang) : '';
  const moment = usePlay(scene.hold ?? false, scene.meet !== undefined);
  const { speaking, listen } = useListen(sentence);

  return (
    <StageFrame
      phase="learn"
      intro={
        <>
          {scene.meet && (
            <p className="text-lg leading-snug">
              <EnText text={pick(scene.meet, lang)} />
            </p>
          )}
          <h1 className="text-[1.625rem] font-extrabold leading-tight">{pick(screen.rule, lang)}</h1>
        </>
      }
      scene={<Scene scene={scene} moment={moment} label={moment === 'benar' ? meaning || sentence : t('learn.kampung.waiting')} />}
      actions={
        <>
          {isSpeechSupported() && (
            <button type="button" onClick={() => ready && listen()} aria-disabled={speaking} className={plain}>
              <Volume2 aria-hidden="true" className="h-6 w-6" strokeWidth={2.4} fill={speaking ? 'currentColor' : 'none'} />
              {t('learn.session.listen')}
            </button>
          )}
          <button type="button" onClick={() => ready && onNext()} className={`flex-1 ${primary}`}>
            {t('learn.session.next')}
          </button>
        </>
      }
    >
      <div className="kertas guntingan-2 px-4 py-3 [--kertas:theme(colors.kapur)]">
        <SentenceBoard
          parts={words.flatMap((word, i) => [
            ...(i > 0 ? [{ text: ' ' }] : []),
            { text: i === words.length - 1 ? ended(word) : word, mark: highlight.includes(i) },
          ])}
        />
        {meaning && <p className="mt-2 text-xl">{meaning}</p>}
      </div>
    </StageFrame>
  );
}
