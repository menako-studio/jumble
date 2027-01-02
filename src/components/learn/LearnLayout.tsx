import type { ReactNode } from 'react';
import { Link, NavLink, useSearchParams } from 'react-router-dom';
import { Home, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { openOnce, useSheetClose } from '../map/openOnce.ts';
import { DailyInvite, TodayBar, TodayPanel } from '../map/TodayPanel.tsx';
import { ProfileModal } from '../profile/ProfileModal';

const navItem =
  'kertas guntingan-1 flex min-h-14 min-w-0 flex-1 flex-wrap items-center justify-center gap-x-2.5 px-3 text-lg lg:min-h-[60px] lg:flex-none lg:flex-nowrap lg:justify-start lg:text-xl';
const navIdle = 'font-semibold [--kertas:transparent]';
const navCurrent = 'font-extrabold [--kertas:theme(colors.siang)]';

/**
 * Kerangka halaman belajar. Di ponsel: bar atas dan menu di dasar layar.
 * Mulai `lg`: menu di kiri, peta di tengah, hari ini dan daftar topik di kanan.
 */
export function LearnLayout({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  // Profil hidup di alamat, supaya tombol kembali di HP menutupnya.
  const [params] = useSearchParams();
  const profileOpen = params.has('profil');
  const closeProfile = useSheetClose(profileOpen ? 'profil' : undefined);

  return (
    <div className="sesi min-h-dvh bg-kapur font-atkinson text-nila">
      <div className="mx-auto max-w-[1400px] lg:grid lg:grid-cols-[212px_minmax(0,1fr)_316px]">
        <div
          className="fixed inset-x-0 bottom-0 z-30 bg-kapur px-4 pb-[max(0.25rem,env(safe-area-inset-bottom))] pt-1
                     lg:sticky lg:inset-auto lg:top-0 lg:h-dvh lg:px-4 lg:py-6"
        >
          <span className="hidden px-3 pb-5 text-4xl font-extrabold lg:block">Jumble</span>
          <nav aria-label={t('learn.nav.label')} className="flex gap-3 lg:flex-col lg:gap-2">
            <NavLink to="/lessons" className={({ isActive }) => `${navItem} ${isActive ? navCurrent : navIdle}`}>
              <Home aria-hidden="true" className="h-6 w-6 shrink-0" strokeWidth={2.6} />
              {t('learn.nav.learn')}
            </NavLink>
            <Link
              to="/lessons?profil=1"
              state={{ fromMap: true }}
              onClick={openOnce}
              aria-haspopup="dialog"
              className={`${navItem} ${navIdle}`}
            >
              <User aria-hidden="true" className="h-6 w-6 shrink-0" strokeWidth={2.6} />
              {t('learn.nav.profile')}
            </Link>
          </nav>
        </div>

        <div className="min-w-0">
          {/* Menempel hanya kalau layarnya cukup tinggi untuk ukuran huruf pilihan pengguna. */}
          <header className="z-20 flex flex-wrap items-center gap-x-5 gap-y-1 bg-kapur px-4 py-3 lg:hidden [@media(min-height:32em)]:sticky [@media(min-height:32em)]:top-0">
            <span className="text-2xl font-extrabold">Jumble</span>
            <TodayBar />
            <DailyInvite />
          </header>
          <main className="pb-[4.5rem] lg:pb-0 [&_a]:scroll-my-24 [&_button]:scroll-my-24 [@media(min-height:32em)]:max-lg:[&_a]:scroll-mt-64 [@media(min-height:32em)]:max-lg:[&_button]:scroll-mt-64">{children}</main>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-0 max-h-dvh overflow-y-auto [scrollbar-width:thin]">
            <TodayPanel />
          </div>
        </aside>
      </div>

      <ProfileModal isOpen={profileOpen} onClose={closeProfile} />
    </div>
  );
}
