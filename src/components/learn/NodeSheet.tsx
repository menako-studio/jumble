import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Stage } from '../../learn/progress.ts';

interface NodeSheetProps {
  unitId: string;
  stage: Stage;
  /** Unit ini sudah punya tahap selesai, jadi tombolnya "Lanjut", bukan "Mulai". */
  continuing: boolean;
  onClose: () => void;
}

/** Atribut penanda titik aktif di peta, supaya ketukan padanya tidak dihitung "di luar lembar". */
export const NODE_TRIGGER = 'data-node-trigger';

/**
 * Lembar kecil dari titik aktif di peta: nama tahap, satu kalimat, dan tombol untuk masuk.
 * Menempel di dasar kolom tengah, di atas bar tab ponsel. Escape atau ketuk di luar menutupnya.
 */
export function NodeSheet({ unitId, stage, continuing, onClose }: NodeSheetProps) {
  const { t } = useTranslation();
  const panelRef = useRef<HTMLDivElement>(null);
  const goRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    goRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target || panelRef.current?.contains(target) || target.closest(`[${NODE_TRIGGER}]`)) return;
      onClose();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [onClose]);

  const name = t(`learn.stage.${stage}`);

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label={name}
      className="sticky bottom-[calc(78px+max(1rem,env(safe-area-inset-bottom)))] z-10 flex flex-col gap-3 rounded-3xl border-2 border-b-[5px] border-surface-border bg-white p-4 motion-safe:animate-[sheet-in_180ms_ease-out] lg:bottom-6"
    >
      <div className="flex items-start gap-3">
        <p className="flex flex-1 flex-col">
          <span className="text-xl font-black leading-tight">{name}</span>
          <span className="text-base font-bold text-ink-500">{t(`learn.sheet.${stage}`)}</span>
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('learn.sheet.close')}
          className="-mr-1 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-500 hover:bg-surface-canvas"
        >
          <X aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2.6} />
        </button>
      </div>
      <Link
        ref={goRef}
        to={`/play/${unitId}?stage=${stage}`}
        className="btn !min-h-[60px] w-full border-b-[5px] border-duo-green-ink bg-duo-green-dark px-6 text-[19px] tracking-wider text-white hover:bg-duo-green-deep"
      >
        {t(continuing ? 'learn.path.continue' : 'learn.path.start')}
      </Link>
    </div>
  );
}
