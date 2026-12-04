import type { ReactNode } from 'react';

/** `read` untuk layar yang hanya dibaca; warna lain hanya di alur menjawab. */
type Tone = 'go' | 'read' | 'retry' | 'wrong';

const toneClass: Record<Tone, string> = {
  go: 'bg-duo-green-dark border-duo-green-ink hover:bg-duo-green-deep',
  read: 'bg-slate-800 border-slate-950 hover:bg-slate-700',
  retry: 'bg-amber-700 border-amber-900 hover:bg-amber-800',
  wrong: 'bg-duo-red-shadow border-red-800 hover:bg-red-700',
};

interface PrimaryButtonProps {
  children: ReactNode;
  onClick: () => void;
  tone?: Tone;
  disabled?: boolean;
  autoFocus?: boolean;
}

/** Satu-satunya aksi utama di sebuah layar: lebar penuh, tinggi 60 px. */
export function PrimaryButton({ children, onClick, tone = 'go', disabled, autoFocus }: PrimaryButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      autoFocus={autoFocus}
      className={`btn !min-h-[60px] w-full border-b-[5px] px-6 text-[19px] tracking-wider text-white disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-600 disabled:opacity-100 ${toneClass[tone]}`}
    >
      {children}
    </button>
  );
}

/** Kaki layar berisi aksi utama. */
export function ActionBar({ children }: { children: ReactNode }) {
  return (
    <footer className="border-t-2 border-surface-border bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-2">{children}</div>
    </footer>
  );
}
