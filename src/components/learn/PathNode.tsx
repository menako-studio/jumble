import type { Ref } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Check, Lock, Pencil, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { NodeStatus, Stage } from '../../learn/progress.ts';

interface PathNodeProps {
  unitId: string;
  stage: Stage;
  status: NodeStatus;
  /** Unit ini sudah punya tahap selesai, jadi labelnya "Lanjut", bukan "Mulai". */
  continuing: boolean;
  /** Geser kiri atau kanan supaya jalur berkelok. */
  shift: 'none' | 'left' | 'right';
  /** Diisi untuk titik aktif, supaya jalur bisa menggulirnya ke tengah layar. */
  activeRef?: Ref<HTMLAnchorElement>;
}

const stageIcon = { learn: BookOpen, practice: Pencil, quiz: Trophy } as const;

const shiftClass = {
  none: '',
  left: '-translate-x-14 lg:-translate-x-[52px]',
  right: 'translate-x-14 lg:translate-x-[52px]',
} as const;

const circle =
  'flex h-[66px] w-[76px] items-center justify-center rounded-full border-b-[7px] lg:h-[60px] lg:w-[68px] lg:border-b-[6px]';
const pressable = 'motion-safe:transition-transform motion-safe:group-active:translate-y-0.5';
const column = 'flex flex-col items-center gap-1.5';
const caption = 'text-base font-black lg:text-[15px]';

export function PathNode({ unitId, stage, status, continuing, shift, activeRef }: PathNodeProps) {
  const { t } = useTranslation();
  const name = t(`learn.stage.${stage}`);
  const to = `/play/${unitId}?stage=${stage}`;

  if (status === 'locked') {
    return (
      <div className={`${column} ${shiftClass[shift]}`}>
        <span aria-hidden="true" className={`${circle} border-slate-300 bg-slate-200 text-ink-500`}>
          <Lock className="h-[26px] w-[26px] lg:h-6 lg:w-6" strokeWidth={2.4} />
        </span>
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
        <span
          aria-hidden="true"
          className={`${circle} ${pressable} border-duo-yellow-shadow bg-duo-yellow text-yellow-950`}
        >
          <Check className="h-8 w-8 lg:h-7 lg:w-7" strokeWidth={3.2} />
        </span>
        <span className={`${caption} text-ink-900`}>{name}</span>
      </Link>
    );
  }

  const Icon = stageIcon[stage];
  return (
    <Link ref={activeRef} to={to} className={`group ${column} ${shiftClass[shift]}`}>
      <span className="flex flex-col items-center">
        <span className="rounded-xl border-2 border-surface-border bg-white px-4 py-2 text-[15px] font-black uppercase tracking-wider text-duo-green-ink">
          {t(continuing ? 'learn.path.continue' : 'learn.path.start')}
        </span>
        <span
          aria-hidden="true"
          className="-mt-[7px] h-3 w-3 rotate-45 border-b-2 border-r-2 border-surface-border bg-white"
        />
      </span>
      <span
        aria-hidden="true"
        className={`${circle} ${pressable} border-duo-green-ink bg-duo-green-dark text-white`}
      >
        <Icon className="h-8 w-8 lg:h-[30px] lg:w-[30px]" strokeWidth={2.6} />
      </span>
      <span className={`${caption} text-ink-900`}>{name}</span>
    </Link>
  );
}
