import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const CURTAIN_MS = 700;
const FOLD = 52;
/** Lebih panjang dari layar mana pun. */
const DROP = 2400;

interface CurtainProps {
  open: boolean;
  /** Dipasang saat sudah terbuka: mulai tertutup, lalu membuka sekali. */
  reveal?: boolean;
}

/** Tirai kertas lipat dari atas layar sampai sedikit di bawah meja kata, supaya tidak ada celah di antaranya. Kalau terbuka, lipatannya merapat ke tepi. */
export function Curtain({ open, reveal }: CurtainProps) {
  const reduced = useReducedMotion();
  const id = useId();
  return (
    <div aria-hidden="true" className="absolute inset-x-0 -bottom-1 -top-14">
      {(['left', 'right'] as const).map((side) => (
        <motion.div
          key={side}
          className={`absolute inset-y-0 w-1/2 ${side === 'left' ? 'left-0 origin-left' : 'right-0 origin-right'}`}
          initial={reveal && !reduced ? { scaleX: 1 } : false}
          animate={{ scaleX: open ? 0.04 : 1 }}
          transition={{ duration: reduced ? 0 : CURTAIN_MS / 1000, ease: [0.5, 0, 0.2, 1] }}
        >
          <svg className={`block h-full w-full ${side === 'right' ? '-scale-x-100' : ''}`}>
            <pattern id={`${id}${side}`} width={FOLD} height={DROP} patternUnits="userSpaceOnUse">
              <path d={`M0,0H${FOLD}V${DROP}H0Z`} fill="#2F4586" />
              <path d={`M${FOLD * 0.52},0H${FOLD}V${DROP}H${FOLD * 0.4}Z`} fill="#273A75" />
            </pattern>
            <rect width="100%" height="100%" fill={`url(#${id}${side})`} />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
