import type { KeyboardEvent, ReactNode } from 'react';
import { Check } from 'lucide-react';

interface ChoiceGroupProps<T extends string | number> {
  /** Nama kelompok untuk pembaca layar: id elemen judul. */
  labelledBy: string;
  options: readonly { value: T; label: ReactNode; sub?: ReactNode; lang?: string }[];
  value: T | null;
  onChange: (value: T) => void;
}

const CUTS = ['guntingan-1', 'guntingan-2', 'guntingan-3'];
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
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={option.value === tabStop ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={`kertas ${CUTS[index % CUTS.length]} flex min-h-[72px] w-full items-center gap-3 px-5 py-3 text-left ${
              selected ? 'text-kapur [--kertas:theme(colors.nila)]' : '[--kertas:theme(colors.siang/45%)]'
            }`}
          >
            <span className="flex min-w-0 flex-1 flex-col">
              <span lang={option.lang} className="text-xl font-extrabold leading-tight">
                {option.label}
              </span>
              {option.sub && <span className="text-lg">{option.sub}</span>}
            </span>
            <Check aria-hidden="true" className={`h-7 w-7 shrink-0 ${selected ? '' : 'invisible'}`} strokeWidth={3.4} />
          </button>
        );
      })}
    </div>
  );
}
