import { useMemo, useState } from 'react';
import { Camera, Edit3, Images, LineChart, Plus, Smile } from 'lucide-react';
import { createDefaultSettings, db } from '../db/database';
import { formatFrenchShortDate, formatHeightCm, formatWeightKg } from '../lib/dates';
import type {
  AppSettings,
  BabyProfile,
  GrowthMeasurement,
  MonthlyCard,
  ToothRecord,
} from '../types/models';
import { BeforeAfterCompare } from '../components/evolution/BeforeAfterCompare';
import { GrowthCharts } from '../components/evolution/GrowthCharts';
import { MeasurementSheet } from '../components/evolution/MeasurementSheet';
import { MonthlyCardSheet } from '../components/evolution/MonthlyCardSheet';
import { TeethChartPanel } from '../components/evolution/TeethChartPanel';
import { MonthiversaryCardSheet } from '../components/share/MonthiversaryCardSheet';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { PhotoImage } from '../components/ui/PhotoImage';
import { useToast } from '../components/ui/Toast';

interface EvolutionPageProps {
  profile: BabyProfile;
  monthlyCards: MonthlyCard[];
  measurements: GrowthMeasurement[];
  teeth: ToothRecord[];
  settings: AppSettings;
}

export function EvolutionPage({
  profile,
  monthlyCards,
  measurements,
  teeth,
  settings,
}: EvolutionPageProps) {
  const { showToast } = useToast();
  const [subTab, setSubTab] = useState<'gallery' | 'growth' | 'teeth'>('gallery');
  const [editingMonth, setEditingMonth] = useState<number | null>(null);

  const [shareData, setShareData] = useState<{
    badgeText: string;
    caption: string;
    photoId?: string;
  } | null>(null);

  const [measurementSheetOpen, setMeasurementSheetOpen] = useState(false);
  const [editingMeasurement, setEditingMeasurement] =
    useState<GrowthMeasurement | null>(null);
  const [measurementToDelete, setMeasurementToDelete] =
    useState<GrowthMeasurement | null>(null);

  const cardsByMonth = useMemo(() => {
    const map = new Map<number, MonthlyCard>();
    for (const card of monthlyCards) {
      map.set(card.monthIndex, card);
    }
    return map;
  }, [monthlyCards]);

  const maxSavedMonth = monthlyCards.reduce(
    (max, c) => Math.max(max, c.monthIndex),
    0
  );
  const maxMonth = Math.max(12, settings.maxMonthIndex || 12, maxSavedMonth);
  const monthIndices = useMemo(
    () => Array.from({ length: maxMonth + 1 }, (_, idx) => idx),
    [maxMonth]
  );

  const sortedMeasurements = useMemo(
    () => [...measurements].sort((a, b) => b.date.localeCompare(a.date)),
    [measurements]
  );

  const handleAddMonth = async () => {
    const nextMax = maxMonth + 1;
    await db.settings.put({
      ...(settings || createDefaultSettings()),
      maxMonthIndex: nextMax,
    });
    showToast(`Carte M${nextMax} ajoutée à la galerie`);
  };

  const handleDeleteMeasurement = async () => {
    if (!measurementToDelete) return;
    await db.measurements.delete(measurementToDelete.id);
    setMeasurementToDelete(null);
    setMeasurementSheetOpen(false);
    showToast('Mesure supprimée');
  };

  return (
    <div className="animate-page-reveal space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1
            className="font-serif-editorial text-2xl font-medium tracking-tight"
            style={{ color: 'var(--ink-primary)' }}
          >
            Évolution
          </h1>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            Galerie mensuelle, courbes &amp; dents de lait
          </p>
        </div>

        {subTab === 'growth' && (
          <button
            type="button"
            onClick={() => {
              setEditingMeasurement(null);
              setMeasurementSheetOpen(true);
            }}
            className="btn-primary shrink-0 px-3.5 py-2 text-xs"
          >
            <Plus className="h-4 w-4" />
            Mesure
          </button>
        )}
      </div>

      {/* 3-Tab Segmented Control */}
      <div
        className="grid grid-cols-3 gap-1 rounded-2xl p-1"
        style={{ backgroundColor: 'var(--bg-subtle)' }}
      >
        <button
          type="button"
          onClick={() => setSubTab('gallery')}
          className="flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-all"
          style={{
            backgroundColor: subTab === 'gallery' ? 'var(--bg-card)' : 'transparent',
            color: subTab === 'gallery' ? 'var(--ink-primary)' : 'var(--ink-muted)',
            boxShadow: subTab === 'gallery' ? 'var(--shadow-card)' : 'none',
          }}
        >
          <Images className="h-3.5 w-3.5" />
          Mois
        </button>
        <button
          type="button"
          onClick={() => setSubTab('growth')}
          className="flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-all"
          style={{
            backgroundColor: subTab === 'growth' ? 'var(--bg-card)' : 'transparent',
            color: subTab === 'growth' ? 'var(--ink-primary)' : 'var(--ink-muted)',
            boxShadow: subTab === 'growth' ? 'var(--shadow-card)' : 'none',
          }}
        >
          <LineChart className="h-3.5 w-3.5" />
          Courbes ({measurements.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('teeth')}
          className="flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-all"
          style={{
            backgroundColor: subTab === 'teeth' ? 'var(--bg-card)' : 'transparent',
            color: subTab === 'teeth' ? 'var(--ink-primary)' : 'var(--ink-muted)',
            boxShadow: subTab === 'teeth' ? 'var(--shadow-card)' : 'none',
          }}
        >
          <Smile className="h-3.5 w-3.5" />
          Dents ({teeth.length})
        </button>
      </div>

      {subTab === 'gallery' ? (
        <div className="space-y-4">
          <BeforeAfterCompare
            monthIndices={monthIndices}
            cardsByMonth={cardsByMonth}
          />

          <div className="grid grid-cols-2 gap-3">
            {monthIndices.map((idx) => {
              const card = cardsByMonth.get(idx);
              const label = idx === 0 ? 'M0 · Naissance' : `M${idx} · ${idx} mois`;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setEditingMonth(idx)}
                  className="paper-card flex flex-col overflow-hidden text-left transition-transform active:scale-[0.98]"
                >
                  <div
                    className="relative aspect-square w-full overflow-hidden"
                    style={{ backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <PhotoImage
                      photoId={card?.photoId}
                      alt={label}
                      className="h-full w-full object-cover"
                      fallback={
                        <div
                          className="flex h-full w-full flex-col items-center justify-center gap-1.5"
                          style={{ color: 'var(--ink-muted)' }}
                        >
                          <Camera className="h-6 w-6 opacity-50" />
                          <span className="text-[11px] font-medium">Ajouter photo</span>
                        </div>
                      }
                    />
                    <span
                      className="absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: 'rgba(255, 255, 255, 0.92)',
                        color: '#2E3436',
                      }}
                    >
                      M{idx}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-3">
                    <div>
                      <p
                        className="text-xs font-semibold"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        {label}
                      </p>
                      <p
                        className="mt-1 line-clamp-2 text-[11px] leading-snug"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {card?.summary || 'Touchez pour ajouter le mini-bilan…'}
                      </p>
                    </div>
                    {card?.highlights && (
                      <p
                        className="mt-2 truncate text-[10px] font-medium"
                        style={{ color: 'var(--accent-sage)' }}
                      >
                        {card.highlights}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleAddMonth}
            className="btn-secondary w-full"
          >
            <Plus className="h-4 w-4" />
            Ajouter un mois (M{maxMonth + 1})
          </button>
        </div>
      ) : subTab === 'growth' ? (
        <div className="space-y-4">
          <GrowthCharts measurements={measurements} />

          <section className="paper-card p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2
                className="font-serif-editorial text-lg font-medium"
                style={{ color: 'var(--ink-primary)' }}
              >
                Historique des mesures
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingMeasurement(null);
                  setMeasurementSheetOpen(true);
                }}
                className="text-xs font-semibold"
                style={{ color: 'var(--accent-sage)' }}
              >
                + Ajouter
              </button>
            </div>

            {sortedMeasurements.length === 0 ? (
              <p className="py-4 text-center text-xs" style={{ color: 'var(--ink-muted)' }}>
                Aucune mesure enregistrée pour le moment.
              </p>
            ) : (
              <div className="divide-y" style={{ borderColor: 'var(--border-soft)' }}>
                {sortedMeasurements.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 py-3 first:pt-1 last:pb-1"
                    style={{ borderColor: 'var(--border-soft)' }}
                  >
                    <div className="min-w-0">
                      <p
                        className="text-xs font-semibold"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        {formatFrenchShortDate(m.date)}
                        {m.note ? ` · ${m.note}` : ''}
                      </p>
                      <p
                        className="mt-0.5 tabular-nums text-xs"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {formatWeightKg(m.weightG)} · {formatHeightCm(m.heightCm)} · PC{' '}
                        {formatHeightCm(m.headCm)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMeasurement(m);
                        setMeasurementSheetOpen(true);
                      }}
                      aria-label="Modifier cette mesure"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        color: 'var(--ink-secondary)',
                      }}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      ) : (
        <TeethChartPanel teeth={teeth} firstName={profile.firstName} />
      )}

      <MonthlyCardSheet
        open={editingMonth !== null}
        monthIndex={editingMonth ?? 0}
        existing={editingMonth !== null ? cardsByMonth.get(editingMonth) : undefined}
        onClose={() => setEditingMonth(null)}
        onShareCard={(idx, card) => {
          setEditingMonth(null);
          setShareData({
            badgeText: idx === 0 ? 'Naissance' : `M${idx} · ${idx} mois`,
            caption: card.summary || card.highlights,
            photoId: card.photoId ?? profile.photoId,
          });
        }}
      />

      <MonthiversaryCardSheet
        open={Boolean(shareData)}
        onClose={() => setShareData(null)}
        profile={profile}
        measurements={measurements}
        monthlyCards={monthlyCards}
        initialBadgeText={shareData?.badgeText}
        initialCaption={shareData?.caption}
        initialPhotoId={shareData?.photoId}
      />

      <MeasurementSheet
        open={measurementSheetOpen}
        editing={editingMeasurement}
        onClose={() => setMeasurementSheetOpen(false)}
        onRequestDelete={(m) => setMeasurementToDelete(m)}
      />

      <ConfirmDialog
        open={Boolean(measurementToDelete)}
        title="Supprimer cette mesure ?"
        message="Cette ligne sera retirée de l’historique et des courbes."
        confirmLabel="Supprimer"
        danger
        onConfirm={handleDeleteMeasurement}
        onCancel={() => setMeasurementToDelete(null)}
      />
    </div>
  );
}
