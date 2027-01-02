import { useTranslation } from 'react-i18next';

export interface BoardPart {
  /** `null`: tempat kosong yang menunggu kata. */
  text: string | null;
  /** Kata yang sedang dipelajari. Garisnya sama dengan garis di tempat kosong. */
  mark?: boolean;
  /** Tempat kosong untuk satu kalimat penuh. */
  wide?: boolean;
}

const line = 'border-b-4 border-current';

/** Kalimat Inggris di papan. */
export function SentenceBoard({ parts }: { parts: BoardPart[] }) {
  const { t, i18n } = useTranslation();
  return (
    <p lang="en" className="text-[1.75rem] font-extrabold leading-[1.35]">
      {parts.map(({ text, mark, wide }, i) =>
        text === null ? (
          <span key={i} className={`relative top-1 inline-block h-[1.1em] ${wide ? 'w-64 max-w-full' : 'w-20'} align-text-bottom ${line}`}>
            <span lang={i18n.language} className="sr-only">{t('learn.q.blank')}</span>
          </span>
        ) : (
          <span key={i} className={mark ? line : undefined}>
            {text}
          </span>
        ),
      )}
    </p>
  );
}
