interface PaperBarProps {
  label: string;
  done: number;
  total: number;
}

/** Satu ruas kertas untuk tiap langkah. Warnanya ikut teks di sekitarnya. */
export function PaperBar({ label, done, total }: PaperBarProps) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuenow={done}
      aria-valuemax={total}
      className="flex flex-1 gap-1.5"
    >
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-3 flex-1 [clip-path:polygon(0_1px,100%_0,calc(100%-2px)_100%,2px_calc(100%-1px))] bg-current ${i < done ? '' : 'opacity-40'}`} />
      ))}
    </div>
  );
}
