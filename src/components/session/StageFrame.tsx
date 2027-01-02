import { useRef } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import type { Stage } from '../../learn/progress.ts';
import { PaperBar } from './PaperBar.tsx';

const column = 'mx-auto w-full max-w-[560px] px-4';

interface SessionBarProps {
  phase: Stage;
  done: number;
  total: number;
  /** Di kuis: tirainya terbuka, jadi bar-nya berada di atas langit. Warnanya berganti sesudah tirai lewat. */
  day?: boolean;
}

/** Keluar ke peta, dan satu ruas kertas untuk tiap langkah di bagian ini. Warnanya ikut latar. */
export function SessionBar({ phase, done, total, day }: SessionBarProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const left = useRef(false);
  // Peta ada tepat di belakang, jadi mundur saja: tombol kembali tidak menemui sesi lagi atau peta yang ganda.
  // Dari alamat langsung tidak ada apa-apa di belakang, jadi tautannya yang bekerja.
  const leave = (e: MouseEvent) => {
    if (!(window.history.state?.idx > 0)) return;
    e.preventDefault();
    if (left.current) return;
    left.current = true;
    navigate(-1);
  };
  return (
    <header
      className={`relative z-10 mx-auto flex w-full max-w-[560px] shrink-0 items-center gap-2 pr-4 ${day ? 'text-nila transition-colors delay-300 duration-200 [--cincin:theme(colors.nila)] motion-reduce:transition-none' : ''}`}
    >
      <Link to="/lessons" replace onClick={leave} aria-label={t('learn.session.exit')} className="grid h-14 w-14 shrink-0 place-items-center [outline-offset:-3px]">
        <X aria-hidden="true" className="h-7 w-7" strokeWidth={3.4} />
      </Link>
      <PaperBar label={t(`learn.stage.${phase}`)} done={done} total={total} />
    </header>
  );
}

const TABLE = { learn: '', practice: 'bg-kapur pt-3', quiz: 'bg-nila pt-3', done: 'bg-daun pt-4' };

interface StageFrameProps {
  /** Materi: adegan mengisi seluruh layar. Yang lain: adegan di atas, satu warna di bawah. */
  phase: keyof typeof TABLE;
  intro?: ReactNode;
  scene: ReactNode;
  children?: ReactNode;
  actions: ReactNode;
  /** Tiga gambar pilihan tidak boleh mengecil seperti satu adegan: di layar pendek halamannya yang bergulir. */
  tall?: boolean;
}

/** Kerangka isi sebuah langkah. Kalau layarnya pendek, adegannya yang mengecil; di HP mendatar (`datar`) ia pindah ke kiri. */
export function StageFrame({ phase, intro, scene, children, actions, tall }: StageFrameProps) {
  return (
    <div className="flex flex-1 flex-col datar:grid datar:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] datar:grid-rows-[auto_1fr]">
      {intro && <div className={`relative z-10 flex shrink-0 flex-col gap-1 pb-2 datar:col-start-2 ${column}`}>{intro}</div>}
      <div className={`relative flex-1 datar:col-start-1 datar:row-span-2 datar:row-start-1 datar:self-start ${phase === 'done' ? 'datar:h-dvh' : 'datar:h-[calc(100dvh-3.5rem)]'} ${tall ? 'min-h-[280px]' : phase === 'quiz' ? 'min-h-[96px]' : 'min-h-[120px]'}`}>
        <div className="absolute inset-0">{scene}</div>
      </div>
      <div className={`relative z-10 shrink-0 datar:col-start-2 datar:row-start-2 datar:self-end ${TABLE[phase]}`}>
        {children && <div className={column}>{children}</div>}
        <div className={`flex min-h-20 flex-wrap items-center gap-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 ${column}`}>
          {actions}
        </div>
      </div>
    </div>
  );
}
