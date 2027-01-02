import React from 'react';
import { useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSound } from '../../hooks/useSound';
import { GOAL_CHOICES, autoAdvance, currentStreak, setAuto, setGoalUnits } from '../../learn/progress.ts';
import { today, updateLearnState, useLearnState } from '../../learn/storage.ts';
import { ACCOUNTS_ON } from '../../lib/accounts.ts';
import { writeItem } from '../../lib/safeStorage.ts';
import { Button } from '../ui/Button';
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

const sectionTitle = 'mb-2 text-base font-black text-ink-900';

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-surface-border bg-white px-2 py-3 text-center">
      <span className="text-2xl font-black text-ink-900">{value}</span>
      <span className="text-sm font-bold leading-tight text-ink-500">{label}</span>
    </div>
  );
}

function Switch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      className="flex min-h-14 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-2xl border-2 border-surface-border bg-white px-4 py-2 text-left hover:bg-slate-100"
    >
      <span className="min-w-0 flex-1 basis-32 text-lg font-black leading-tight text-ink-900">{label}</span>
      <span
        aria-hidden="true"
        className={`flex h-8 w-14 shrink-0 items-center rounded-full p-1 ${on ? 'justify-end bg-duo-green-dark' : 'justify-start bg-slate-300'}`}
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white">
          {on && <Check className="h-4 w-4 text-duo-green-ink" strokeWidth={3.5} />}
        </span>
      </span>
    </button>
  );
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const { t, i18n } = useTranslation();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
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
    <Modal isOpen={isOpen} onClose={onClose} label={t('profile.label')} className="max-w-md p-5 text-ink-900 shadow-none">
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3.5 pr-12">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="h-16 w-16 rounded-full border-2 border-surface-border object-cover" />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-sky-100 text-2xl font-black text-sky-800"
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <h2 className="truncate text-xl font-black text-ink-900">{user.name}</h2>
            {user.isGuest && <p className="text-base font-bold text-ink-500">{t('profile.guest')}</p>}
          </div>
        </div>

        {days > 0 && <p className="text-lg font-bold text-ink-900">{t('learn.kampung.days', { count: days })}</p>}

        <div className="grid grid-cols-3 gap-2.5">
          <Stat value={state.xp} label={t('learn.profile.xp')} />
          <Stat value={currentStreak(state, today())} label={t('learn.profile.streak')} />
          <Stat value={state.streak.best} label={t('learn.profile.best')} />
        </div>

        <div role="group" aria-labelledby="profile-language">
          <h3 id="profile-language" className={sectionTitle}>
            {t('learn.profile.language')}
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {LANGUAGES.map(({ code, name }) => {
              const selected = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  lang={code}
                  aria-pressed={selected}
                  onClick={() => setLanguage(code)}
                  className={`flex min-h-14 items-center justify-center gap-2 rounded-2xl border-2 px-3 text-lg font-black ${
                    selected
                      ? 'border-duo-blue bg-sky-50 text-sky-800'
                      : 'border-surface-border bg-white text-ink-700 hover:bg-slate-100'
                  }`}
                >
                  {selected && <Check aria-hidden="true" className="h-5 w-5" strokeWidth={3} />}
                  {name}
                </button>
              );
            })}
          </div>
        </div>

        <div role="group" aria-labelledby="profile-goal">
          <h3 id="profile-goal" className={sectionTitle}>
            {t('learn.profile.goal')}
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {GOAL_CHOICES.map((n) => {
              const selected = (state.goalUnits ?? 1) === n;
              return (
                <button
                  key={n}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateLearnState((s) => setGoalUnits(s, n))}
                  className={`flex min-h-14 items-center justify-center gap-1 whitespace-nowrap rounded-2xl border-2 px-1 text-base font-black ${
                    selected
                      ? 'border-duo-blue bg-sky-50 text-sky-800'
                      : 'border-surface-border bg-white text-ink-700 hover:bg-slate-100'
                  }`}
                >
                  {selected && <Check aria-hidden="true" className="h-4 w-4 shrink-0" strokeWidth={3.2} />}
                  {t('learn.onboard.goal.option', { count: n })}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <Switch on={!muted} onToggle={toggleMute} label={t('learn.profile.sound')} />
          <Switch on={auto} onToggle={() => updateLearnState((s) => setAuto(s, !auto))} label={t('learn.kampung.auto')} />
        </div>

        {user.isGuest ? ACCOUNTS_ON && (
          <div className="flex flex-col gap-2">
            {/* Lewat halaman akun, supaya langkah untuk orang tua tidak terlewati. */}
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/akun', { state: { mode: 'signup' } });
              }}
              className="flex min-h-14 w-full items-center justify-center rounded-2xl border-2 border-surface-border bg-white px-4 text-lg font-black text-ink-900 hover:bg-slate-100"
            >
              {t('learn.profile.account')}
            </button>
          </div>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            onClick={async () => {
              await signOut();
              onClose();
            }}
            className="w-full"
          >
            {t('profile.signOut')}
          </Button>
        )}
      </div>
    </Modal>
  );
};
