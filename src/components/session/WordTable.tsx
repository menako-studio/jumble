import { useRef, useState } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import { DndContext, DragOverlay, PointerSensor, pointerWithin, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { useTranslation } from 'react-i18next';
import { clearSlot, moveTile, placeTile } from '../../learn/answer.ts';
import type { Slots } from '../../learn/answer.ts';
import { chip } from './paperStyles.ts';

const TABLE = 'meja';

interface TileProps {
  tile: number;
  word: string;
  wrong: boolean;
  onTap: (e: MouseEvent) => void;
}

function Tile({ tile, word, wrong, onTap }: TileProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: tile });
  return (
    <button
      ref={setNodeRef}
      type="button"
      {...attributes}
      {...listeners}
      // Bawaan dnd-kit selalu berbahasa Inggris.
      aria-roledescription={undefined}
      lang="en"
      data-tile={tile}
      onClick={onTap}
      className={`touch-none select-none ${chip(tile, wrong ? 'kunyit' : 'siang')} ${isDragging ? 'opacity-0' : ''}`}
    >
      {word}
    </button>
  );
}

function Slot({ index, bank, children }: { index: number; bank: string[]; children: ReactNode }) {
  const { t } = useTranslation();
  const { setNodeRef, isOver } = useDroppable({ id: index });
  return (
    <span ref={setNodeRef} className={`relative grid justify-items-center border-b-4 border-current ${isOver ? 'bg-siang/40' : ''}`}>
      {/* Semua tempat selebar kata terpanjang, supaya melepas satu kata tidak menggeser yang lain di bawah jari. */}
      {bank.map((word, i) => (
        <span key={i} aria-hidden="true" className={`invisible col-start-1 row-start-1 ${chip(i)}`}>
          {word}
        </span>
      ))}
      <span className="col-start-1 row-start-1">{children || <span className="sr-only">{t('learn.q.blank')}</span>}</span>
    </span>
  );
}

function Bank({ children }: { children: ReactNode }) {
  const { setNodeRef } = useDroppable({ id: TABLE });
  return (
    <div ref={setNodeRef} className="flex flex-wrap gap-3">
      {children}
    </div>
  );
}

interface WordTableProps {
  bank: string[];
  slots: Slots;
  /** Keping yang membuat kalimatnya belum pas. Sesudah kalimat benar tampil, keping ini terlihat di meja. */
  wrongTile: number | null;
  onChange: (slots: Slots) => void;
  /** Kalimat jadi, menggantikan papan. */
  solved: ReactNode;
  /** Di antara papan dan meja kata. */
  children: ReactNode;
}

/** Papan dengan tempat kata dan meja kata di bawahnya. Ketuk cukup; menyeret hanya tambahan. */
export function WordTable({ bank, slots, wrongTile, onChange, solved, children }: WordTableProps) {
  const { t } = useTranslation();
  const root = useRef<HTMLDivElement>(null);
  const [dragged, setDragged] = useState<number | null>(null);
  // Di bawah 12 px masih dihitung sebagai ketukan.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 12 } }));

  const change = (next: Slots) => {
    if (next !== slots) onChange(next);
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setDragged(null);
    if (over) change(moveTile(slots, Number(active.id), over.id === TABLE ? null : Number(over.id)));
  };

  // Keping yang ditekan lewat keyboard pindah tempat, jadi fokusnya ikut atau pindah ke keping berikutnya.
  const focusTile = (e: MouseEvent, order: number[]) => {
    if (e.detail !== 0) return;
    requestAnimationFrame(() => {
      const found = order.map((tile) => root.current?.querySelector<HTMLElement>(`[data-tile="${tile}"]`));
      found.find(Boolean)?.focus();
    });
  };
  const waiting = bank.map((_, tile) => tile).filter((tile) => !slots.includes(tile));

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      accessibility={{
        screenReaderInstructions: { draggable: t('learn.kampung.dragHelp') },
        // Umpan baliknya sudah dibacakan lewat satu elemen status.
        announcements: { onDragStart: () => undefined, onDragOver: () => undefined, onDragEnd: () => undefined, onDragCancel: () => undefined },
      }}
      onDragStart={({ active }) => setDragged(Number(active.id))}
      onDragCancel={() => setDragged(null)}
      onDragEnd={onDragEnd}
    >
      <div ref={root} className="flex flex-col gap-3 pt-2">
        <div className="flex min-h-[60px] items-center">
          {solved || (
            <div role="group" aria-label={t('learn.q.jumble')} className="flex flex-wrap gap-3">
              {slots.map((tile, i) => (
                <Slot key={i} index={i} bank={bank}>
                  {tile !== null && (
                    <Tile
                      tile={tile}
                      word={bank[tile]}
                      wrong={tile === wrongTile}
                      onTap={(e) => {
                        change(clearSlot(slots, i));
                        focusTile(e, [tile]);
                      }}
                    />
                  )}
                </Slot>
              ))}
            </div>
          )}
        </div>
        {children}
        <Bank>
          {bank.map((word, tile) =>
            solved || slots.includes(tile) ? (
              // Tempatnya tetap ada, supaya keping lain tidak bergeser di bawah jari.
              <span
                key={tile}
                aria-hidden="true"
                className={solved && tile === wrongTile ? chip(tile, 'kunyit') : `invisible ${chip(tile)}`}
              >
                {word}
              </span>
            ) : (
              <Tile
                key={tile}
                tile={tile}
                word={word}
                wrong={false}
                onTap={(e) => {
                  change(placeTile(slots, tile));
                  focusTile(e, [...waiting.filter((other) => other > tile), ...waiting.filter((other) => other < tile), tile]);
                }}
              />
            ),
          )}
        </Bank>
      </div>
      <DragOverlay dropAnimation={null}>
        {dragged !== null && (
          <span lang="en" className={chip(dragged, dragged === wrongTile ? 'kunyit' : 'siang')}>
            {bank[dragged]}
          </span>
        )}
      </DragOverlay>
    </DndContext>
  );
}
