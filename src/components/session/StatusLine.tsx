import { Check } from 'lucide-react';
import { EnText } from './EnText.tsx';

interface StatusLineProps {
  right: boolean;
  /** Umpan balik, dibacakan pembaca layar. */
  status: string;
  /** Tampil selama belum ada umpan balik. */
  instruction: string;
  /** Di atas nila. */
  dark?: boolean;
}

export function StatusLine({ right, status, instruction, dark }: StatusLineProps) {
  return (
    <div className="min-h-[52px] text-lg leading-snug">
      <p
        role="status"
        className={right ? `flex items-center gap-2 text-2xl font-extrabold ${dark ? 'text-daun-muda' : 'text-daun'}` : undefined}
      >
        {right && <Check aria-hidden="true" className="h-6 w-6 shrink-0" strokeWidth={4} />}
        {status && (
          <span>
            <EnText text={status} />
          </span>
        )}
      </p>
      {!status && <p>{instruction}</p>}
    </div>
  );
}
