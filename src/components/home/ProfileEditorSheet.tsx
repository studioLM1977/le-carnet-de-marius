import { useEffect, useState } from 'react';
import { db, deletePhotoIfUnused } from '../../db/database';
import { combineDateAndTime, splitIsoDateTime } from '../../lib/dates';
import type { BabyProfile } from '../../types/models';
import { PhotoPicker } from '../ui/PhotoPicker';
import { SheetModal } from '../ui/SheetModal';
import { useToast } from '../ui/Toast';

interface ProfileEditorSheetProps {
  open: boolean;
  profile: BabyProfile;
  onClose: () => void;
}

export function ProfileEditorSheet({
  open,
  profile,
  onClose,
}: ProfileEditorSheetProps) {
  const { showToast } = useToast();
  const [firstName, setFirstName] = useState(profile.firstName);
  const [birthDay, setBirthDay] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [birthPlace, setBirthPlace] = useState(profile.birthPlace);
  const [weightG, setWeightG] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [headCm, setHeadCm] = useState('');
  const [photoId, setPhotoId] = useState<string | undefined>(profile.photoId);

  useEffect(() => {
    if (!open) return;
    const { date, time } = splitIsoDateTime(profile.birthDate);
    setFirstName(profile.firstName || 'Marius');
    setBirthDay(date);
    setBirthTime(time);
    setBirthPlace(profile.birthPlace || '');
    setWeightG(profile.birthWeightG != null ? String(profile.birthWeightG) : '');
    setHeightCm(profile.birthHeightCm != null ? String(profile.birthHeightCm) : '');
    setHeadCm(profile.birthHeadCm != null ? String(profile.birthHeadCm) : '');
    setPhotoId(profile.photoId);
  }, [open, profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const prevPhotoId = profile.photoId;
    const parsedWeight = weightG.trim() ? Number(weightG.replace(',', '.')) : null;
    const parsedHeight = heightCm.trim() ? Number(heightCm.replace(',', '.')) : null;
    const parsedHead = headCm.trim() ? Number(headCm.replace(',', '.')) : null;

    await db.profile.put({
      ...profile,
      firstName: firstName.trim() || 'Marius',
      birthDate: combineDateAndTime(birthDay, birthTime),
      birthPlace: birthPlace.trim(),
      birthWeightG: Number.isFinite(parsedWeight) ? parsedWeight : null,
      birthHeightCm: Number.isFinite(parsedHeight) ? parsedHeight : null,
      birthHeadCm: Number.isFinite(parsedHead) ? parsedHead : null,
      photoId,
      updatedAt: new Date().toISOString(),
    });

    if (prevPhotoId && prevPhotoId !== photoId) {
      await deletePhotoIfUnused(prevPhotoId);
    }

    showToast('Fiche de naissance enregistrée');
    onClose();
  };

  return (
    <SheetModal
      open={open}
      onClose={onClose}
      title="Fiche de naissance"
      subtitle="Modifiable à tout moment, conservée 100 % sur cet appareil"
      footer={
        <div className="flex items-center justify-end gap-2.5">
          <button type="button" onClick={onClose} className="btn-secondary">
            Annuler
          </button>
          <button type="submit" form="profile-editor-form" className="btn-primary">
            Enregistrer
          </button>
        </div>
      }
    >
      <form id="profile-editor-form" onSubmit={handleSave} className="space-y-4">
        <PhotoPicker
          photoId={photoId}
          onChange={setPhotoId}
          label="Photo de portrait"
          circle
        />

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Prénom
          </label>
          <input
            type="text"
            className="paper-input"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="Marius"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Date de naissance
            </label>
            <input
              type="date"
              className="paper-input tabular-nums"
              value={birthDay}
              onChange={(e) => setBirthDay(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Heure
            </label>
            <input
              type="time"
              className="paper-input tabular-nums"
              value={birthTime}
              onChange={(e) => setBirthTime(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Lieu / Maternité
          </label>
          <input
            type="text"
            className="paper-input"
            value={birthPlace}
            onChange={(e) => setBirthPlace(e.target.value)}
            placeholder="Ex. Marseille — Maternité Saint-Joseph"
          />
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Mensurations de naissance
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="mb-1 block text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                Poids (g)
              </label>
              <input
                type="number"
                inputMode="numeric"
                className="paper-input tabular-nums px-3"
                value={weightG}
                onChange={(e) => setWeightG(e.target.value)}
                placeholder="3420"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                Taille (cm)
              </label>
              <input
                type="number"
                step="0.5"
                inputMode="decimal"
                className="paper-input tabular-nums px-3"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                placeholder="50.5"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                PC (cm)
              </label>
              <input
                type="number"
                step="0.1"
                inputMode="decimal"
                className="paper-input tabular-nums px-3"
                value={headCm}
                onChange={(e) => setHeadCm(e.target.value)}
                placeholder="34.5"
              />
            </div>
          </div>
        </div>
      </form>
    </SheetModal>
  );
}
