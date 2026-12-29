import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { createId, db, deletePhotoIfUnused } from '../../db/database';
import { RELATION_SUGGESTIONS } from '../../lib/milestones';
import { BRANCH_LABELS, inferRelativeBranch } from '../../lib/relativesTree';
import type { RelativeBranch, RelativeCard } from '../../types/models';
import { PhotoPicker } from '../ui/PhotoPicker';
import { SheetModal } from '../ui/SheetModal';
import { useToast } from '../ui/Toast';

interface RelativeEditorSheetProps {
  open: boolean;
  editing: RelativeCard | null;
  nextOrder: number;
  onClose: () => void;
  onRequestDelete?: (rel: RelativeCard) => void;
}

export function RelativeEditorSheet({
  open,
  editing,
  nextOrder,
  onClose,
  onRequestDelete,
}: RelativeEditorSheetProps) {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Grand-mère');
  const [branch, setBranch] = useState<RelativeBranch>('grandparents');
  const [note, setNote] = useState('');
  const [photoId, setPhotoId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setName(editing.name);
      setRelation(editing.relation);
      setBranch(inferRelativeBranch(editing));
      setNote(editing.note);
      setPhotoId(editing.photoId);
    } else {
      setName('');
      setRelation('Grand-mère');
      setBranch('grandparents');
      setNote('');
      setPhotoId(undefined);
    }
  }, [open, editing]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const prevPhotoId = editing?.photoId;

    await db.relatives.put({
      id: editing?.id || createId('r'),
      name: name.trim(),
      relation: relation.trim() || 'Proche',
      branch,
      note: note.trim(),
      photoId,
      order: editing?.order ?? nextOrder,
    });

    if (prevPhotoId && prevPhotoId !== photoId) {
      await deletePhotoIfUnused(prevPhotoId);
    }

    showToast(editing ? 'Fiche mise à jour' : 'Proche ajouté au trombinoscope');
    onClose();
  };

  return (
    <SheetModal
      open={open}
      onClose={onClose}
      title={editing ? 'Modifier la fiche' : 'Ajouter un proche'}
      subtitle="Pour que Marius reconnaisse vite toute sa tribu"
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
              Retirer
            </button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Annuler
            </button>
            <button
              type="submit"
              form="relative-form"
              disabled={!name.trim()}
              className="btn-primary"
            >
              Enregistrer
            </button>
          </div>
        </div>
      }
    >
      <form id="relative-form" onSubmit={handleSave} className="space-y-4">
        <PhotoPicker
          photoId={photoId}
          onChange={setPhotoId}
          label="Portrait (optionnel)"
          circle
        />

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Prénom / Nom *
          </label>
          <input
            type="text"
            required
            className="paper-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex. Hélène"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Lien de parenté
            </label>
            <input
              type="text"
              list="relation-suggestions"
              className="paper-input"
              value={relation}
              onChange={(e) => {
                const nextRel = e.target.value;
                setRelation(nextRel);
                if (!editing) {
                  setBranch(inferRelativeBranch({ relation: nextRel }));
                }
              }}
              placeholder="Grand-mère…"
            />
            <datalist id="relation-suggestions">
              {RELATION_SUGGESTIONS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Branche de l’arbre
            </label>
            <select
              className="paper-input"
              value={branch}
              onChange={(e) => setBranch(e.target.value as RelativeBranch)}
            >
              {(Object.keys(BRANCH_LABELS) as RelativeBranch[]).map((key) => (
                <option key={key} value={key}>
                  {BRANCH_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Petit mot / spécialité
          </label>
          <textarea
            rows={3}
            className="paper-input resize-none"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Un petit mot tendre ou un clin d’œil amusant…"
          />
        </div>
      </form>
    </SheetModal>
  );
}
