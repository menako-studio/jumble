import type { ReactNode, Ref } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Check, Lock, Pencil, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { NodeStatus, Stage } from '../../learn/progress.ts';
import { NODE_TRIGGER } from './NodeSheet';

interface PathNodeProps {
  unitId: string;
  stage: Stage;
  status: NodeStatus;
  /** Unit ini sudah punya tahap selesai, jadi labelnya "Lanjut", bukan "Mulai". */
  continuing: boolean;
  /** Geser kiri atau kanan supaya jalur berkelok. */
  shift: 'none' | 'left' | 'right';
  /** Diisi untuk titik aktif, supaya jalur bisa menggulirnya ke tengah layar dan mengembalikan fokus. */
  activeRef?: Ref<HTMLButtonElement>;
  /** Titik aktif: lembar bawahnya sedang terbuka. */
  open?: boolean;
  /** Titik aktif: buka atau tutup lembar bawah. */
  onToggle?: () => void;
}

const stageIcon = { learn: BookOpen, practice: Pencil, quiz: Trophy } as const;

const shiftClass = {
  none: '',
  left: '-translate-x-14 lg:-translate-x-[52px]',
  right: 'translate-x-14 lg:translate-x-[52px]',
} as const;

const circle =
  'flex h-[66px] w-[76px] items-center justify-center rounded-full border-b-[7px] lg:h-[60px] lg:w-[68px] lg:border-b-[6px]';

// Lencana bergerigi untuk titik Kuis: bintang 12 titik, lapis bawah digeser 6 px sebagai "tebal".
const BADGE_POINTS = Array.from({ length: 24 }, (_, i) => {
  const angle = (i * Math.PI) / 12 - Math.PI / 2;
  const reach = i % 2 === 0 ? 1 : 0.86;
  const x = 38 + 36 * reach * Math.cos(angle);
  const y = 33 + 31 * reach * Math.sin(angle);
  return `${x.toFixed(1)},${y.toFixed(1)}`;
}).join(' ');

const badgeTone = {
  locked: { top: 'fill-slate-200 stroke-slate-200', base: 'fill-slate-300 stroke-slate-300' },
  active: { top: 'fill-duo-green-dark stroke-duo-green-dark', base: 'fill-duo-green-ink stroke-duo-green-ink' },
  done: { top: 'fill-duo-yellow stroke-duo-yellow', base: 'fill-duo-yellow-shadow stroke-duo-yellow-shadow' },
} as const;

function Badge({ status, className, children }: { status: NodeStatus; className: string; children: ReactNode }) {
  const tone = badgeTone[status];
  return (
    <span
      aria-hidden="true"
      className={`relative flex h-[72px] w-[76px] items-center justify-center pb-1.5 lg:h-16 lg:w-[68px] ${className}`}
    >
      <svg viewBox="0 0 76 72" className="absolute inset-0 h-full w-full" strokeWidth={4} strokeLinejoin="round">
        <polygon points={BADGE_POINTS} transform="translate(0 6)" className={tone.base} />
        <polygon points={BADGE_POINTS} className={tone.top} />
      </svg>
      <span className="relative flex">{children}</span>
    </span>
  );
}

const pressable = 'motion-safe:transition-transform motion-safe:group-active:translate-y-0.5';
const column = 'flex flex-col items-center gap-1.5';
const caption = 'text-base font-black lg:text-[15px]';

export function PathNode({ unitId, stage, status, continuing, shift, activeRef, open = false, onToggle }: PathNodeProps) {
  const { t } = useTranslation();
  const name = t(`learn.stage.${stage}`);
  const to = `/play/${unitId}?stage=${stage}`;

  if (status === 'locked') {
    return (
      <div className={`${column} ${shiftClass[shift]}`}>
        {stage === 'quiz' ? (
          <Badge status="locked" className="text-ink-500">
            <Lock className="h-[26px] w-[26px] lg:h-6 lg:w-6" strokeWidth={2.4} />
          </Badge>
        ) : (
          <span aria-hidden="true" className={`${circle} border-slate-300 bg-slate-200 text-ink-500`}>
            <Lock className="h-[26px] w-[26px] lg:h-6 lg:w-6" strokeWidth={2.4} />
          </span>
        )}
        <span className={`${caption} text-ink-500`}>{name}</span>
        <span className="sr-only">{t('learn.path.locked')}</span>
      </div>
    );
  }

  if (status === 'done') {
    return (
      <Link
        to={to}
        aria-label={t('learn.path.done', { stage: name })}
        className={`group ${column} ${shiftClass[shift]}`}
      >
        {stage === 'quiz' ? (
          <Badge status="done" className={`${pressable} text-yellow-950`}>
            <Check className="h-8 w-8 lg:h-7 lg:w-7" strokeWidth={3.2} />
          </Badge>
        ) : (
          <span
            aria-hidden="true"
            className={`${circle} ${pressable} border-duo-yellow-shadow bg-duo-yellow text-yellow-950`}
          >
            <Check className="h-8 w-8 lg:h-7 lg:w-7" strokeWidth={3.2} />
          </span>
        )}
        <span className={`${caption} text-ink-900`}>{name}</span>
      </Link>
    );
  }

  const Icon = stageIcon[stage];
  return (
    <button
      ref={activeRef}
      type="button"
      onClick={onToggle}
      aria-haspopup="dialog"
      aria-expanded={open}
      {...{ [NODE_TRIGGER]: '' }}
      className={`group ${column} ${shiftClass[shift]}`}
    >
      <span className="flex flex-col items-center">
        <span className="rounded-xl border-2 border-surface-border bg-white px-4 py-2 text-[15px] font-black uppercase tracking-wider text-duo-green-ink">
          {t(continuing ? 'learn.path.continue' : 'learn.path.start')}
        </span>
        <span
          aria-hidden="true"
          className="-mt-[7px] h-3 w-3 rotate-45 border-b-2 border-r-2 border-surface-border bg-white"
        />
      </span>
      {stage === 'quiz' ? (
        <Badge status="active" className={`${pressable} text-white`}>
          <Icon className="h-8 w-8 lg:h-[30px] lg:w-[30px]" strokeWidth={2.6} />
        </Badge>
      ) : (
        <span
          aria-hidden="true"
          className={`${circle} ${pressable} border-duo-green-ink bg-duo-green-dark text-white`}
        >
          <Icon className="h-8 w-8 lg:h-[30px] lg:w-[30px]" strokeWidth={2.6} />
        </span>
      )}
      <span className={`${caption} text-ink-900`}>{name}</span>
    </button>
  );
}
