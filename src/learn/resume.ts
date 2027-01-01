// Sesi yang terputus: dikemas untuk disimpan, lalu dibangun lagi dari konten.
// Modul murni. Daftar langkah tidak disimpan utuh, hanya ulangan kuisnya, supaya data rusak tidak bisa membentuk langkah yang tidak ada.
import type { Unit } from '../content/schema.ts';
import { STAGES, isCount, isRecord } from './progress.ts';
import type { Stage } from './progress.ts';
import { createSession, currentStep, settle, stepPhase, withRetry } from './session.ts';
import type { Session, Step } from './session.ts';

export const SESSION_KEY = 'jumble_session_v1';

/** Id soal per bagian menurut urutannya. Berbeda berarti kontennya sudah berubah. */
function questionIds(unit: Unit): string[][] {
  return [unit.learn.map((screen) => screen.check), unit.practice, unit.quiz].map((list) => list.map((q) => q.id));
}

/** Jawaban yang umpan baliknya sedang tampil dihitung sudah diterima. `null` bila sesinya sudah selesai. */
export function packSession(s: Session): string | null {
  const { unit, steps, start, scope, replay, pos, attempt, firstTryCorrect, retryCorrect, run } = settle(s);
  if (steps[pos].kind === 'done') return null;
  const retries = steps.flatMap((step) => (step.kind === 'quiz' && step.retry ? [step.i] : []));
  return JSON.stringify({
    v: 1,
    unit: unit.id,
    questions: questionIds(unit),
    start,
    scope,
    replay,
    pos,
    attempt,
    retries,
    firstTryCorrect,
    retryCorrect,
    run,
  });
}

/** Cukup untuk tombol peta: unit ini pernah dibuka dan belum tamat. */
export function hasSavedSession(raw: string | null, unitId: string): boolean {
  try {
    const data: unknown = JSON.parse(raw ?? 'null');
    return isRecord(data) && data.v === 1 && data.unit === unitId;
  } catch {
    return false;
  }
}

/** `null` bila tidak ada, rusak, kontennya berubah, atau posisinya bukan di `stage`. */
export function unpackSession(raw: string | null, unit: Unit, stage: Stage): Session | null {
  let data: unknown;
  try {
    data = JSON.parse(raw ?? 'null');
  } catch {
    return null;
  }
  if (!isRecord(data) || data.v !== 1 || data.unit !== unit.id) return null;
  if (JSON.stringify(data.questions) !== JSON.stringify(questionIds(unit))) return null;

  const { scope, replay, pos, attempt, retries, firstTryCorrect, retryCorrect, run } = data;
  const start = STAGES.find((s) => s === data.start);
  if (!start || (scope !== 'unit' && scope !== 'stage') || typeof replay !== 'boolean') return null;
  if (!isCount(pos) || (attempt !== 0 && attempt !== 1)) return null;
  if (!isCount(firstTryCorrect) || !isCount(retryCorrect) || !isCount(run)) return null;
  if (!Array.isArray(retries) || new Set(retries).size !== retries.length) return null;
  if (!retries.every((i) => isCount(i) && i < unit.quiz.length)) return null;

  const fresh = createSession(unit, start, replay, scope);
  const steps: Step[] = retries.reduce(withRetry, fresh.steps);
  // Hitungan harus cocok dengan soal kuis yang sudah lewat.
  const passed = steps.slice(0, pos).filter((step) => step.kind === 'quiz');
  const retried = passed.filter((step) => step.retry).length;
  if (firstTryCorrect + retries.length !== passed.length - retried || retryCorrect > retried) return null;

  const session: Session = {
    ...fresh,
    steps,
    pos,
    attempt,
    firstTryCorrect,
    retryCorrect,
    // Tiap salah pertama di kuis menambah tepat satu ulangan.
    firstTryMistakes: retries.length,
    run,
  };
  const step = currentStep(session);
  return step && step.kind !== 'done' && stepPhase(step) === stage ? session : null;
}
