import { useState } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { KampungSession } from '../components/session/KampungSession';
import { getUnit, playableOrder } from '../content/index.ts';
import type { Unit } from '../content/schema.ts';
import { STAGES, resolveEntry } from '../learn/progress.ts';
import type { Stage } from '../learn/progress.ts';
import { readLearnState } from '../learn/storage.ts';

interface Entry {
  unit: Unit;
  start: Stage;
}

function toStage(value: string | null): Stage | null {
  return STAGES.find((stage) => stage === value) ?? null;
}

/** Tahap mana yang boleh dibuka, atau `null` bila unit atau tahapnya belum terbuka. */
function resolve(unitId: string, requested: Stage | null): Entry | null {
  const unit = getUnit(unitId);
  if (!unit) return null;
  const state = readLearnState();
  const start = resolveEntry(state, playableOrder, unitId, requested);
  if (!start) return null;
  return { unit, start };
}

function PlayEntry({ unitId, requested }: { unitId: string; requested: Stage | null }) {
  // Dihitung sekali saat masuk: kemajuan yang tersimpan selama sesi tidak boleh memulai ulang sesinya.
  const [entry, setEntry] = useState(() => resolve(unitId, requested));
  const [round, setRound] = useState(0);

  if (!entry) return <Navigate to="/lessons" replace />;
  const retake = () => {
    setEntry({ ...entry, start: 'quiz' });
    setRound(round + 1);
  };
  return <KampungSession key={round} unit={entry.unit} start={entry.start} onRetake={retake} />;
}

export function PlayPage() {
  const { id = '' } = useParams<{ id: string }>();
  const [params] = useSearchParams();
  const requested = toStage(params.get('stage'));

  // Sesi mengganti `stage` di alamatnya sendiri; itu tidak boleh memulai sesi baru.
  return <PlayEntry key={id} unitId={id} requested={requested} />;
}
