import { motion, useReducedMotion } from 'framer-motion';
import type { LearnScreenData } from '../../content/schema.ts';
import { Scene } from '../scene/Scene.tsx';

/** Kata yang belum tersusun: "happy I am". */
const JUMBLED = [2, 0, 1];

/**
 * Gambar sambutan: kalimat pertama Unit 1 tersusun sekali, dan pemainnya melakukan kalimat itu.
 * Katanya teks di atas papan, bukan keping, supaya tidak terbaca sebagai tombol.
 */
export function WelcomeScene({ screen, built }: { screen: LearnScreenData; built: boolean }) {
  return (
    <div aria-hidden="true" className="h-full">
      <Scene scene={screen.scene!} moment={built ? 'benar' : 'tunggu'} label="" />
    </div>
  );
}

export function WelcomeSentence({ screen, built }: { screen: LearnScreenData; built: boolean }) {
  const reduceMotion = useReducedMotion();
  const { words, highlight } = screen.example;
  const order = built ? words.map((_, i) => i) : JUMBLED;
  return (
    <div aria-hidden="true" className="kertas guntingan-2 px-4 py-3 [--kertas:theme(colors.kapur)]">
      <p lang="en" className="flex flex-wrap justify-center gap-x-2.5 text-[1.75rem] font-extrabold leading-[1.35]">
        {order.map((i) => (
          <motion.span
            key={i}
            layout={!reduceMotion}
            transition={{ duration: 0.5 }}
            className={highlight.includes(i) ? 'border-b-4 border-current' : 'border-b-4 border-transparent'}
          >
            {built && i === words.length - 1 ? `${words[i]}.` : words[i]}
          </motion.span>
        ))}
      </p>
    </div>
  );
}
