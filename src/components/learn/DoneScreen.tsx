import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Flame, Star, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getUnitRef } from '../../content/index.ts';
import { pick } from '../../content/schema.ts';
import { useConfetti } from '../../hooks/useConfetti';
import { useSound } from '../../hooks/useSound';
import { currentStreak } from '../../learn/progress.ts';
import { today, useLearnState } from '../../learn/storage.ts';
import { PrimaryButton } from './PrimaryButton';
import { useLang } from './useLang.ts';

interface DoneScreenProps {
  unitId: string;
  /** XP yang didapat di sesi ini. */
  xp: number;
  stars: number;
}

const stat = 'flex flex-1 flex-col items-center gap-1.5 rounded-3xl border-2 border-surface-border bg-white px-3 py-4';
const statLabel = 'text-[15px] font-extrabold text-ink-500';
const COUNT_MS = 900;

/** Angka yang menghitung naik dari nol; langsung ke nilai akhir bila gerak dikurangi. */
function useCountUp(target: number, still: boolean): number {
  const [shown, setShown] = useState(still ? target : 0);
  useEffect(() => {
    if (still) return;
    let frame = 0;
    const startedAt = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - startedAt) / COUNT_MS);
      setShown(Math.round(target * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, still]);
  return still ? target : shown;
}

const statValue = 'flex items-center gap-1.5 text-[26px] font-black text-ink-900';

/** Akhir unit: bintang, XP sesi ini, streak, dan satu tombol kembali ke peta. */
export function DoneScreen({ unitId, xp, stars }: DoneScreenProps) {
  const { t } = useTranslation();
  const lang = useLang();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const { fireWin } = useConfetti();
  const { playWin } = useSound();
  const streak = currentStreak(useLearnState(), today());
  const shownXp = useCountUp(xp, reduceMotion === true);

  const celebrated = useRef(false);
  useEffect(() => {
    if (celebrated.current) return;
    celebrated.current = true;
    playWin();
    if (!reduceMotion) fireWin();
  }, [playWin, fireWin, reduceMotion]);

  return (
    <div className="flex h-dvh flex-col bg-surface-canvas font-nunito text-ink-900">
      <main className="mx-auto flex min-h-0 w-full max-w-[560px] flex-1 flex-col items-center justify-center gap-9 px-5">
        <div role="img" aria-label={t('learn.done.stars', { count: stars })} className="flex items-end gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              initial={reduceMotion || i >= stars ? false : { scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 16, delay: 0.25 + i * 0.22 }}
            >
              <Star
                aria-hidden="true"
                strokeWidth={1.5}
                className={`${i === 1 ? 'h-24 w-24' : 'h-[72px] w-[72px]'} ${
                  i < stars ? 'fill-duo-yellow stroke-duo-yellow-shadow' : 'fill-slate-200 stroke-slate-300'
                }`}
              />
            </motion.span>
          ))}
        </div>

        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-4xl font-black leading-tight">{t('learn.done.title')}</h1>
          <p className="text-xl font-bold text-ink-500">{pick(getUnitRef(unitId)?.title, lang)}</p>
        </div>

        <div className="flex gap-3 self-stretch">
          <div className={stat}>
            <span className={statLabel}>{t('learn.done.xpLabel')}</span>
            <span className={statValue}>
              <Zap aria-hidden="true" className="h-6 w-6 fill-duo-yellow stroke-yellow-700" />
              <span className="tabular-nums">+{shownXp}</span>
            </span>
          </div>
          <div className={stat}>
            <span className={statLabel}>{t('learn.done.streakLabel')}</span>
            <span className={statValue}>
              <Flame aria-hidden="true" className="h-6 w-6 fill-duo-orange stroke-duo-orange-shadow" />
              <span>{t('learn.done.days', { count: streak })}</span>
            </span>
          </div>
        </div>
      </main>

      <footer className="px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
        <div className="mx-auto w-full max-w-[560px]">
          <PrimaryButton onClick={() => navigate('/lessons')} autoFocus>
            {t('learn.session.next')}
          </PrimaryButton>
        </div>
      </footer>
    </div>
  );
}
