import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ActionBar, PrimaryButton } from '../components/learn/PrimaryButton';
import { ProfileModal } from '../components/profile/ProfileModal';
import { hasStarted } from '../learn/progress.ts';
import { useLearnState } from '../learn/storage.ts';

const tile =
  'inline-flex min-h-16 items-center justify-center rounded-[18px] border-2 border-b-[5px] px-[22px] text-[26px] font-black';

/** Layar pertama untuk pengguna baru: satu kalimat, satu tombol. Yang sudah mulai langsung ke peta. */
export function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const state = useLearnState();
  const [profileOpen, setProfileOpen] = useState(false);

  if (hasStarted(state)) return <Navigate to="/lessons" replace />;

  return (
    <div className="flex h-dvh flex-col bg-surface-canvas font-nunito text-ink-900">
      <header className="mx-auto flex w-full max-w-[560px] items-center justify-between px-4 py-3.5">
        <span className="text-[26px] font-black tracking-tight">Jumble</span>
        <button
          type="button"
          onClick={() => setProfileOpen(true)}
          aria-label={t('learn.nav.profile')}
          className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-surface-border bg-white text-ink-500 hover:bg-slate-100"
        >
          <User aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2.4} />
        </button>
      </header>

      <main className="flex min-h-0 flex-1 flex-col items-center justify-center gap-10 px-6">
        <div aria-hidden="true" lang="en" className="flex flex-col items-center gap-3.5">
          <div className="flex gap-2.5">
            <span className={`${tile} border-surface-border bg-white text-ink-900`}>I</span>
            <span className={`${tile} border-duo-blue bg-sky-50 text-sky-800`}>am</span>
            <span className={`${tile} border-surface-border bg-white text-ink-900`}>happy</span>
          </div>
          <div className="h-1.5 w-[236px] rounded-full bg-slate-200" />
        </div>
        <h1 className="max-w-[440px] text-center text-[30px] font-black leading-tight">{t('learn.start.tagline')}</h1>
      </main>

      <ActionBar>
        <PrimaryButton onClick={() => navigate('/lessons')} autoFocus>
          {t('learn.start.cta')}
        </PrimaryButton>
      </ActionBar>

      <ProfileModal isOpen={profileOpen} onClose={() => setProfileOpen(false)} />
    </div>
  );
}
