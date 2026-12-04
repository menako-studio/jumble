import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Onboarding } from '../components/learn/Onboarding';
import { ProfileModal } from '../components/profile/ProfileModal';
import { hasStarted } from '../learn/progress.ts';
import { useLearnState } from '../learn/storage.ts';

/** Layar pertama untuk pengguna baru: orientasi singkat. Yang sudah mulai langsung ke peta. */
export function HomePage() {
  const navigate = useNavigate();
  const state = useLearnState();
  const [profileOpen, setProfileOpen] = useState(false);

  if (hasStarted(state)) return <Navigate to="/lessons" replace />;

  return (
    <>
      <Onboarding onDone={() => navigate('/lessons', { replace: true })} onOpenProfile={() => setProfileOpen(true)} />
      <ProfileModal isOpen={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  );
}
