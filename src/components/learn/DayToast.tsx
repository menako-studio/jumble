import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const VISIBLE_MS = 3000;

/** Ucapan singkat sekali sehari, di kanan atas di bawah header sesi. Hilang sendiri. */
export function DayToast() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div role="status" className="pointer-events-none fixed right-3 top-[68px] z-30">
      {visible && (
        <p className="flex items-center gap-2 rounded-2xl border-2 border-duo-yellow-shadow bg-white px-4 py-2.5 text-[15px] font-black text-ink-900 shadow-sm motion-safe:animate-[toast-in_180ms_ease-out]">
          <Sparkles aria-hidden="true" className="h-5 w-5 text-duo-yellow-shadow" strokeWidth={2.6} />
          {t('learn.toast.day')}
        </p>
      )}
    </div>
  );
}
