import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Onboarding } from '../components/learn/Onboarding';
import { useAuth } from '../context/AuthContext';
import { answeredIntro } from '../learn/progress.ts';
import { readLearnState } from '../learn/storage.ts';

/**
 * Layar pertama untuk pengguna baru: coba dulu atau akun, lalu pertanyaan awal.
 * Yang sudah menjawab atau sudah masuk langsung ke peta. Akun yang baru dibuat membawa
 * `state.orientation` dan mulai dari pilihan bahasa.
 */
export function HomePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const orientation = location.state?.orientation === true;
  // Dibaca sekali: target yang baru dipilih tidak boleh melompati layar sesudahnya.
  const [answered] = useState(() => answeredIntro(readLearnState()));

  if (answered || (!orientation && !user.isGuest)) return <Navigate to="/lessons" replace />;

  return <Onboarding startStep={orientation ? 1 : 0} onDone={() => navigate('/lessons', { replace: true })} />;
}
