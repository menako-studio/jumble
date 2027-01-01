import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { pick } from '../../content/schema.ts';
import type { Scene as SceneData, Unit, Who } from '../../content/schema.ts';
import { useSound } from '../../hooks/useSound';
import { readLearnState } from '../../learn/storage.ts';
import { useTapGuard } from '../../learn/useTapGuard.ts';
import { useLang } from '../learn/useLang.ts';
import { Scene } from '../scene/Scene.tsx';
import { Thing } from '../scene/Things.tsx';
import { CURTAIN_MS, Curtain } from './Curtain.tsx';
import { EnText } from './EnText.tsx';
import { plain, quiet } from './paperStyles.ts';
import { RewardPicker } from './RewardPicker.tsx';
import { StageFrame } from './StageFrame.tsx';

const VILLAGE: SceneData = {
  place: 'halaman',
  cast: [
    { who: 'sifa', pose: 'lompat', mood: 'senang' },
    { who: 'rani', pose: 'lompat', mood: 'senang' },
  ],
  subject: 2,
};

/** Kucingnya kecil dan anjingnya besar, seperti di kalimatnya. */
const SCALE: Partial<Record<Who, number>> = { kucing: 0.6, anjing: 0.95 };

interface DoneStageProps {
  unit: Unit;
  score: { right: number; total: number; low: boolean };
  onRetake: () => void;
}

/** Akhir unit: kampungnya terbuka, para pemain melompat sekali, dan anak memilih satu benda. */
export function DoneStage({ unit, score, onRetake }: DoneStageProps) {
  const { t } = useTranslation();
  const lang = useLang();
  const reduced = useReducedMotion();
  const { playWin } = useSound();
  const [before] = useState(() => readLearnState().kampung?.[unit.id] ?? null);
  const [item, setItem] = useState<string | null>(before);
  const [jumped, setJumped] = useState(false);
  const ready = useTapGuard('selesai');

  const played = useRef(false);
  useEffect(() => {
    if (!played.current) playWin();
    played.current = true;
    const timer = window.setTimeout(() => setJumped(true), CURTAIN_MS);
    return () => window.clearTimeout(timer);
  }, [playWin]);

  return (
    <StageFrame
      phase="done"
      scene={
        <div aria-hidden="true" className="h-full">
          <Scene scene={VILLAGE} moment={jumped || reduced ? 'benar' : 'terpanggil'} label="">
            {item && (
              <motion.g
                initial={before || reduced ? false : { opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 20 }}
                transition={{ duration: 0.5 }}
              >
                <g transform={`scale(${SCALE[item as Who] ?? 1})`}>
                  <Thing who={item as Who} ink={(color) => color} />
                </g>
              </motion.g>
            )}
          </Scene>
          <Curtain open reveal />
        </div>
      }
      actions={
        <>
          <Link to="/lessons" replace onClick={(e) => !ready && e.preventDefault()} className={`grow whitespace-nowrap ${plain}`}>
            {t('learn.kampung.toMap')}
          </Link>
          {score.low && (
            <button type="button" onClick={() => ready && onRetake()} className={quiet}>
              <RotateCcw aria-hidden="true" className="h-6 w-6 shrink-0" strokeWidth={2.4} />
              {t('learn.kampung.retakeQuiz')}
            </button>
          )}
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-[1.625rem] font-extrabold leading-tight">
            {score.low ? t('learn.kampung.reachedEnd') : <EnText text={pick(unit.canDo, lang)} />}
          </h1>
          <p className="text-lg leading-snug">{t('learn.kampung.score', { right: score.right, total: score.total })}</p>
        </div>
        {unit.rewards && !before && <RewardPicker unit={unit} onChosen={setItem} />}
      </div>
    </StageFrame>
  );
}
