import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

/** Lebar isi, sama dengan kolom sesi. */
export const column = 'mx-auto w-full max-w-[560px] px-4';

export function BackButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="grid h-14 w-14 shrink-0 place-items-center [outline-offset:-3px]">
      <ArrowLeft aria-hidden="true" className="h-7 w-7" strokeWidth={3.4} />
    </button>
  );
}

/** Kerangka layar di luar sesi: satu layar penuh, bergulir hanya kalau isinya tidak muat. */
export function PaperPage({ tone, children }: { tone: string; children: ReactNode }) {
  return (
    <main className={`sesi h-dvh overflow-y-auto overflow-x-hidden font-atkinson font-medium text-nila ${tone}`}>
      {/* Latar adegan meluber sampai ke tepi layar dan dipotong di sini. */}
      <div className="relative flex min-h-full flex-col overflow-hidden">{children}</div>
    </main>
  );
}
