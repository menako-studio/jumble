import { useEffect, useRef, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import type { Mood, Scene as SceneData, SceneItem } from '../../content/schema.ts';
import { sceneItems } from '../../learn/scene.ts';
import type { SceneMoment } from '../../learn/scene.ts';
import { Actor } from './Actor.tsx';
import type { Ink } from './Actor.tsx';
import { blend, placeItems, stanceOf } from './bodies.ts';
import type { Side, Stance } from './bodies.ts';
import { FRAME, SILHOUETTE, lerp, mix } from './paper.ts';
import { PlaceArt } from './Places.tsx';
import { Cat, Chair } from './Things.tsx';

const MOVE_SECONDS = 0.5;

interface Look {
  /** 0 = siluet, 1 = berwarna. */
  color: number;
  stance: Stance;
  mood: Mood;
}

const between = (a: Look, b: Look, p: number): Look => ({
  color: lerp(a.color, b.color, p),
  stance: blend(a.stance, b.stance, p),
  mood: p < 0.5 ? a.mood : b.mood,
});

/** Bergerak dari tampilan sekarang ke tampilan baru, juga kalau diganti di tengah jalan. */
function useMove(target: Look): Look {
  const reduced = useReducedMotion();
  const [look, setLook] = useState(target);
  const now = useRef(look);
  const key = JSON.stringify(target);
  useEffect(() => {
    if (JSON.stringify(now.current) === key) return;
    const from = now.current;
    const to = JSON.parse(key) as Look;
    const move = animate(0, 1, {
      duration: reduced ? 0 : MOVE_SECONDS,
      ease: 'easeInOut',
      onUpdate: (p) => {
        now.current = between(from, to, p);
        setLook(now.current);
      },
    });
    return () => move.stop();
  }, [key, reduced]);
  return look;
}

interface PlayerProps {
  item: SceneItem & { look: 'warna' | 'siluet' };
  side: Side;
}

function Player({ item, side }: PlayerProps) {
  const { color, stance, mood } = useMove({
    color: item.look === 'warna' ? 1 : 0,
    stance: stanceOf(item.who, item.pose ?? 'berdiri', side, item.face),
    mood: item.mood ?? 'biasa',
  });
  const ink: Ink = (original) => mix(SILHOUETTE, original, color);
  if (item.who === 'kucing') {
    return (
      <g transform={`scale(${item.size === 'kecil' ? 0.46 : 1})`}>
        <Cat ink={ink} />
      </g>
    );
  }
  return <Actor who={item.who} stance={stance} mood={mood} ink={ink} />;
}

interface SceneProps {
  scene: SceneData;
  moment: SceneMoment;
  /** Dibacakan pembaca layar. */
  label: string;
}

/** Satu adegan. Mengisi wadahnya: pemain selalu utuh, tempatnya yang meluber sampai ke tepi. */
export function Scene({ scene, moment, label }: SceneProps) {
  const reduced = useReducedMotion();
  const items = sceneItems(scene, moment);
  const spots = placeItems(scene, items.length);
  return (
    <div className="h-full w-full overflow-hidden">
      <svg
        role="img"
        aria-label={label}
        viewBox={`${-FRAME.width / 2} ${FRAME.top} ${FRAME.width} ${FRAME.bottom - FRAME.top}`}
        preserveAspectRatio="xMidYMax meet"
        className="block h-full w-full overflow-visible"
      >
        <PlaceArt place={scene.place} />
        {scene.decor?.includes('kursi') && (
          <g transform="translate(66 -6) scale(1.13)">
            <Chair />
          </g>
        )}
        {items.map((item, i) => {
          const guest = i >= scene.cast.length;
          const x = spots[i];
          return (
            <motion.g
              key={`${i}-${item.who}`}
              initial={guest && !reduced ? { x: x + 40, opacity: 0 } : false}
              animate={{ x, opacity: 1 }}
              transition={{ duration: reduced ? 0 : MOVE_SECONDS }}
            >
              <Player item={item} side={i === 0 ? 'kiri' : 'kanan'} />
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}
