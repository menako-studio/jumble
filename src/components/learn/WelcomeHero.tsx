import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const SENTENCE = ['I', 'am', 'happy'];
const JUMBLED = ['happy', 'I', 'am'];
const HOLD_SENTENCE_MS = 3200;
const HOLD_JUMBLED_MS = 1100;

/**
 * Gambar sambutan: tiga kata acak menyusun diri menjadi satu kalimat, lalu mengulang pelan.
 * Kata digambar sebagai teks datar, bukan ubin, supaya tidak terbaca sebagai tombol.
 */
export function WelcomeHero() {
  const reduceMotion = useReducedMotion();
  const [built, setBuilt] = useState(false);
  const inOrder = reduceMotion || built;

  useEffect(() => {
    if (reduceMotion) return;
    const timer = setTimeout(() => setBuilt((b) => !b), built ? HOLD_SENTENCE_MS : HOLD_JUMBLED_MS);
    return () => clearTimeout(timer);
  }, [built, reduceMotion]);

  return (
    <div aria-hidden="true" lang="en" className="flex flex-col items-center gap-3">
      <p className="flex gap-4 text-[46px] font-black leading-none">
        {(inOrder ? SENTENCE : JUMBLED).map((word) => (
          <motion.span
            key={word}
            layout={!reduceMotion}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className={word === 'am' ? 'text-sky-700' : 'text-ink-900'}
          >
            {word}
          </motion.span>
        ))}
      </p>
      <motion.div
        className="h-1.5 w-full origin-left rounded-full bg-duo-green"
        initial={false}
        animate={{ scaleX: inOrder ? 1 : 0.12, opacity: inOrder ? 1 : 0.35 }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
}
