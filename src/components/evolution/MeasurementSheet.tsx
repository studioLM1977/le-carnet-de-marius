import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { createId, db } from '../../db/database';
import { todayInputDate } from '../../lib/dates';
import type { GrowthMeasurement } from '../../types/models';
import { SheetModal } from '../ui/SheetModal';
import { useToast } from '../ui/Toast';

interface MeasurementSheetProps {
  open: boolean;
  editing: GrowthMeasurement | null;
  onClose: () => void;
  onRequestDelete?: (m: GrowthMeasurement) => void;
}

export function MeasurementSheet({
  open,
  editing,
  onClose,
  onRequestDelete,
}: MeasurementSheetProps) {
  const { showToast } = useToast();
  const [date, setDate] = useState(todayInputDate());
  const [weightG, setWeightG] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [headCm, setHeadCm] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setDate(editing.date);
      setWeightG(editing.weightG != null ? String(editing.weightG) : '');
      setHeightCm(editing.heightCm != null ? String(editing.heightCm) : '');
      setHeadCm(editing.headCm != null ? String(editing.headCm) : '');
      setNote(editing.note || '');
    } else {
      setDate(todayInputDate());
      setWeightG('');
      setHeightCm('');
      setHeadCm('');
      setNote('');
    }
  }, [open, editing]);

  const parseNum = (val: string): number | null => {
    const clean = val.trim().replace(',', '.');
    if (!clean) return null;
    const n = Number(clean);
    return Number.isFinite(n) && n > 0 ? n : null;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseNum(weightG);
    const h = parseNum(heightCm);
    const pc = parseNum(headCm);
    if (w === null && h === null && pc === null) {
      showToast('Renseignez au moins une mesure', 'error');
      return;
    }

    await db.measurements.put({
      id: editing?.id || createId('m'),
      date: date || todayInputDate(),
      weightG: w,
      heightCm: h,
      headCm: pc,
      note: note.trim(),
    });

    showToast(editing ? 'Mesure mise à jour' : 'Mesure ajoutée');
    onClose();
  };

  return (
    <SheetModal
      open={open}
      onClose={onClose}
      title={editing ? 'Modifier la mesure' : 'Nouvelle mesure'}
      subtitle="Suivi souvenir (ne remplace pas le carnet de santé)"
      footer={
        <div className="flex items-center justify-between gap-2">
          {editing && onRequestDelete ? (
            <button
              type="button"
              onClick={() => onRequestDelete(editing)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold"
              style={{ color: 'var(--accent-rose)', backgroundColor: 'var(--accent-rose-soft)' }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Supprimer
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Annuler
            </button>
            <button type="submit" form="measurement-form" className="btn-primary">
              Enregistrer
            </button>
          </div>
        </div>
      }
    >
      <form id="measurement-form" onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Date de la mesure
          </label>
          <input
            type="date"
            required
            className="paper-input tabular-nums"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Poids (g)
            </label>
            <input
              type="number"
              inputMode="numeric"
              className="paper-input tabular-nums px-3"
              value={weightG}
              onChange={(e) => setWeightG(e.target.value)}
              placeholder="4350"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Taille (cm)
            </label>
            <input
              type="number"
              step="0.5"
              inputMode="decimal"
              className="paper-input tabular-nums px-3"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              placeholder="54"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              PC (cm)
            </label>
            <input
              type="number"
              step="0.1"
              inputMode="decimal"
              className="paper-input tabular-nums px-3"
              value={headCm}
              onChange={(e) => setHeadCm(e.target.value)}
              placeholder="37"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Note (optionnel)
          </label>
          <input
            type="text"
            className="paper-input"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ex. Visite du 1er mois"
          />
        </div>
      </form>
    </SheetModal>
  );
}
