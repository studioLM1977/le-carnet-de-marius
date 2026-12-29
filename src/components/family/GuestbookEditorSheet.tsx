import { useEffect, useState } from 'react';
import { Lock, Trash2 } from 'lucide-react';
import { createId, db } from '../../db/database';
import { RELATION_SUGGESTIONS } from '../../lib/milestones';
import { playEnvelopeSeal, playMilestoneFanfare } from '../../lib/soundEngine';
import type { GuestbookEntry } from '../../types/models';
import { useCelebration } from '../ui/CelebrationOverlay';
import { SheetModal } from '../ui/SheetModal';
import { useToast } from '../ui/Toast';

interface GuestbookEditorSheetProps {
  open: boolean;
  editing: GuestbookEntry | null;
  onClose: () => void;
  onRequestDelete?: (entry: GuestbookEntry) => void;
}

export function GuestbookEditorSheet({
  open,
  editing,
  onClose,
  onRequestDelete,
}: GuestbookEditorSheetProps) {
  const { showToast } = useToast();
  const { celebrate } = useCelebration();
  const [author, setAuthor] = useState('');
  const [relation, setRelation] = useState('');
  const [message, setMessage] = useState('');
  const [prediction, setPrediction] = useState('');
  const [sealed, setSealed] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setAuthor(editing.author);
      setRelation(editing.relation);
      setMessage(editing.message);
      setPrediction(editing.prediction || '');
      setSealed(editing.sealed);
    } else {
      setAuthor('');
      setRelation('');
      setMessage('');
      setPrediction('');
      setSealed(false);
    }
  }, [open, editing]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !message.trim()) return;

    await db.guestbook.put({
      id: editing?.id || createId('g'),
      author: author.trim(),
      relation: relation.trim(),
      message: message.trim(),
      prediction: prediction.trim(),
      sealed,
      createdAt: editing?.createdAt || new Date().toISOString(),
    });

    if (sealed) {
      playEnvelopeSeal();
      celebrate('stars');
    } else {
      playMilestoneFanfare();
      celebrate('hearts');
    }
    showToast(sealed ? 'Lettre scellée pour ses 18 ans' : 'Message ajouté au livre d’or');
    onClose();
  };

  return (
    <SheetModal
      open={open}
      onClose={onClose}
      title={editing ? 'Modifier le mot' : 'Écrire dans le livre d’or'}
      subtitle="Vœux, conseils et prédictions pour Marius"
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
            <button
              type="submit"
              form="guestbook-form"
              disabled={!author.trim() || !message.trim()}
              className="btn-primary"
            >
              Enregistrer
            </button>
          </div>
        </div>
      }
    >
      <form id="guestbook-form" onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              De la part de *
            </label>
            <input
              type="text"
              required
              className="paper-input"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Nom"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Lien
            </label>
            <input
              type="text"
              list="guest-relations"
              className="paper-input"
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              placeholder="Grand-mère…"
            />
            <datalist id="guest-relations">
              {RELATION_SUGGESTIONS.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Message / Conseil *
          </label>
          <textarea
            rows={4}
            required
            className="paper-input resize-none"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Un vœu, un conseil de vie ou un souvenir à partager…"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Prédiction amusante (optionnel)
          </label>
          <input
            type="text"
            className="paper-input"
            value={prediction}
            onChange={(e) => setPrediction(e.target.value)}
            placeholder="Métier, passion ou ressemblance imaginée…"
          />
        </div>

        <label
          className="flex cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-3"
          style={{
            backgroundColor: sealed ? 'var(--accent-gold-soft)' : 'var(--bg-subtle)',
            borderColor: sealed ? 'rgba(212, 168, 87, 0.5)' : 'var(--border-soft)',
          }}
        >
          <input
            type="checkbox"
            checked={sealed}
            onChange={(e) => setSealed(e.target.checked)}
            className="h-4 w-4 accent-[#966F26]"
          />
          <div className="min-w-0 flex-1">
            <p
              className="flex items-center gap-1.5 text-sm font-semibold"
              style={{ color: 'var(--ink-primary)' }}
            >
              <Lock className="h-3.5 w-3.5" style={{ color: 'var(--accent-gold-ink)' }} />
              Sceller jusqu’aux 18 ans
            </p>
            <p className="text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
              Le message restera caché dans une enveloppe cachetée (révélable au besoin)
            </p>
          </div>
        </label>
      </form>
    </SheetModal>
  );
}
