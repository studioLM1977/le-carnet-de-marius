import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { createId, db, deletePhotoIfUnused } from '../../db/database';
import { todayInputDate } from '../../lib/dates';
import { MOOD_EMOJIS } from '../../lib/milestones';
import { playMilestoneFanfare, playSaveChime } from '../../lib/soundEngine';
import {
  MEMORY_CATEGORIES,
  type MemoryCategory,
  type MemoryEntry,
} from '../../types/models';
import { useCelebration } from '../ui/CelebrationOverlay';
import { PhotoPicker } from '../ui/PhotoPicker';
import { SheetModal } from '../ui/SheetModal';
import { useToast } from '../ui/Toast';

export interface MemoryPrefill {
  title?: string;
  category?: MemoryCategory;
  moodEmoji?: string;
  isMilestone?: boolean;
  milestoneKey?: string;
}

interface MemoryEditorSheetProps {
  open: boolean;
  editing: MemoryEntry | null;
  prefill?: MemoryPrefill | null;
  onClose: () => void;
  onRequestDelete?: (entry: MemoryEntry) => void;
}

export function MemoryEditorSheet({
  open,
  editing,
  prefill,
  onClose,
  onRequestDelete,
}: MemoryEditorSheetProps) {
  const { showToast } = useToast();
  const { celebrate } = useCelebration();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayInputDate());
  const [category, setCategory] = useState<MemoryCategory>('Éveil');
  const [note, setNote] = useState('');
  const [moodEmoji, setMoodEmoji] = useState<string>('😊');
  const [photoId, setPhotoId] = useState<string | undefined>(undefined);
  const [isMilestone, setIsMilestone] = useState(false);
  const [milestoneKey, setMilestoneKey] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTitle(editing.title);
      setDate(editing.date);
      setCategory(editing.category);
      setNote(editing.note);
      setMoodEmoji(editing.moodEmoji || '😊');
      setPhotoId(editing.photoId);
      setIsMilestone(editing.isMilestone);
      setMilestoneKey(editing.milestoneKey);
    } else {
      setTitle(prefill?.title || '');
      setDate(todayInputDate());
      setCategory(prefill?.category || 'Éveil');
      setNote('');
      setMoodEmoji(prefill?.moodEmoji || '😊');
      setPhotoId(undefined);
      setIsMilestone(Boolean(prefill?.isMilestone));
      setMilestoneKey(prefill?.milestoneKey);
    }
  }, [open, editing, prefill]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const now = new Date().toISOString();
    const prevPhotoId = editing?.photoId;

    const record: MemoryEntry = {
      id: editing?.id || createId('s'),
      date: date || todayInputDate(),
      category,
      title: title.trim(),
      note: note.trim(),
      moodEmoji,
      photoId,
      isMilestone,
      milestoneKey: isMilestone ? milestoneKey : undefined,
      createdAt: editing?.createdAt || now,
      updatedAt: now,
    };

    await db.memories.put(record);
    if (prevPhotoId && prevPhotoId !== photoId) {
      await deletePhotoIfUnused(prevPhotoId);
    }

    if (isMilestone && !editing?.isMilestone) {
      playMilestoneFanfare();
      celebrate('stars');
    } else {
      playSaveChime();
    }

    showToast(editing ? 'Souvenir mis à jour' : 'Souvenir ajouté au carnet');
    onClose();
  };

  return (
    <SheetModal
      open={open}
      onClose={onClose}
      title={editing ? 'Modifier le souvenir' : 'Nouveau souvenir'}
      subtitle="Chaque petit instant compte"
      footer={
        <div className="flex items-center justify-between gap-2.5">
          {editing && onRequestDelete ? (
            <button
              type="button"
              onClick={() => onRequestDelete(editing)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-opacity hover:opacity-80"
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
              form="memory-editor-form"
              disabled={!title.trim()}
              className="btn-primary"
            >
              Enregistrer
            </button>
          </div>
        </div>
      }
    >
      <form id="memory-editor-form" onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Titre du souvenir *
          </label>
          <input
            type="text"
            required
            className="paper-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex. 1er vrai sourire au réveil"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Date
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
              Catégorie
            </label>
            <select
              className="paper-input"
              value={category}
              onChange={(e) => setCategory(e.target.value as MemoryCategory)}
            >
              {MEMORY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Humeur / petit clin d’œil
          </label>
          <div className="flex flex-wrap gap-1.5">
            {MOOD_EMOJIS.map((emoji) => {
              const selected = moodEmoji === emoji;
              return (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setMoodEmoji(emoji)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-lg transition-transform hover:scale-105"
                  style={{
                    backgroundColor: selected
                      ? 'var(--accent-sage-soft)'
                      : 'var(--bg-subtle)',
                    boxShadow: selected
                      ? 'inset 0 0 0 1.5px var(--accent-sage)'
                      : 'none',
                  }}
                >
                  {emoji}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
            Texte / Anecdote
          </label>
          <textarea
            rows={4}
            className="paper-input resize-none"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Racontez ce moment, ce que vous avez ressenti, un détail amusant…"
          />
        </div>

        <label
          className="flex cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-3"
          style={{
            backgroundColor: isMilestone ? 'var(--accent-peach-soft)' : 'var(--bg-subtle)',
            borderColor: isMilestone ? 'rgba(224, 168, 144, 0.4)' : 'var(--border-soft)',
          }}
        >
          <input
            type="checkbox"
            checked={isMilestone}
            onChange={(e) => setIsMilestone(e.target.checked)}
            className="h-4 w-4 accent-[#6B9080]"
          />
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
              Marquer comme une « Première fois »
            </p>
            <p className="text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
              Mise en avant dans le tableau de bord et la liste des étapes
            </p>
          </div>
        </label>

        <PhotoPicker photoId={photoId} onChange={setPhotoId} />
      </form>
    </SheetModal>
  );
}
