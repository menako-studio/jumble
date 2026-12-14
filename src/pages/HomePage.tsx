import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Onboarding } from '../components/learn/Onboarding';
import { useAuth } from '../context/AuthContext';
import { hasStarted } from '../learn/progress.ts';
import { useLearnState } from '../learn/storage.ts';

/**
 * Layar pertama untuk pengguna baru: pilih akun atau coba dulu, lalu orientasi singkat.
 * Yang sudah mulai atau sudah masuk langsung ke peta. Akun yang baru dibuat membawa
 * `state.orientation` dan mulai dari pilihan bahasa.
 */
export function HomePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = useLearnState();
  const { user } = useAuth();
  const orientation = location.state?.orientation === true;

  if (!orientation && (hasStarted(state) || !user.isGuest)) return <Navigate to="/lessons" replace />;

  return <Onboarding startStep={orientation ? 1 : 0} onDone={() => navigate('/lessons', { replace: true })} />;
}
