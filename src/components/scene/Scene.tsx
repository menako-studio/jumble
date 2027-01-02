import { useContext, useEffect, useRef, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';
import type { Decor, Mood, Scene as SceneData, SceneItem } from '../../content/schema.ts';
import { ACT_BEATS, ACT_MS, DAY_MS, MOVE_MS, sceneItems } from '../../learn/scene.ts';
import type { SceneMoment } from '../../learn/scene.ts';
import { Actor, Portrait } from './Actor.tsx';
import type { Ink } from './Actor.tsx';
import { BODIES, PANEL, blend, bubbleBox, frameTop, height, nearShift, panelWidth, placeItems, stanceOf } from './bodies.ts';
import type { Side, Stance } from './bodies.ts';
import { Beat } from './beat.ts';
import { CLOTH, FRAME, SILHOUETTE, lerp, mix } from './paper.ts';
import { Cut, Rod } from './Cut.tsx';
import { Gate, PlaceArt } from './Places.tsx';
import { Bag, Balloon, Bed, Bowl, Cake, Chair, Kennel, MadeBed, Measure, OldBook, Photo, Plate, ShutGate, SleepingDog, Sofa, Speech, Table, Thing } from './Things.tsx';

const MOVE_SECONDS = MOVE_MS / 1000;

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

/**
 * Bergerak dari tampilan sekarang ke tampilan baru, juga kalau diganti di tengah jalan.
 * `photo`: orang di foto tidak bergerak. Posenya langsung jadi siluet, lalu warnanya muncul seperti foto yang baru dicuci.
 */
function useMove(target: Look, delay: number, photo: boolean): Look {
  const reduced = useReducedMotion();
  const [look, setLook] = useState(target);
  const now = useRef(look);
  const key = JSON.stringify(target);
  useEffect(() => {
    if (JSON.stringify(now.current) === key) return;
    const to = JSON.parse(key) as Look;
    const from = photo ? { ...to, color: 0 } : now.current;
    const move = animate(0, 1, {
      duration: reduced ? 0 : MOVE_SECONDS,
      delay: reduced ? 0 : delay,
      ease: 'easeInOut',
      onUpdate: (p) => {
        now.current = between(from, to, p);
        setLook(now.current);
      },
    });
    return () => move.stop();
  }, [key, reduced, delay, photo]);
  return look;
}

/** Sudah sampai mana kegiatannya. Mulai sesudah pose benarnya tercapai, berulang, lalu diam lagi. */
function useAct(on: boolean): number {
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    if (!on) return;
    const act = animate(0, ACT_BEATS, { duration: ACT_MS / 1000, delay: MOVE_SECONDS, ease: 'linear', onUpdate: setBeat });
    return () => {
      act.stop();
      setBeat(0);
    };
  }, [on]);
  return beat;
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
  susu: at(
    62,
    -66,
    <>
      <Table width={104} height={66} />
      <g transform="translate(0 -8) scale(0.72)">
        <Thing who="susu" ink={(color) => color} />
      </g>
    </>,
  ),
  tv: at(
    62,
    -32,
    <>
      <Table width={112} height={32} />
      <g transform="translate(0 -8)">
        <Thing who="tv" ink={(color) => color} />
      </g>
    </>,
  ),
  ikan: at(60, 4, <Thing who="ikan" ink={(color) => color} />),
  air: at(
    62,
    -66,
    <>
      <Table width={104} height={66} />
      <g transform="translate(0 -8) scale(0.8)">
        <Thing who="air" ink={(color) => color} />
      </g>
    </>,
  ),
  kasur: <Bed />,
  'mangkuk-kosong': at(62, 4, <Bowl ink={(color) => color} />),
  burung: (
    <g transform="translate(94 -6) scale(0.94)">
      <Thing who="burung" ink={(color) => color} />
    </g>
  ),
  kamar: (
    <g transform="translate(78 -12) scale(0.84)">
      <MadeBed />
    </g>
  ),
  'pagar-tutup': at(0, -4, <ShutGate />),
  'tas-gantung': at(
    84,
    -26,
    <>
      <Rod a={[0, -74]} b={[0, -62]} w={6} fill="#6E3F22" />
      <g transform="scale(0.68)">
        <Bag ink={(color) => color} />
      </g>
    </>,
  ),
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
  // Sendoknya masuk ke balik bibir panci.
  panci: at(
    60,
    -34,
    <>
      <Table width={124} height={38} />
      <g transform="translate(0 -8)">
        <Thing who="panci" ink={(color) => color} />
      </g>
    </>,
  ),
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
  day: number;
  ballX?: number;
  photo: boolean;
}

/** Selama satu panggung, yang berjalan maju sejauh ini tiap langkah. */
const WALK = 6;

function Player({ item, side, shoes, day, ballX, photo }: PlayerProps) {
  const beat = useContext(Beat);
  const target: Look = {
    color: item.look === 'warna' ? 1 : 0,
    stance: stanceOf(item.who, item.pose ?? 'berdiri', side, item.face),
    mood: item.mood ?? 'biasa',
  };
  const { color, stance, mood } = useMove(target, (day * DAY_MS) / 1000, photo);
  const ink: Ink = (original) => mix(SILHOUETTE, original, color);
  if (!BODIES[item.who]) {
    return (
      <g transform={`scale(${SIZE[item.size ?? 'biasa']})`}>
        {mood === 'tidur' ? <SleepingDog /> : <Thing who={item.who} ink={ink} mood={mood} />}
      </g>
    );
  }
  const act = beat > 0 ? stanceOf(item.who, item.pose ?? 'berdiri', side, item.face, beat) : stance;
  return (
    <g transform={`translate(${(act.walk ? beat * WALK : 0).toFixed(1)} 0)`}>
      <Actor who={item.who} stance={act} mood={mood} prop={item.prop} shoes={shoes} day={day} ballX={ballX} ink={ink} />
    </g>
  );
}

interface SceneProps {
  scene: SceneData;
  moment: SceneMoment;
  /** Dibacakan pembaca layar. */
  label: string;
  /** Gambar kecil: satu panggung saja, dan tidak bergerak. */
  still?: boolean;
  /** Yang datang belakangan, digambar paling depan dengan satuan adegan. */
  children?: ReactNode;
}

function Bubble({ scene }: { scene: SceneData }) {
  const { x, y, w, h } = bubbleBox(scene);
  return (
    <g transform={`translate(${x} ${y})`}>
      <Balloon {...scene.bubble!} w={w} h={h} faces={scene.bubble!.who?.map((who) => <Portrait key={who} body={BODIES[who]!} ink={(color) => color} />)} />
    </g>
  );
}

/** Satu daftar kosong yang tetap, supaya latarnya tidak digambar ulang tiap langkah. */
const NONE: Decor[] = [];

/** Tempat, pemain, dan bendanya, tanpa bingkai. */
function Stage({ scene, moment, day = 0, still = false }: { scene: SceneData; moment: SceneMoment; day?: number; still?: boolean }) {
  const reduced = useReducedMotion();
  const beat = useAct(scene.now === true && moment === 'benar' && !still && !reduced);
  const { decor = NONE } = scene;
  const ground = scene.cast[0].who === 'buku' ? -COUNTER : 0;
  const items = sceneItems(scene, moment);
  const spots = placeItems(scene, items.length);
  // Di panggung besar jarak dua penendang lebih lebar, jadi bolanya ikut ke tengah mereka.
  const ballX = scene.cast.length === 2 ? (spots[1] - spots[0]) / 2 : undefined;
  return (
    <Beat.Provider value={beat}>
      <PlaceArt place={scene.place} decor={decor} bare={!!scene.bubble} />
      {decor.map((d) => (
        <g key={d} transform={`translate(${nearShift(scene, d)} 0)`}>
          {BEHIND[d]}
        </g>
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
            <Player item={item} side={i === 0 ? 'kiri' : 'kanan'} shoes={scene.place !== 'rumah'} day={day} ballX={ballX} photo={scene.past === true && moment === 'benar'} />
          </motion.g>
        );
      })}
      {decor.map((d) => (
        <g key={d}>{INFRONT[d]}</g>
      ))}
      {scene.bubble && <Bubble scene={scene} />}
    </Beat.Provider>
  );
}

const SHEET = { width: PANEL.width + 10, head: 36, gap: 12 } as const;
const WEEK = { left: -258 - 6, width: 516 + 12, top: -(SHEET.head + PANEL.height + 17), bottom: 12 } as const;
const MONDAY = Date.UTC(2027, 0, 4);

/** Senin, Selasa, dan Rabu dalam bahasa yang sedang dipakai. */
function dayNames(lang: string): string[] {
  const name = new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' });
  return [0, 1, 2].map((day) => name.format(MONDAY + day * 86_400_000));
}

/** Kebiasaan: kegiatan yang sama di tiga lembar kalender. */
function Calendar({ scene, moment, days }: { scene: SceneData; moment: SceneMoment; days: string[] }) {
  const wide = panelWidth(scene);
  const tall = (PANEL.height * wide) / PANEL.width;
  const high = SHEET.head + PANEL.height + 5;
  return (
    <>
      <rect x={-1600} y={-1600} width={3200} height={1600 + WEEK.bottom} fill="#A8DCEB" />
      <rect x={-1600} y={WEEK.bottom - 0.5} width={3200} height={900} fill="#EBC48E" />
      {days.map((name, day) => (
        <g key={name} transform={`translate(${(day - 1) * (SHEET.width + SHEET.gap)} ${-high}) rotate(${[-0.8, 0.5, -0.4][day]})`}>
          <Cut at={[[-82, 0], [82, -1], [81, high], [-82, high - 1]]} fill="#FFFFFF" bulge={0} />
          <Cut at={[[-82, 0], [82, -1], [82, 31], [-82, 32]]} fill={CLOTH.nila[0]} bulge={0} />
          {/* Di soal pilih kalimat adegannya paling pendek, dan hurufnya tetap 16 px di layar 375x667. */}
          <text y={24} textAnchor="middle" fontSize={27.5} fontWeight={800} className="font-atkinson" fill="#FFFFFF">
            {name}
          </text>
          <svg
            x={-PANEL.width / 2}
            y={SHEET.head}
            width={PANEL.width}
            height={PANEL.height}
            viewBox={`${-wide / 2} ${FRAME.bottom - tall} ${wide} ${tall}`}
          >
            <Stage scene={scene} moment={moment} day={day} />
          </svg>
        </g>
      ))}
    </>
  );
}

/** Tepi putih foto cetak, dan jarak tali di atasnya. */
const PRINT = { edge: 12, foot: 24, pin: 30, air: 12 } as const;

/** Sudah lewat: panggungnya ada di foto yang dijepit di tali. */
function Print({ scene, moment }: { scene: SceneData; moment: SceneMoment }) {
  const top = frameTop(scene);
  const side = FRAME.width / 2 + PRINT.edge;
  const above = top - PRINT.edge;
  const below = FRAME.bottom + PRINT.foot;
  return (
    <>
      <rect x={-1600} y={-1600} width={3200} height={1600 + below + PRINT.air} fill="#F8CB9B" />
      <rect x={-1600} y={below + PRINT.air - 0.5} width={3200} height={900} fill="#EBC48E" />
      {/* Di HP mendatar teks ada di sebelah foto, jadi talinya tidak boleh sampai ke sana. */}
      <g className="datar:hidden">
        <Rod a={[-1600, above + 3]} b={[1600, above + 3]} w={4} fill="#8A5230" />
      </g>
      <g className="hidden datar:inline">
        <Rod a={[-side - 10, above + 3]} b={[side + 10, above + 3]} w={4} fill="#8A5230" />
      </g>
      <g transform={`rotate(-0.8 0 ${above})`}>
        <Cut at={[[-side, above], [side, above + 1], [side - 1, below], [-side + 1, below - 1]]} fill="#FFFFFF" bulge={0} />
        <svg
          x={-FRAME.width / 2}
          y={top}
          width={FRAME.width}
          height={FRAME.bottom - top}
          viewBox={`${-FRAME.width / 2} ${top} ${FRAME.width} ${FRAME.bottom - top}`}
        >
          <Stage scene={scene} moment={moment} />
        </svg>
      </g>
      {[-118, 118].map((x) => (
        <g key={x} transform={`translate(${x} ${above})`}>
          <Cut at={[[-8, -18], [8, -18], [6, 20], [-6, 20]]} fill="#D9B45F" bulge={0} />
          <Cut at={[[2, -18], [8, -18], [6, 20], [2, 20]]} fill="#BD9747" bulge={0} />
        </g>
      ))}
    </>
  );
}

/** Satu adegan. Mengisi wadahnya: pemain selalu utuh. Tempatnya meluber ke luar, jadi yang memakai harus memotongnya. */
export function Scene({ scene, moment, label, still, children }: SceneProps) {
  const { i18n } = useTranslation();
  const days = dayNames(i18n.language);
  // Yang tidak melihat gambarnya juga tahu kegiatannya berulang.
  const habit = scene.habit && !still;
  const title = habit && moment === 'benar' && label ? `${days.join(', ')}: ${label}` : label;
  const top = frameTop(scene);
  const view = habit
    ? `${WEEK.left} ${WEEK.top} ${WEEK.width} ${WEEK.bottom - WEEK.top}`
    : scene.past
      ? `${-FRAME.width / 2 - PRINT.edge - 8} ${top - PRINT.edge - PRINT.pin} ${FRAME.width + 2 * PRINT.edge + 16} ${FRAME.bottom + PRINT.foot + PRINT.air - top + PRINT.edge + PRINT.pin}`
      : `${-FRAME.width / 2} ${top} ${FRAME.width} ${FRAME.bottom - top}`;
  return (
    <div className="h-full w-full">
      <svg role="img" aria-label={title} viewBox={view} preserveAspectRatio="xMidYMax meet" className="block h-full w-full overflow-visible">
        {habit ? <Calendar scene={scene} moment={moment} days={days} /> : scene.past ? <Print scene={scene} moment={moment} /> : <Stage scene={scene} moment={moment} still={still} />}
        {children}
      </svg>
    </div>
  );
}
