import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Unit } from '../../content/schema.ts';
import { useSound } from '../../hooks/useSound';
import { chooseReward } from '../../learn/rewards.ts';
import { updateLearnState } from '../../learn/storage.ts';
import { useTapGuard } from '../../learn/useTapGuard.ts';
import { Thing } from '../scene/Things.tsx';

const CUTS = ['guntingan-2', 'guntingan-1', 'guntingan-3'];

interface RewardPickerProps {
  unit: Unit;
  onChosen: (item: string) => void;
}

/** Satu benda untuk kampung, dari kalimat unit ini. Pilihannya langsung tersimpan dan tetap. */
export function RewardPicker({ unit, onChosen }: RewardPickerProps) {
  const { t } = useTranslation();
  const { playPaper } = useSound();
  const [chosen, setChosen] = useState<string | null>(null);
  // Lebih lama dari biasa: anak yang masih mengetuk saat layar berganti tidak boleh ikut memilih.
  const ready = useTapGuard('benda', 1200);

  const choose = (item: string) => {
    if (!ready || chosen) return;
    playPaper();
    setChosen(item);
    updateLearnState((s) => chooseReward(s, unit, item));
    onChosen(item);
  };

  return (
    <section aria-labelledby="pilih-benda" className="flex flex-col gap-2">
      <h2 id="pilih-benda" className={`text-xl font-bold leading-snug ${chosen ? 'invisible' : ''}`}>
        {t('learn.kampung.choose')}
      </h2>
      <div className="flex flex-wrap gap-3">
        {unit.rewards!.map(({ item, sentence }, i) => (
          <button
            key={item}
            type="button"
            lang="en"
            onClick={() => choose(item)}
            aria-pressed={chosen === item}
            // Yang tidak dipilih menghilang, tetapi tempatnya tetap supaya layar tidak melompat.
            className={`kertas ${CUTS[i % CUTS.length]} flex min-w-24 flex-1 flex-col items-center gap-1 px-2 pb-3 pt-2 text-lg font-bold leading-tight text-nila [--kertas:theme(colors.kapur)] ${chosen && chosen !== item ? 'invisible' : ''}`}
          >
            <svg viewBox="-80 -156 160 160" aria-hidden="true" className="h-16 w-16">
              <Thing who={item} ink={(color) => color} />
            </svg>
            {sentence}
          </button>
        ))}
      </div>
    </section>
  );
}
