import { useEffect, useRef, useState } from 'react';
import type { DailyItem } from '../../learn/rewards.ts';
import { correctText } from '../../learn/session.ts';
import { speak, stopSpeech } from '../../lib/speech';
import { Scene } from '../scene/Scene.tsx';
import { dark } from '../session/paperStyles.ts';

const CUTS = ['guntingan-1', 'guntingan-2', 'guntingan-3'];

interface ShopWallProps {
  items: DailyItem[];
  /** Gambar yang baru ditempel saat dinding ini muncul: kalimatnya langsung tampil dan tombolnya mendapat fokus. */
  fresh: string | null;
}

/** Gambar semua kalimat hari ini yang pernah disusun. Mengetuknya menampilkan dan membacakan kalimatnya. */
export function ShopWall({ items, fresh }: ShopWallProps) {
  const [picked, setPicked] = useState(fresh);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    button.current?.focus({ preventScroll: true });
    // Satu bingkai kemudian, karena browser mengembalikan posisi gulir lama sesudah mundur di riwayat.
    const raf = requestAnimationFrame(() => button.current?.scrollIntoView({ block: 'center', behavior: 'instant' }));
    return () => {
      cancelAnimationFrame(raf);
      stopSpeech();
    };
  }, []);
  const sentenceOf = ({ question }: DailyItem) => `${correctText(question)}.`;
  const open = items.find(({ id }) => id === picked);

  return (
    <div className={`guntingan-2 flex flex-col gap-3 bg-[#8A5230] p-3 ${dark}`}>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(72px,1fr))] gap-3">
        {items.map((item, i) => (
          <li key={item.id}>
            <button
              ref={item.id === fresh ? button : undefined}
              type="button"
              lang="en"
              aria-label={sentenceOf(item)}
              onClick={() => {
                setPicked(item.id);
                void speak(sentenceOf(item));
              }}
              className="block aspect-square w-full !scroll-mb-32"
            >
              <span aria-hidden="true" className={`block h-full overflow-hidden ${CUTS[i % CUTS.length]}`}>
                {/* Tiga lembar terlalu kecil di sini: satu panggung saja. */}
                <Scene scene={{ ...item.scene, habit: undefined }} moment="benar" label="" />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {/* Menempel di atas menu bawah, supaya kalimatnya terlihat dari gambar mana pun di dinding yang tinggi. */}
      <p
        role="status"
        lang="en"
        className={open ? 'sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] bg-[#8A5230] py-1 text-xl font-extrabold lg:bottom-0' : 'sr-only'}
      >
        {open && sentenceOf(open)}
      </p>
    </div>
  );
}
