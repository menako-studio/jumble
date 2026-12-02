import { useTranslation } from 'react-i18next';
import type { Lang } from '../../content/schema.ts';

/** Bahasa antarmuka saat ini, dipersempit ke dua bahasa yang didukung konten. */
export function useLang(): Lang {
  const { i18n } = useTranslation();
  return i18n.language === 'en' ? 'en' : 'id';
}
