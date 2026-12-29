import { useEffect, useState } from 'react';
import { Share2 } from 'lucide-react';
import { db, deletePhotoIfUnused } from '../../db/database';
import { todayInputDate } from '../../lib/dates';
import type { MonthlyCard } from '../../types/models';
import { PhotoPicker } from '../ui/PhotoPicker';
import { SheetModal } from '../ui/SheetModal';
import { useToast } from '../ui/Toast';

interface MonthlyCardSheetProps {
  open: boolean;
  monthIndex: number;
  existing: MonthlyCard | undefined;
  onClose: () => void;
  onShareCard?: (monthIndex: number, card: { photoId?: string; summary: string; highlights: string }) => void;
}

export function MonthlyCardSheet({
  open,
  monthIndex,
  existing,
  onClose,
  onShareCard,
}: MonthlyCardSheetProps) {
  const { showToast } = useToast();
  const [photoId, setPhotoId] = useState<string | undefined>(undefined);
  const [summary, setSummary] = useState('');
  const [highlights, setHighlights] = useState('');
  const [date, setDate] = useState('');

  useEffect(() => {
    if (!open) return;
    setPhotoId(existing?.photoId);
    setSummary(existing?.summary || '');
    setHighlights(existing?.highlights || '');
    setDate(existing?.date || todayInputDate());
  }, [open, existing, monthIndex]);

  const label = monthIndex === 0 ? 'M0 — Naissance' : `M${monthIndex} — ${monthIndex} mois`;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const prevPhotoId = existing?.photoId;
    await db.monthlyCards.put({
      monthIndex,
      photoId,
      summary: summary.trim(),
      highlights: highlights.trim(),
      date: date || undefined,
      updatedAt: new Date().toISOString(),
    });
    if (prevPhotoId && prevPhotoId !== photoId) {
      await deletePhotoIfUnused(prevPhotoId);
    }
    showToast(`Fiche ${monthIndex === 0 ? 'M0' : `M${monthIndex}`} enregistrée`);
    onClose();
  };

  return (
    <SheetModal
      open={open}
      onClose={onClose}
      title={label}
      subtitle="Photo phare et mini-bilan du mois"
      footer={
        <div className="flex items-center justify-between gap-2">
          {onShareCard ? (
            <button
              type="button"
              onClick={() => onShareCard(monthIndex, { photoId, summary, highlights })}
              className="btn-secondary px-3 py-2 text-xs"
            >
              <Share2 className="h-3.5 w-3.5" style={{ color: 'var(--accent-sage)' }} />
              Carte
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Annuler
            </button>
            <button type="submit" form="monthly-card-form" className="btn-primary">
              Enregistrer
            </button>
          </div>
        </div>
      }
    >
      <form id="monthly-card-form" onSubmit={handleSave} className="space-y-4">
        <PhotoPicker
          photoId={photoId}
          onChange={setPhotoId}
          label="Photo phare du mois"
        />

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Date du bilan
          </label>
          <input
            type="date"
            className="paper-input tabular-nums"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Mini-bilan du mois
          </label>
          <textarea
            rows={4}
            className="paper-input resize-none"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Comment a-t-il grandi ? Ce qu’il aime ce mois-ci…"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Repères clés (optionnel)
          </label>
          <input
            type="text"
            className="paper-input"
            value={highlights}
            onChange={(e) => setHighlights(e.target.value)}
            placeholder="Ex. 4 350 g • 54 cm • 1er sourire"
          />
        </div>
      </form>
    </SheetModal>
  );
}
