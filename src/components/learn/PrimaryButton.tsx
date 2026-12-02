import type { ReactNode } from 'react';

type Tone = 'go' | 'retry' | 'wrong';

const toneClass: Record<Tone, string> = {
  go: 'bg-duo-green-dark border-duo-green-ink hover:bg-duo-green-deep',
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
      className={`btn !min-h-[60px] w-full border-b-[5px] px-6 text-[19px] tracking-wider text-white ${toneClass[tone]}`}
    >
      {children}
    </button>
  );
}

/** Kaki layar berisi aksi utama. */
export function ActionBar({ children }: { children: ReactNode }) {
  return (
    <footer className="border-t-2 border-surface-border bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
      <div className="mx-auto w-full max-w-[560px]">{children}</div>
    </footer>
  );
}
