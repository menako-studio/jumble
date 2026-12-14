import { useState } from 'react';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ProfileModal } from '../profile/ProfileModal';
import { DailyGoalRow } from './ProgressCards';
import { StatsChips } from './StatsChips';

interface LearnLayoutProps {
  children: ReactNode;
  /** Isi panel kanan. Hanya tampil mulai lebar `lg`. */
  aside?: ReactNode;
}

const navItem =
  'flex min-h-[60px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl border-2 text-sm font-black uppercase tracking-wider ' +
  'lg:min-h-14 lg:flex-none lg:flex-row lg:justify-start lg:gap-4 lg:px-3.5 lg:text-base';
const navIdle = 'border-transparent bg-white text-ink-500 hover:bg-surface-canvas';
const navCurrent = 'border-duo-blue-light bg-sky-50 text-sky-800';

/**
 * Kerangka halaman belajar. Di ponsel: bar atas dan menu di dasar layar.
 * Mulai `lg`: menu di kiri, isi di tengah, panel kemajuan di kanan.
 */
export function LearnLayout({ children, aside }: LearnLayoutProps) {
  const { t } = useTranslation();
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-surface-canvas font-nunito text-ink-900 lg:flex">
      <div
        className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-surface-border bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2
                   lg:sticky lg:inset-auto lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:gap-7 lg:border-r-2 lg:border-t-0 lg:px-4 lg:py-7"
      >
        <span className="hidden px-3 text-3xl font-black tracking-tight lg:block">Jumble</span>
        <nav aria-label={t('learn.nav.label')} className="flex gap-2 lg:flex-col">
          <NavLink
            to="/lessons"
            className={({ isActive }) => `${navItem} ${isActive ? navCurrent : navIdle}`}
          >
            <Home aria-hidden="true" className="h-[26px] w-[26px]" strokeWidth={2.4} />
            <span>{t('learn.nav.learn')}</span>
          </NavLink>
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            className={`${navItem} ${profileOpen ? navCurrent : navIdle}`}
          >
            <User aria-hidden="true" className="h-[26px] w-[26px]" strokeWidth={2.4} />
            <span>{t('learn.nav.profile')}</span>
          </button>
        </nav>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex flex-col gap-2 border-b-2 border-surface-border bg-white px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <span className="flex-1 text-2xl font-black tracking-tight">Jumble</span>
            <StatsChips />
          </div>
          <DailyGoalRow />
        </header>

        <div className="flex flex-1 justify-center gap-6 px-4 pb-28 pt-4 lg:gap-14 lg:p-6">
          <main className="w-full max-w-[560px]">{children}</main>
          {aside && (
            <aside className="hidden w-[340px] shrink-0 lg:block">
              <div className="sticky top-6 flex max-h-[calc(100dvh-3rem)] flex-col gap-5 overflow-y-auto p-0.5 [scrollbar-width:thin]">{aside}</div>
            </aside>
          )}
        </div>
      </div>

      <ProfileModal isOpen={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  );
}
