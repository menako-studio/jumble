import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BackButton, PaperPage, column } from '../components/session/PaperPage.tsx';
import { primary, quiet } from '../components/session/paperStyles.ts';
import { useAuth } from '../context/AuthContext';
import { answeredIntro } from '../learn/progress.ts';
import { readLearnState } from '../learn/storage.ts';
import { authFailure, validateCredentials } from '../lib/authForm';
import type { AuthFailure, FieldError } from '../lib/authForm';
import { ACCOUNTS_ON } from '../lib/accounts.ts';

type Mode = 'signup' | 'signin' | 'check';

const input = 'min-h-14 w-full border-2 border-nila bg-kapur px-4 text-lg font-bold text-nila aria-[invalid=true]:bg-kunyit/30';
const link = `self-center justify-center text-center underline decoration-2 underline-offset-4 ${quiet}`;
const heading = 'text-[1.625rem] font-extrabold leading-tight outline-none';
/** "Belum pas" berwarna kunyit, bukan merah. */
const warning = 'guntingan-2 bg-kunyit px-4 py-2 text-lg font-bold leading-snug';

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
    </svg>
  );
}

/**
 * Buat akun, masuk, dan layar "cek email". Tamu tetap bisa belajar tanpa halaman ini.
 * Sebelum email diminta ada satu layar untuk orang tua. Itu ajakan, bukan pemeriksaan umur atau izin hukum.
 */
export function AccountPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signUpWithEmail, signInWithEmail, resendVerification, signInWithGoogle } = useAuth();

  const [mode, setMode] = useState<Mode>(location.state?.mode === 'signin' ? 'signin' : 'signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: FieldError; password?: FieldError }>({});
  const [failure, setFailure] = useState<AuthFailure | null>(null);
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);
  // Setelah daftar atau masuk, tujuan ditentukan di sini, bukan oleh pengalihan pengguna yang sudah masuk.
  const [leaving, setLeaving] = useState(false);
  const [adult, setAdult] = useState(false);
  const gate = mode !== 'check' && !adult;

  // Pindahkan fokus ke judul layar baru supaya pembaca layar membacanya dari atas.
  const titleRef = useRef<HTMLHeadingElement>(null);
  const shown = useRef(gate ? 'gate' : mode);
  useEffect(() => {
    const now = gate ? 'gate' : mode;
    if (shown.current === now) return;
    shown.current = now;
    titleRef.current?.focus();
  }, [gate, mode]);

  if (!ACCOUNTS_ON) return <Navigate to="/" replace />;
  if (!user.isGuest && !leaving) return <Navigate to="/lessons" replace />;

  // Dibuka dari layar lain: mundur saja, supaya peta tidak tercatat dua kali di riwayat.
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/', { replace: true }));
  const goOrientation = () =>
    answeredIntro(readLearnState()) ? back() : navigate('/', { replace: true, state: { orientation: true } });

  const switchMode = () => {
    setMode(mode === 'signup' ? 'signin' : 'signup');
    setFieldErrors({});
    setFailure(null);
  };

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (busy) return;
    const errors = validateCredentials(email, password);
    setFieldErrors(errors);
    setFailure(null);
    if (errors.email || errors.password) {
      document.getElementById(errors.email ? 'account-email' : 'account-password')?.focus();
      return;
    }

    setBusy(true);
    setLeaving(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
        if (answeredIntro(readLearnState())) back();
        else navigate('/lessons', { replace: true });
      } else {
        const { needsVerification } = await signUpWithEmail(email, password);
        if (needsVerification) {
          setLeaving(false);
          setMode('check');
        } else {
          goOrientation();
        }
      }
    } catch (err) {
      setLeaving(false);
      setFailure(authFailure(err));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    if (busy) return;
    setBusy(true);
    setResent(false);
    setFailure(null);
    try {
      await resendVerification(email);
      setResent(true);
    } catch (err) {
      setFailure(authFailure(err));
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await signInWithGoogle();
    } finally {
      setBusy(false);
    }
  };

  const fieldError = (name: 'email' | 'password') =>
    fieldErrors[name] && (
      <p id={`${name}-error`} className={warning}>
        {t(`learn.account.err.${fieldErrors[name]}`)}
      </p>
    );

  const alert = failure && (
    <p role="alert" className={warning}>
      {t(`learn.account.fail.${failure}`)}
    </p>
  );

  return (
    <PaperPage tone="bg-kapur">
      <form noValidate onSubmit={submit} className="flex flex-1 flex-col">
        <header className="mx-auto flex w-full max-w-[560px] shrink-0 items-center">
          <BackButton label={t('learn.account.back')} onClick={back} />
        </header>

        <div className={`flex flex-1 flex-col gap-3 pb-3 ${column}`}>
          {gate ? (
            <div className="flex flex-1 flex-col justify-center gap-3 text-center">
              <h1 ref={titleRef} tabIndex={-1} className={heading}>
                {t('learn.account.parent.title')}
              </h1>
              <p className="text-xl leading-snug [text-wrap:balance]">{t('learn.account.parent.body')}</p>
            </div>
          ) : mode === 'check' ? (
            <>
              <h1 ref={titleRef} tabIndex={-1} className={heading}>
                {t('learn.account.check.title')}
              </h1>
              <p className="text-xl leading-snug [overflow-wrap:anywhere]">{t('learn.account.check.body', { email: email.trim() })}</p>
              <p className="text-lg">{t('learn.account.check.note')}</p>
              {alert}
              <p aria-live="polite" className="min-h-7 text-lg font-bold text-daun">
                {resent && t('learn.account.check.resent')}
              </p>
              <button type="button" onClick={resend} disabled={busy} className={link}>
                {t('learn.account.check.resend')}
              </button>
            </>
          ) : (
            <>
              <div>
                <h1 ref={titleRef} tabIndex={-1} className={heading}>
                  {t(`learn.account.${mode}.title`)}
                </h1>
                <p className="text-xl">{t(`learn.account.${mode}.sub`)}</p>
              </div>

              {alert}

              <div className="flex flex-col gap-1">
                <label htmlFor="account-email" className="text-lg font-extrabold">
                  {t('learn.account.email')}
                </label>
                <input
                  id="account-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!fieldErrors.email}
                  aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                  className={input}
                />
                {fieldError('email')}
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="account-password" className="text-lg font-extrabold">
                  {t('learn.account.password')}
                </label>
                <div className="relative">
                  <input
                    id="account-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={!!fieldErrors.password}
                    aria-describedby={fieldErrors.password ? 'password-error' : mode === 'signup' ? 'password-help' : undefined}
                    className={`${input} pr-16`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-pressed={showPassword}
                    aria-label={t(showPassword ? 'learn.account.hide' : 'learn.account.show')}
                    className="absolute right-0 top-0 grid h-14 w-14 place-items-center [outline-offset:-3px]"
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" className="h-6 w-6" strokeWidth={2.4} />
                    ) : (
                      <Eye aria-hidden="true" className="h-6 w-6" strokeWidth={2.4} />
                    )}
                  </button>
                </div>
                {fieldError('password')}
                {mode === 'signup' && !fieldErrors.password && (
                  <p id="password-help" className="text-lg">
                    {t('learn.account.passwordHelp')}
                  </p>
                )}
              </div>

              <p className="text-center text-lg" aria-hidden="true">
                {t('learn.account.or')}
              </p>

              <button
                type="button"
                onClick={google}
                disabled={busy}
                className="flex min-h-14 w-full shrink-0 items-center justify-center gap-3 border-2 border-nila bg-kapur px-4 text-xl font-bold"
              >
                <GoogleIcon />
                <span>{t('learn.account.google')}</span>
              </button>
            </>
          )}
        </div>

        <div className={`flex shrink-0 flex-col gap-1 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 ${column}`}>
          {gate ? (
            <>
              {/* `key` berbeda dari tombol kirim: tombol yang dipakai ulang membuat ketukan ini ikut mengirim formulir. */}
              <button key="parent" type="button" onClick={() => setAdult(true)} className={`w-full ${primary}`}>
                {t('learn.account.parent.cta')}
              </button>
              <button type="button" onClick={goOrientation} className={link}>
                {t('learn.account.parent.later')}
              </button>
            </>
          ) : mode === 'check' ? (
            <button type="button" onClick={goOrientation} className={`w-full ${primary}`}>
              {t('learn.account.check.later')}
            </button>
          ) : (
            <>
              <button key="submit" type="submit" disabled={busy} className={`w-full disabled:cursor-default disabled:text-nila disabled:[--kertas:theme(colors.siang/45%)] ${primary}`}>
                {t(`learn.account.${mode}.cta`)}
              </button>
              <button type="button" onClick={switchMode} className={link}>
                {t(`learn.account.${mode}.switch`)}
              </button>
            </>
          )}
        </div>
      </form>
    </PaperPage>
  );
}
