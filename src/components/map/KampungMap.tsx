import { Fragment, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { course, getUnit, playableOrder, units } from '../../content/index.ts';
import { pick } from '../../content/schema.ts';
import type { CourseTense } from '../../content/schema.ts';
import { activeNode } from '../../learn/progress.ts';
import { dailyItem, dailyPool, landState, owedReward, pasted } from '../../learn/rewards.ts';
import type { DailyItem } from '../../learn/rewards.ts';
import { today, useLearnState } from '../../learn/storage.ts';
import { useLang } from '../learn/useLang.ts';
import { dark } from '../session/paperStyles.ts';
import { RewardPicker } from '../session/RewardPicker.tsx';
import { Modal } from '../ui/Modal';
import { DailySentence } from './DailySentence.tsx';
import { LandArt } from './LandArt.tsx';
import { OPEN_GROUND, lookOf, timeOf } from './landLook.ts';
import { ModuleLand } from './ModuleLand.tsx';
import { ShopWall } from './ShopWall.tsx';

/** Topik yang belum punya isi: satu lahan untuk semuanya. */
function SoonLand({ tense }: { tense: CourseTense }) {
  const { t } = useTranslation();
  const lang = useLang();
  const ground = timeOf(tense.id).pale;
  return (
    <section aria-labelledby={`lahan-${tense.id}`} style={{ backgroundColor: ground }}>
      <div className="relative h-32 overflow-hidden lg:h-40">
        <LandArt look={lookOf(tense.id)} ground={ground} locked />
        <p className="absolute right-4 top-3 text-lg font-bold lg:right-7">{pick(tense.gloss, lang)}</p>
      </div>
      <div className="px-4 pb-6 pt-2 lg:px-7">
        <h2 id={`lahan-${tense.id}`} className="text-2xl font-extrabold leading-tight">
          {t('learn.path.soon')}
        </h2>
        <ul lang="en" className="mt-1 text-lg">
          {tense.units.map((ref) => (
            <li key={ref.id}>{pick(ref.title, lang)}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Peta belajar: kampung yang terisi dari unit selesai. `?pilih=<unitId>` membuka pilihan bendanya, `?hari-ini=1` membuka kalimat hari ini. */
export function KampungMap() {
  const { t } = useTranslation();
  const lang = useLang();
  const state = useLearnState();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [fresh, setFresh] = useState<string | null>(null);
  const landRef = useRef<HTMLElement>(null);
  // Sesudah menyelesaikan unit, yang dilihat lebih dulu adalah lahannya dengan benda yang baru dipilih.
  const first = location.state?.finished ?? owedReward(state, units, playableOrder) ?? activeNode(state, playableOrder)?.unitId;

  useEffect(() => {
    landRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
    // Datang dari layar lain: fokus ikut pindah ke lahannya. 'default' berarti halaman baru dibuka.
    if (location.key !== 'default') landRef.current?.focus({ preventScroll: true });
    // Dipakai sekali, supaya muat ulang membuka unit yang sedang berjalan.
    if (location.state?.finished) navigate('/lessons', { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hanya saat peta dibuka
  }, []);

  const asked = params.get('pilih');
  const choosing = asked ? getUnit(asked) : undefined;
  const picking = choosing && landState(state, playableOrder, choosing) === 'pilih' ? choosing : null;

  // Diambil sekali saat lembarnya dibuka, supaya tidak tertutup begitu kalimatnya jadi.
  const wanted = params.has('hari-ini');
  const [sheet, setSheet] = useState<{ item: DailyItem | null } | null>(null);
  const [justBuilt, setJustBuilt] = useState<string | null>(null);
  if (wanted !== (sheet !== null)) {
    setSheet(wanted ? { item: dailyItem(state, units, playableOrder, today()) } : null);
    if (wanted) setJustBuilt(null);
  }
  const daily = sheet?.item ?? null;
  const pictures = pasted(state, dailyPool(state, units, playableOrder));

  const opened = picking?.id ?? daily?.id;
  // Tombol tutup masih bisa diketuk selama lembarnya memudar; mundur dua kali akan keluar dari peta.
  const closing = useRef(false);
  useEffect(() => {
    if (opened) closing.current = false;
  }, [opened, location.key]);
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    if (location.state?.fromMap) navigate(-1);
    else navigate('/lessons', { replace: true });
  };

  return (
    <>
      {((asked && !picking) || (sheet && !daily)) && <Navigate to="/lessons" replace />}
      {course.tenses.map((tense) => {
        const open = tense.units.filter((ref) => getUnit(ref.id));
        if (open.length === 0) return <SoonLand key={tense.id} tense={tense} />;
        return open.map((ref, i) => (
          <Fragment key={ref.id}>
            <ModuleLand
              info={ref}
              unit={units[ref.id]}
              n={playableOrder.indexOf(ref.id) + 1}
              time={i === 0 ? pick(tense.gloss, lang) : undefined}
              state={state}
              order={playableOrder}
              fresh={fresh === ref.id}
              landRef={ref.id === first ? landRef : undefined}
            />
            {/* Di luar lahannya, supaya dinding yang makin penuh tidak mendorong tombol unitnya keluar layar. */}
            {lookOf(tense.id, ref.id).place === 'warung' && pictures.length > 0 && (
              <div style={{ backgroundColor: OPEN_GROUND }} className="px-4 pb-5 lg:px-7 lg:pb-6">
                <ShopWall key={daily ? null : justBuilt} items={pictures} fresh={daily ? null : justBuilt} />
              </div>
            )}
          </Fragment>
        ));
      })}
      <Modal
        isOpen={picking !== null}
        onClose={close}
        label={t('learn.kampung.chooseOne')}
        showCloseButton={false}
        variant="fullscreen"
        className={`sesi overflow-y-auto bg-daun font-atkinson ${dark}`}
      >
        {picking && (
          <div className="mx-auto flex min-h-full w-full max-w-[560px] flex-col px-4 pb-6">
            <button type="button" onClick={close} aria-label={t('ui.close')} className="-ml-4 grid h-14 w-14 place-items-center [outline-offset:-3px]">
              <X aria-hidden="true" className="h-7 w-7" strokeWidth={3.4} />
            </button>
            <div className="my-auto [&_svg]:h-24 [&_svg]:w-24 sm:[&_svg]:h-36 sm:[&_svg]:w-36">
              <RewardPicker
                unit={picking}
                onChosen={() => {
                  setFresh(picking.id);
                  close();
                }}
              />
            </div>
          </div>
        )}
      </Modal>
      <Modal
        isOpen={daily !== null}
        onClose={close}
        label={t('learn.kampung.daily')}
        showCloseButton={false}
        variant="fullscreen"
        className="sesi overflow-y-auto overflow-x-hidden bg-kapur font-atkinson font-medium text-nila"
      >
        {daily && <DailySentence item={daily} onDone={setJustBuilt} onClose={close} />}
      </Modal>
    </>
  );
}
