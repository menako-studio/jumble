import type { KeyboardEvent, ReactNode } from 'react';
import { Check } from 'lucide-react';

interface ChoiceGroupProps<T extends string | number> {
  /** Nama kelompok untuk pembaca layar: id elemen judul. */
  labelledBy: string;
  options: readonly { value: T; label: ReactNode; sub?: ReactNode; lang?: string }[];
  value: T | null;
  onChange: (value: T) => void;
}

const KEY_STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** Pilihan tunggal berupa kartu besar. Panah berpindah pilihan, seperti tombol radio. */
export function ChoiceGroup<T extends string | number>({ labelledBy, options, value, onChange }: ChoiceGroupProps<T>) {
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = KEY_STEP[e.key];
    if (!step) return;
    e.preventDefault();
    const at = options.findIndex((o) => o.value === value);
    const next = (Math.max(at, step > 0 ? -1 : 0) + step + options.length) % options.length;
    onChange(options[next].value);
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  };
  // Tanpa pilihan, kartu pertama yang menerima Tab.
  const tabStop = options.some((o) => o.value === value) ? value : options[0]?.value;

  return (
    <div role="radiogroup" aria-labelledby={labelledBy} onKeyDown={onKeyDown} className="flex w-full flex-col gap-3">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={option.value === tabStop ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={`flex min-h-[72px] w-full items-center gap-3 rounded-2xl border-2 border-b-4 px-5 py-3 text-left ${
              selected ? 'border-duo-blue bg-sky-50 text-sky-900' : 'border-surface-border bg-white text-ink-900 hover:bg-slate-50'
            }`}
          >
            <span className="flex min-w-0 flex-1 flex-col">
              <span lang={option.lang} className="text-xl font-black leading-tight">
                {option.label}
              </span>
              {option.sub && <span className="text-base font-bold text-ink-500">{option.sub}</span>}
            </span>
            <span
              aria-hidden="true"
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                selected ? 'border-duo-blue bg-duo-blue text-white' : 'border-surface-border bg-white text-transparent'
              }`}
            >
              <Check className="h-5 w-5" strokeWidth={3.2} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
