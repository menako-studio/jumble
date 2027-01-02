import React, { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSound } from '../../hooks/useSound';
import { GOAL_CHOICES, autoAdvance, currentStreak, setAuto, setGoalUnits } from '../../learn/progress.ts';
import { today, updateLearnState, useLearnState } from '../../learn/storage.ts';
import { ACCOUNTS_ON } from '../../lib/accounts.ts';
import { writeItem } from '../../lib/safeStorage.ts';
import { primary, soft } from '../session/paperStyles.ts';
import { Modal } from '../ui/Modal';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Masih dikirim halaman lama; tidak ditampilkan lagi. */
  totalStars?: number;
  completedLessonsCount?: number;
}

const LANGUAGES = [
  { code: 'id', name: 'Indonesia' },
  { code: 'en', name: 'English' },
] as const;

const CUTS = ['guntingan-1', 'guntingan-2', 'guntingan-3'];
const sectionTitle = 'mb-2 text-lg font-extrabold';

/** Keping pilihan. Yang dipilih ditandai warna dan centang. */
function Choice({ selected, cut, onClick, lang, children }: { selected: boolean; cut: number; onClick: () => void; lang?: string; children: string }) {
  return (
    <button
      type="button"
      lang={lang}
      aria-pressed={selected}
      onClick={onClick}
      className={`kertas ${CUTS[cut]} flex min-h-14 items-center justify-center gap-1.5 whitespace-nowrap px-1 text-lg font-extrabold ${
        selected ? 'text-kapur [--kertas:theme(colors.nila)]' : '[--kertas:theme(colors.siang/45%)]'
      }`}
    >
      {selected && <Check aria-hidden="true" className="h-5 w-5 shrink-0" strokeWidth={3.4} />}
      {children}
    </button>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="text-base font-bold leading-tight">{label}</dt>
      <dd className="text-3xl font-extrabold tabular-nums">{value}</dd>
    </div>
  );
}

function Switch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onToggle} className="flex min-h-14 items-center justify-between gap-3 py-1 text-left">
      <span className="min-w-0 text-lg font-bold leading-tight">{label}</span>
      <span aria-hidden="true" className={`flex h-9 w-16 shrink-0 items-center border-2 border-nila p-0.5 ${on ? 'justify-end bg-nila' : 'justify-start'}`}>
        <span className={`grid h-7 w-7 place-items-center ${on ? 'bg-kapur' : 'bg-nila'}`}>
          {on && <Check className="h-5 w-5 text-nila" strokeWidth={3.6} />}
        </span>
      </span>
    </button>
  );
}

/** Akun. Dipisah supaya pesan gagalnya hilang begitu Profil ditutup. */
function Account({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  if (user.isGuest) {
    if (!ACCOUNTS_ON) return null;
    // Lewat halaman akun, supaya langkah untuk orang tua tidak terlewati. `replace`: Profil tidak tinggal di riwayat.
    return (
      <button type="button" onClick={() => navigate('/akun', { replace: true, state: { mode: 'signup' } })} className={`w-full ${primary}`}>
        {t('learn.profile.account')}
      </button>
    );
  }

  const leave = async () => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      await signOut();
      onClose();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {failed && (
        <p role="alert" className="guntingan-2 bg-kunyit px-4 py-2 text-lg font-bold leading-snug">
          {t('learn.profile.signOutFail')}
        </p>
      )}
      <button type="button" onClick={leave} aria-disabled={busy} className={`w-full ${soft}`}>
        {t('profile.signOut')}
      </button>
    </div>
  );
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { muted, toggleMute } = useSound();
  const state = useLearnState();
  const lang = i18n.language === 'en' ? 'en' : 'id';
  const auto = autoAdvance(state, useReducedMotion() ?? false);
  const days = state.learnDays.count;

  const setLanguage = (code: 'id' | 'en') => {
    i18n.changeLanguage(code);
    writeItem('jumble_lang', code);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      label={t('profile.label')}
      showCloseButton={false}
      variant="fullscreen"
      className="sesi overflow-y-auto bg-kapur font-atkinson font-medium text-nila"
    >
      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-4 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <button type="button" onClick={onClose} aria-label={t('ui.close')} className="-mb-2 -ml-4 grid h-14 w-14 place-items-center [outline-offset:-3px]">
          <X aria-hidden="true" className="h-7 w-7" strokeWidth={3.4} />
        </button>

        <div className="flex items-center gap-3">
          {user.avatarUrl && <img src={user.avatarUrl} alt="" className="h-14 w-14 shrink-0 object-cover" />}
          <div className="min-w-0">
            <h2 className="text-[1.625rem] font-extrabold leading-tight [overflow-wrap:anywhere]">{user.isGuest ? t('profile.guest') : user.name}</h2>
            {days > 0 && <p className="text-lg leading-snug">{t('learn.kampung.days', { count: days })}</p>}
          </div>
        </div>

        <dl className="kertas guntingan-2 grid grid-cols-3 gap-2 px-2 py-3 text-center [--kertas:theme(colors.siang/45%)]">
          <Stat value={state.xp} label={t('learn.profile.xp')} />
          <Stat value={currentStreak(state, today())} label={t('learn.profile.streak')} />
          <Stat value={state.streak.best} label={t('learn.profile.best')} />
        </dl>

        <div role="group" aria-labelledby="profile-language">
          <h3 id="profile-language" className={sectionTitle}>
            {t('learn.profile.language')}
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {LANGUAGES.map(({ code, name }, i) => (
              <Choice key={code} lang={code} cut={i} selected={lang === code} onClick={() => setLanguage(code)}>
                {name}
              </Choice>
            ))}
          </div>
        </div>

        <div role="group" aria-labelledby="profile-goal">
          <h3 id="profile-goal" className={sectionTitle}>
            {t('learn.profile.goal')}
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {GOAL_CHOICES.map((n, i) => (
              <Choice key={n} cut={i} selected={(state.goalUnits ?? 1) === n} onClick={() => updateLearnState((s) => setGoalUnits(s, n))}>
                {t('learn.onboard.goal.option', { count: n })}
              </Choice>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <Switch on={!muted} onToggle={toggleMute} label={t('learn.profile.sound')} />
          <Switch on={auto} onToggle={() => updateLearnState((s) => setAuto(s, !auto))} label={t('learn.kampung.auto')} />
        </div>

        <Account onClose={onClose} />
      </div>
    </Modal>
  );
};
