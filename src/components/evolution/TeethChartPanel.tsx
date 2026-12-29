import { useState } from 'react';
import { Info, Sparkles, Trash2 } from 'lucide-react';
import { db } from '../../db/database';
import { formatFrenchShortDate, todayInputDate } from '../../lib/dates';
import { playToothPop } from '../../lib/soundEngine';
import {
  BABY_TEETH,
  computeTeethOrder,
  type BabyToothSpec,
} from '../../lib/teethData';
import type { ToothRecord } from '../../types/models';
import { useCelebration } from '../ui/CelebrationOverlay';
import { SheetModal } from '../ui/SheetModal';
import { useToast } from '../ui/Toast';

interface TeethChartPanelProps {
  teeth: ToothRecord[];
  firstName: string;
}

// Compute pleasing arched SVG coordinates for upper & lower 10-tooth arches
function getToothPosition(spec: BabyToothSpec) {
  const cx = 170;
  const rx = 128;
  const ry = 82;
  // Angle spans left to right along an oval arc
  const t = spec.positionIndex / 9; // 0..1
  const angle = Math.PI + t * Math.PI; // PI -> 2*PI
  const x = cx + Math.cos(angle) * rx;
  const yOffset = Math.sin(angle) * ry; // -ry at center (t=0.5), 0 at ends

  if (spec.arch === 'upper') {
    return { x, y: 112 + yOffset };
  }
  return { x, y: 162 - yOffset };
}

function getToothRadius(widthType: BabyToothSpec['widthType']) {
  switch (widthType) {
    case 'molar-2':
      return { rx: 14.5, ry: 12 };
    case 'molar-1':
      return { rx: 13, ry: 11 };
    case 'canine':
      return { rx: 11, ry: 11.5 };
    case 'incisor-l':
      return { rx: 10.5, ry: 11.5 };
    case 'incisor-c':
    default:
      return { rx: 11.5, ry: 12.5 };
  }
}

export function TeethChartPanel({ teeth, firstName }: TeethChartPanelProps) {
  const { showToast } = useToast();
  const { celebrate } = useCelebration();
  const [selectedTooth, setSelectedTooth] = useState<BabyToothSpec | null>(null);
  const [lastAddedToothId, setLastAddedToothId] = useState<string | null>(null);
  const [dateInput, setDateInput] = useState(todayInputDate());
  const [noteInput, setNoteInput] = useState('');

  const ordered = computeTeethOrder(teeth);
  const orderById = new Map(ordered.map((item) => [item.spec.toothId, item]));
  const count = ordered.length;

  const openToothEditor = (spec: BabyToothSpec) => {
    const existing = orderById.get(spec.toothId)?.record;
    setSelectedTooth(spec);
    setDateInput(existing?.eruptedDate || todayInputDate());
    setNoteInput(existing?.note || '');
  };

  const handleSaveTooth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTooth || !dateInput) return;
    const isNew = !orderById.has(selectedTooth.toothId);
    await db.teeth.put({
      toothId: selectedTooth.toothId,
      eruptedDate: dateInput,
      note: noteInput.trim(),
    });
    if (isNew) {
      setLastAddedToothId(selectedTooth.toothId);
      playToothPop();
      celebrate('petals');
      window.setTimeout(() => setLastAddedToothId(null), 900);
    }
    showToast(`${selectedTooth.shortName} enregistrée`);
    setSelectedTooth(null);
  };

  const handleRemoveTooth = async () => {
    if (!selectedTooth) return;
    await db.teeth.delete(selectedTooth.toothId);
    showToast('Dent retirée du schéma');
    setSelectedTooth(null);
  };

  return (
    <div className="space-y-4">
      {/* Header Counter */}
      <section className="paper-card p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.1em]"
              style={{ color: 'var(--accent-sage)' }}
            >
              Dentition de lait
            </p>
            <h2
              className="font-serif-editorial text-lg font-medium"
              style={{ color: 'var(--ink-primary)' }}
            >
              Les 20 petites perles
            </h2>
          </div>
          <span
            className="tabular-nums shrink-0 rounded-full px-3 py-1 text-sm font-semibold"
            style={{ backgroundColor: 'var(--accent-sage-soft)', color: 'var(--accent-sage)' }}
          >
            {count} / 20
          </span>
        </div>

        <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
          Touchez une dent pour noter la date de son apparition et une anecdote.
        </p>

        {/* Interactive SVG Arch */}
        <div className="mt-3 flex justify-center">
          <svg
            viewBox="0 0 340 274"
            className="w-full max-w-[330px] select-none"
            role="img"
            aria-label={`Schéma interactif des 20 dents de lait de ${firstName}`}
          >
            {/* Soft gum arch guides */}
            <path
              d="M 42 112 A 128 82 0 0 1 298 112"
              fill="none"
              stroke="var(--accent-peach-soft)"
              strokeWidth="26"
              strokeLinecap="round"
            />
            <path
              d="M 42 162 A 128 82 0 0 0 298 162"
              fill="none"
              stroke="var(--accent-peach-soft)"
              strokeWidth="26"
              strokeLinecap="round"
            />

            {/* Arch labels */}
            <text
              x="170"
              y="108"
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="var(--ink-muted)"
              style={{ letterSpacing: '0.1em' }}
            >
              HAUT
            </text>
            <line
              x1="60"
              y1="137"
              x2="280"
              y2="137"
              stroke="var(--border-soft)"
              strokeDasharray="4 4"
            />
            <text
              x="170"
              y="174"
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="var(--ink-muted)"
              style={{ letterSpacing: '0.1em' }}
            >
              BAS
            </text>

            {/* Interactive teeth */}
            {BABY_TEETH.map((spec) => {
              const pos = getToothPosition(spec);
              const size = getToothRadius(spec.widthType);
              const entry = orderById.get(spec.toothId);
              const appeared = Boolean(entry);

              return (
                <g
                  key={spec.toothId}
                  role="button"
                  tabIndex={0}
                  aria-label={`${spec.frenchName}${appeared ? `, apparue (#${entry!.orderNumber})` : ', pas encore apparue'}`}
                  onClick={() => openToothEditor(spec)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openToothEditor(spec);
                    }
                  }}
                  className={spec.toothId === lastAddedToothId ? 'animate-tooth-pop' : undefined}
                  style={{ cursor: 'pointer' }}
                >
                  <ellipse
                    cx={pos.x}
                    cy={pos.y}
                    rx={size.rx}
                    ry={size.ry}
                    fill={appeared ? 'var(--accent-sage)' : 'var(--bg-card)'}
                    stroke={appeared ? 'var(--accent-sage-hover)' : 'var(--border-medium)'}
                    strokeWidth={appeared ? 1.8 : 1.3}
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 3.5}
                    textAnchor="middle"
                    fontSize={appeared ? '9.5' : '7.5'}
                    fontWeight="700"
                    fill={appeared ? '#FFFFFF' : 'var(--ink-muted)'}
                  >
                    {appeared ? `#${entry!.orderNumber}` : spec.shortName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Legend */}
        <div className="mt-2 flex items-center justify-center gap-4 text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-3 w-3 rounded-full border"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-medium)' }}
            />
            À venir
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: 'var(--accent-sage)' }}
            />
            Apparue (#ordre)
          </span>
        </div>
      </section>

      {/* Chronological list */}
      {ordered.length === 0 ? (
        <div className="paper-card px-5 py-7 text-center">
          <div
            className="mx-auto flex h-10 w-10 items-center justify-center rounded-full"
            style={{ backgroundColor: 'var(--accent-sage-soft)', color: 'var(--accent-sage)' }}
          >
            <Sparkles className="h-5 w-5" />
          </div>
          <p className="mt-2.5 text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
            Patience, elles arriveront bientôt !
          </p>
          <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            La première dent pointe en général entre 6 et 10 mois (souvent en bas au milieu).
            Touchez une dent sur le schéma dès qu’elle apparaît.
          </p>
        </div>
      ) : (
        <section className="paper-card p-4">
          <h3
            className="font-serif-editorial mb-2.5 text-base font-medium"
            style={{ color: 'var(--ink-primary)' }}
          >
            Ordre d’apparition
          </h3>
          <div className="divide-y" style={{ borderColor: 'var(--border-soft)' }}>
            {ordered.map(({ spec, record, orderNumber }) => (
              <button
                key={spec.toothId}
                type="button"
                onClick={() => openToothEditor(spec)}
                className="flex w-full items-center gap-3 py-2.5 text-left"
                style={{ borderColor: 'var(--border-soft)' }}
              >
                <span
                  className="tabular-nums flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                  style={{ backgroundColor: 'var(--accent-sage)' }}
                >
                  #{orderNumber}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {spec.frenchName}
                  </p>
                  <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                    {formatFrenchShortDate(record.eruptedDate)}
                    {record.note ? ` · ${record.note}` : ''}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Disclaimer */}
      <div
        className="flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-xs leading-relaxed"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-soft)',
          color: 'var(--ink-secondary)',
        }}
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-slate)' }} />
        <p>
          Les âges indiqués sont des moyennes : chaque bébé a son propre rythme. Ce suivi est
          purement souvenir et ne remplace pas un avis pédiatrique ou dentaire.
        </p>
      </div>

      {/* Tooth Editor Modal */}
      <SheetModal
        open={Boolean(selectedTooth)}
        onClose={() => setSelectedTooth(null)}
        title={selectedTooth?.frenchName || ''}
        subtitle={
          selectedTooth
            ? `Apparition moyenne : ${selectedTooth.typicalAge}`
            : undefined
        }
        footer={
          <div className="flex items-center justify-between gap-2">
            {selectedTooth && orderById.has(selectedTooth.toothId) ? (
              <button
                type="button"
                onClick={handleRemoveTooth}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold"
                style={{ color: 'var(--accent-rose)', backgroundColor: 'var(--accent-rose-soft)' }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Retirer
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedTooth(null)}
                className="btn-secondary"
              >
                Annuler
              </button>
              <button type="submit" form="tooth-editor-form" className="btn-primary">
                Enregistrer
              </button>
            </div>
          </div>
        }
      >
        <form id="tooth-editor-form" onSubmit={handleSaveTooth} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Date d’apparition
            </label>
            <input
              type="date"
              required
              className="paper-input tabular-nums"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Anecdote (optionnel)
            </label>
            <textarea
              rows={3}
              className="paper-input resize-none"
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder="Petite dent repérée à la cuillère, sourire croqueur…"
            />
          </div>
        </form>
      </SheetModal>
    </div>
  );
}
