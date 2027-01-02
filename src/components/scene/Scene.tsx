import { useEffect, useRef, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { Decor, Mood, Scene as SceneData, SceneItem } from '../../content/schema.ts';
import { sceneItems } from '../../learn/scene.ts';
import type { SceneMoment } from '../../learn/scene.ts';
import { Actor } from './Actor.tsx';
import type { Ink } from './Actor.tsx';
import { BODIES, blend, frameTop, height, placeItems, stanceOf } from './bodies.ts';
import type { Side, Stance } from './bodies.ts';
import { FRAME, SILHOUETTE, lerp, mix } from './paper.ts';
import { Gate, PlaceArt } from './Places.tsx';
import { Cake, Chair, Kennel, Measure, OldBook, Photo, Plate, Sofa, Speech, Table, Thing } from './Things.tsx';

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

const SIZE = { kecil: 0.46, biasa: 1, besar: 1.5 };

/** Tinggi meja warung saat bendanya yang menjadi pemain. */
const COUNTER = 54;

const at = (x: number, y: number, art: ReactNode) => <g transform={`translate(${x} ${y})`}>{art}</g>;

const BEHIND: Partial<Record<Decor, ReactNode>> = {
  'papan-sekolah': <Gate />,
  foto: (
    <g transform="translate(3 -212) scale(0.9)">
      <Photo />
    </g>
  ),
  sofa: at(0, -14, <Sofa />),
  pengukur: at(0, -4, <Measure left={height('bayu') - 4} right={height('sifa') - 4} />),
  kursi: (
    <g transform="translate(66 -6) scale(1.13)">
      <Chair />
    </g>
  ),
  kandang: at(104, -10, <Kennel />),
  'buku-kusam': (
    <>
      {at(0, -COUNTER, <Table width={3200} height={120} />)}
      {at(66, -COUNTER, <OldBook />)}
    </>
  ),
};

// Di depan pemain: orang yang muncul di kanan berdiri di belakang mejanya, dan kuncir Sifa tidak menutupi balonnya.
const INFRONT: Partial<Record<Decor, ReactNode>> = {
  ucapan: at(0, -190, <Speech />),
  kue: at(
    106,
    -50,
    <>
      <Table width={112} height={56} />
      <Cake />
    </>,
  ),
  piring: at(
    82,
    -84,
    <>
      <Table width={112} height={90} />
      <Plate />
    </>,
  ),
};

interface PlayerProps {
  item: SceneItem & { look: 'warna' | 'siluet' };
  side: Side;
  shoes: boolean;
}

function Player({ item, side, shoes }: PlayerProps) {
  const { color, stance, mood } = useMove({
    color: item.look === 'warna' ? 1 : 0,
    stance: stanceOf(item.who, item.pose ?? 'berdiri', side, item.face),
    mood: item.mood ?? 'biasa',
  });
  const ink: Ink = (original) => mix(SILHOUETTE, original, color);
  if (!BODIES[item.who]) {
    return (
      <g transform={`scale(${SIZE[item.size ?? 'biasa']})`}>
        <Thing who={item.who} ink={ink} />
      </g>
    );
  }
  return <Actor who={item.who} stance={stance} mood={mood} prop={item.prop} shoes={shoes} ink={ink} />;
}

interface SceneProps {
  scene: SceneData;
  moment: SceneMoment;
  /** Dibacakan pembaca layar. */
  label: string;
  /** Yang datang belakangan, digambar paling depan dengan satuan adegan. */
  children?: ReactNode;
}

/** Satu adegan. Mengisi wadahnya: pemain selalu utuh. Tempatnya meluber ke luar, jadi yang memakai harus memotongnya. */
export function Scene({ scene, moment, label, children }: SceneProps) {
  const reduced = useReducedMotion();
  const { decor = [] } = scene;
  const top = frameTop(scene);
  const ground = scene.cast[0].who === 'buku' ? -COUNTER : 0;
  const items = sceneItems(scene, moment);
  const spots = placeItems(scene, items.length);
  return (
    <div className="h-full w-full">
      <svg
        role="img"
        aria-label={label}
        viewBox={`${-FRAME.width / 2} ${top} ${FRAME.width} ${FRAME.bottom - top}`}
        preserveAspectRatio="xMidYMax meet"
        className="block h-full w-full overflow-visible"
      >
        <PlaceArt place={scene.place} decor={decor} />
        {decor.map((d) => (
          <g key={d}>{BEHIND[d]}</g>
        ))}
        {items.map((item, i) => {
          const guest = i >= scene.cast.length;
          const x = spots[i];
          return (
            <motion.g
              key={`${i}-${item.who}`}
              initial={guest && !reduced ? { x: x + 40, y: ground, opacity: 0 } : false}
              animate={{ x, y: ground, opacity: 1 }}
              transition={{ duration: reduced ? 0 : MOVE_SECONDS }}
            >
              <Player item={item} side={i === 0 ? 'kiri' : 'kanan'} shoes={scene.place !== 'rumah'} />
            </motion.g>
          );
        })}
        {decor.map((d) => (
          <g key={d}>{INFRONT[d]}</g>
        ))}
        {children}
      </svg>
    </div>
  );
}
