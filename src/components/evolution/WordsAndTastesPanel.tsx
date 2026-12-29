import { useRef, useState } from 'react';
import {
  Edit3,
  MessageCircleHeart,
  Pause,
  Play,
  Plus,
  Trash2,
  Utensils,
} from 'lucide-react';
import { createId, db } from '../../db/database';
import { useAudioUrl } from '../../hooks/useAudioUrl';
import { formatFrenchShortDate, todayInputDate } from '../../lib/dates';
import {
  TASTE_CATEGORIES,
  type FirstWordEntry,
  type StoredAudioClip,
  type TasteCategory,
  type TasteDiscoveryEntry,
  type TasteReaction,
} from '../../types/models';
import { useMusicBox } from '../audio/MusicBoxProvider';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { SheetModal } from '../ui/SheetModal';
import { useToast } from '../ui/Toast';

interface WordsAndTastesPanelProps {
  firstName: string;
  firstWords: FirstWordEntry[];
  tastes: TasteDiscoveryEntry[];
  audioClips: StoredAudioClip[];
}

const REACTION_META: Record<
  TasteReaction,
  { emoji: string; label: string; bg: string; ink: string }
> = {
  loved: {
    emoji: '😍',
    label: 'Adoré',
    bg: 'var(--accent-sage-soft)',
    ink: 'var(--accent-sage)',
  },
  neutral: {
    emoji: '🤔',
    label: 'Curieux',
    bg: 'var(--accent-gold-soft)',
    ink: 'var(--accent-gold-ink)',
  },
  grimace: {
    emoji: '😖',
    label: 'Grimace',
    bg: 'var(--accent-peach-soft)',
    ink: 'var(--accent-peach-ink)',
  },
};

const QUICK_FOOD_SUGGESTIONS: Array<{ food: string; category: TasteCategory }> = [
  { food: 'Carotte', category: 'Légume' },
  { food: 'Courgette', category: 'Légume' },
  { food: 'Patate douce', category: 'Légume' },
  { food: 'Pomme', category: 'Fruit' },
  { food: 'Poire', category: 'Fruit' },
  { food: 'Banane', category: 'Fruit' },
  { food: 'Avocat', category: 'Fruit' },
  { food: 'Brocoli', category: 'Légume' },
  { food: 'Haricots verts', category: 'Légume' },
];

export function WordsAndTastesPanel({
  firstName,
  firstWords,
  tastes,
  audioClips,
}: WordsAndTastesPanelProps) {
  const { showToast } = useToast();
  const [section, setSection] = useState<'words' | 'tastes'>('words');

  // Words state
  const [wordSheetOpen, setWordSheetOpen] = useState(false);
  const [editingWord, setEditingWord] = useState<FirstWordEntry | null>(null);
  const [wordToDelete, setWordToDelete] = useState<FirstWordEntry | null>(null);
  const [spoken, setSpoken] = useState('');
  const [meaning, setMeaning] = useState('');
  const [wordDate, setWordDate] = useState(todayInputDate());
  const [wordNote, setWordNote] = useState('');
  const [wordAudioId, setWordAudioId] = useState('');

  // Tastes state
  const [reactionFilter, setReactionFilter] = useState<TasteReaction | 'ALL'>('ALL');
  const [tasteSheetOpen, setTasteSheetOpen] = useState(false);
  const [editingTaste, setEditingTaste] = useState<TasteDiscoveryEntry | null>(null);
  const [tasteToDelete, setTasteToDelete] = useState<TasteDiscoveryEntry | null>(null);
  const [food, setFood] = useState('');
  const [tasteCat, setTasteCat] = useState<TasteCategory>('Légume');
  const [reaction, setReaction] = useState<TasteReaction>('loved');
  const [texture, setTexture] = useState('Purée lisse');
  const [tasteDate, setTasteDate] = useState(todayInputDate());
  const [tasteNote, setTasteNote] = useState('');

  const sortedWords = [...firstWords].sort((a, b) => b.date.localeCompare(a.date));
  const sortedTastes = [...tastes]
    .filter((t) => reactionFilter === 'ALL' || t.reaction === reactionFilter)
    .sort((a, b) => b.date.localeCompare(a.date));

  const reactionCounts: Record<TasteReaction, number> = {
    loved: tastes.filter((t) => t.reaction === 'loved').length,
    neutral: tastes.filter((t) => t.reaction === 'neutral').length,
    grimace: tastes.filter((t) => t.reaction === 'grimace').length,
  };

  const openWordEditor = (entry?: FirstWordEntry) => {
    setEditingWord(entry || null);
    setSpoken(entry?.spoken || '');
    setMeaning(entry?.meaning || '');
    setWordDate(entry?.date || todayInputDate());
    setWordNote(entry?.note || '');
    setWordAudioId(entry?.audioClipId || '');
    setWordSheetOpen(true);
  };

  const handleSaveWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!spoken.trim()) return;
    await db.firstWords.put({
      id: editingWord?.id || createId('fw'),
      date: wordDate || todayInputDate(),
      spoken: spoken.trim(),
      meaning: meaning.trim(),
      note: wordNote.trim(),
      audioClipId: wordAudioId || undefined,
      createdAt: editingWord?.createdAt || new Date().toISOString(),
    });
    showToast(editingWord ? 'Mot mis à jour' : 'Nouveau mot enregistré');
    setWordSheetOpen(false);
  };

  const handleDeleteWord = async () => {
    if (!wordToDelete) return;
    await db.firstWords.delete(wordToDelete.id);
    setWordToDelete(null);
    setWordSheetOpen(false);
    showToast('Mot retiré du lexique');
  };

  const openTasteEditor = (
    entry?: TasteDiscoveryEntry,
    prefill?: { food: string; category: TasteCategory }
  ) => {
    setEditingTaste(entry || null);
    setFood(entry?.food || prefill?.food || '');
    setTasteCat(entry?.category || prefill?.category || 'Légume');
    setReaction(entry?.reaction || 'loved');
    setTexture(entry?.texture || 'Purée lisse');
    setTasteDate(entry?.date || todayInputDate());
    setTasteNote(entry?.note || '');
    setTasteSheetOpen(true);
  };

  const handleSaveTaste = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!food.trim()) return;
    await db.tastes.put({
      id: editingTaste?.id || createId('taste'),
      date: tasteDate || todayInputDate(),
      food: food.trim(),
      category: tasteCat,
      reaction,
      texture: texture.trim(),
      note: tasteNote.trim(),
      createdAt: editingTaste?.createdAt || new Date().toISOString(),
    });
    showToast(editingTaste ? 'Fiche goût mise à jour' : `${food.trim()} ajouté !`);
    setTasteSheetOpen(false);
  };

  const handleDeleteTaste = async () => {
    if (!tasteToDelete) return;
    await db.tastes.delete(tasteToDelete.id);
    setTasteToDelete(null);
    setTasteSheetOpen(false);
    showToast('Aliment retiré');
  };

  return (
    <div className="space-y-4">
      {/* Sub-toggle */}
      <div className="flex items-center justify-between gap-2">
        <div
          className="inline-flex rounded-full p-0.5"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        >
          <button
            type="button"
            onClick={() => setSection('words')}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all"
            style={{
              backgroundColor: section === 'words' ? 'var(--bg-card)' : 'transparent',
              color: section === 'words' ? 'var(--ink-primary)' : 'var(--ink-muted)',
              boxShadow: section === 'words' ? 'var(--shadow-card)' : 'none',
            }}
          >
            <MessageCircleHeart className="h-3.5 w-3.5" />
            Premiers mots ({firstWords.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('tastes')}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all"
            style={{
              backgroundColor: section === 'tastes' ? 'var(--bg-card)' : 'transparent',
              color: section === 'tastes' ? 'var(--ink-primary)' : 'var(--ink-muted)',
              boxShadow: section === 'tastes' ? 'var(--shadow-card)' : 'none',
            }}
          >
            <Utensils className="h-3.5 w-3.5" />
            Goûts ({tastes.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => (section === 'words' ? openWordEditor() : openTasteEditor())}
          className="btn-primary shrink-0 px-3 py-1.5 text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          {section === 'words' ? 'Mot' : 'Aliment'}
        </button>
      </div>

      {section === 'words' ? (
        sortedWords.length === 0 ? (
          <div className="paper-card px-5 py-9 text-center">
            <div
              className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--accent-peach-soft)', color: 'var(--accent-peach-ink)' }}
            >
              <MessageCircleHeart className="h-6 w-6" />
            </div>
            <h2
              className="font-serif-editorial mt-3 text-lg font-medium"
              style={{ color: 'var(--ink-primary)' }}
            >
              Le petit lexique de {firstName}
            </h2>
            <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
              Notez ses tout premiers « Areuh », ses mots rigolos et sa traduction secrète — et
              associez même un extrait audio de la Boîte à voix.
            </p>
            <button type="button" onClick={() => openWordEditor()} className="btn-primary mt-4 text-xs">
              Noter un premier mot
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {sortedWords.map((w) => (
              <WordCard key={w.id} entry={w} onEdit={() => openWordEditor(w)} />
            ))}
          </div>
        )
      ) : (
        <div className="space-y-3.5">
          {/* Reaction Filter Pills */}
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(REACTION_META) as TasteReaction[]).map((key) => {
              const meta = REACTION_META[key];
              const active = reactionFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setReactionFilter(active ? 'ALL' : key)}
                  className="paper-card flex flex-col items-center py-2.5 text-center transition-all"
                  style={{
                    backgroundColor: active ? meta.bg : 'var(--bg-card)',
                    borderColor: active ? meta.ink : 'var(--border-soft)',
                  }}
                >
                  <span className="text-lg">{meta.emoji}</span>
                  <span
                    className="mt-0.5 text-[11px] font-semibold"
                    style={{ color: active ? meta.ink : 'var(--ink-primary)' }}
                  >
                    {meta.label}
                  </span>
                  <span className="tabular-nums text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                    {reactionCounts[key]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quick Food Suggestions */}
          <section className="paper-card p-3.5">
            <p className="mb-2 text-[11px] font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Ajouts rapides (diversification 4–6 mois+)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_FOOD_SUGGESTIONS.map((item) => (
                <button
                  key={item.food}
                  type="button"
                  onClick={() => openTasteEditor(undefined, item)}
                  className="rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors hover:opacity-80"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  + {item.food}
                </button>
              ))}
            </div>
          </section>

          {sortedTastes.length === 0 ? (
            <div className="paper-card px-5 py-8 text-center">
              <div
                className="mx-auto flex h-11 w-11 items-center justify-center rounded-full"
                style={{ backgroundColor: 'var(--accent-sage-soft)', color: 'var(--accent-sage)' }}
              >
                <Utensils className="h-5 w-5" />
              </div>
              <p className="mt-2.5 text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
                {tastes.length === 0
                  ? 'Prêt pour ses premières purées (vers 4–6 mois)\u00A0!'
                  : 'Aucun aliment pour cette réaction'}
              </p>
              <p className="mx-auto mt-1 max-w-xs text-xs" style={{ color: 'var(--ink-muted)' }}>
                {tastes.length === 0
                  ? 'Touchez un aliment suggéré ci-dessus pour garder ses premières grimaces et ses coups de cœur.'
                  : 'Touchez le filtre actif pour tout afficher.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {sortedTastes.map((t) => {
                const meta = REACTION_META[t.reaction];
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => openTasteEditor(t)}
                    className="paper-card flex w-full items-center gap-3 p-3.5 text-left transition-transform active:scale-[0.99]"
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl"
                      style={{ backgroundColor: meta.bg }}
                    >
                      {meta.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
                        {t.food}
                      </p>
                      <p className="truncate text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                        {t.category}
                        {t.texture ? ` · ${t.texture}` : ''} · {formatFrenchShortDate(t.date)}
                      </p>
                      {t.note && (
                        <p className="mt-0.5 truncate text-xs italic" style={{ color: 'var(--ink-secondary)' }}>
                          {t.note}
                        </p>
                      )}
                    </div>
                    <span
                      className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{ backgroundColor: meta.bg, color: meta.ink }}
                    >
                      {meta.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Word Editor Sheet */}
      <SheetModal
        open={wordSheetOpen}
        onClose={() => setWordSheetOpen(false)}
        title={editingWord ? 'Modifier le mot' : 'Noter un premier mot'}
        subtitle="Le dictionnaire tendre et rigolo de Marius"
        footer={
          <div className="flex items-center justify-between gap-2">
            {editingWord ? (
              <button
                type="button"
                onClick={() => setWordToDelete(editingWord)}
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
                onClick={() => setWordSheetOpen(false)}
                className="btn-secondary"
              >
                Annuler
              </button>
              <button
                type="submit"
                form="word-editor-form"
                disabled={!spoken.trim()}
                className="btn-primary"
              >
                Enregistrer
              </button>
            </div>
          </div>
        }
      >
        <form id="word-editor-form" onSubmit={handleSaveWord} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                Ce qu’il dit *
              </label>
              <input
                type="text"
                required
                className="paper-input"
                value={spoken}
                onChange={(e) => setSpoken(e.target.value)}
                placeholder="Ex. Areuh, Babou…"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                Date
              </label>
              <input
                type="date"
                className="paper-input tabular-nums"
                value={wordDate}
                onChange={(e) => setWordDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Ce que ça veut dire
            </label>
            <input
              type="text"
              className="paper-input"
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              placeholder="Ex. Sa première discussion du matin"
            />
          </div>

          {audioClips.length > 0 && (
            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                Associer une note vocale (optionnel)
              </label>
              <select
                className="paper-input"
                value={wordAudioId}
                onChange={(e) => setWordAudioId(e.target.value)}
              >
                <option value="">Aucune</option>
                {audioClips.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.category})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Anecdote (optionnel)
            </label>
            <textarea
              rows={2}
              className="paper-input resize-none"
              value={wordNote}
              onChange={(e) => setWordNote(e.target.value)}
              placeholder="Dans quel contexte il l’a prononcé…"
            />
          </div>
        </form>
      </SheetModal>

      {/* Taste Editor Sheet */}
      <SheetModal
        open={tasteSheetOpen}
        onClose={() => setTasteSheetOpen(false)}
        title={editingTaste ? 'Modifier la découverte' : 'Nouvel aliment goûté'}
        subtitle="Souvenir des premières cuillères et grimaces"
        footer={
          <div className="flex items-center justify-between gap-2">
            {editingTaste ? (
              <button
                type="button"
                onClick={() => setTasteToDelete(editingTaste)}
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
                onClick={() => setTasteSheetOpen(false)}
                className="btn-secondary"
              >
                Annuler
              </button>
              <button
                type="submit"
                form="taste-editor-form"
                disabled={!food.trim()}
                className="btn-primary"
              >
                Enregistrer
              </button>
            </div>
          </div>
        }
      >
        <form id="taste-editor-form" onSubmit={handleSaveTaste} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                Aliment *
              </label>
              <input
                type="text"
                required
                className="paper-input"
                value={food}
                onChange={(e) => setFood(e.target.value)}
                placeholder="Ex. Carotte"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                Catégorie
              </label>
              <select
                className="paper-input"
                value={tasteCat}
                onChange={(e) => setTasteCat(e.target.value as TasteCategory)}
              >
                {TASTE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Réaction
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(REACTION_META) as TasteReaction[]).map((key) => {
                const meta = REACTION_META[key];
                const active = reaction === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setReaction(key)}
                    className="flex flex-col items-center gap-0.5 rounded-2xl border py-2.5 text-xs font-semibold"
                    style={{
                      backgroundColor: active ? meta.bg : 'var(--bg-subtle)',
                      borderColor: active ? meta.ink : 'var(--border-soft)',
                      color: active ? meta.ink : 'var(--ink-secondary)',
                    }}
                  >
                    <span className="text-xl">{meta.emoji}</span>
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                Texture
              </label>
              <input
                type="text"
                className="paper-input"
                value={texture}
                onChange={(e) => setTexture(e.target.value)}
                placeholder="Purée lisse, compote…"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
                Date
              </label>
              <input
                type="date"
                className="paper-input tabular-nums"
                value={tasteDate}
                onChange={(e) => setTasteDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              Note (optionnel)
            </label>
            <textarea
              rows={2}
              className="paper-input resize-none"
              value={tasteNote}
              onChange={(e) => setTasteNote(e.target.value)}
              placeholder="Il a tout fini ou en a mis partout sur le bavoir ?"
            />
          </div>
        </form>
      </SheetModal>

      <ConfirmDialog
        open={Boolean(wordToDelete)}
        title="Retirer ce mot ?"
        message={`Voulez-vous supprimer « ${wordToDelete?.spoken || ''} » du lexique ?`}
        confirmLabel="Retirer"
        danger
        onConfirm={handleDeleteWord}
        onCancel={() => setWordToDelete(null)}
      />

      <ConfirmDialog
        open={Boolean(tasteToDelete)}
        title="Retirer cet aliment ?"
        message={`Voulez-vous supprimer « ${tasteToDelete?.food || ''} » ?`}
        confirmLabel="Retirer"
        danger
        onConfirm={handleDeleteTaste}
        onCancel={() => setTasteToDelete(null)}
      />
    </div>
  );
}

function WordCard({
  entry,
  onEdit,
}: {
  entry: FirstWordEntry;
  onEdit: () => void;
}) {
  const { pauseForVoice } = useMusicBox();
  const audioUrl = useAudioUrl(entry.audioClipId);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const togglePlay = async () => {
    if (!audioRef.current || !audioUrl) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      pauseForVoice();
      try {
        await audioRef.current.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  return (
    <article className="paper-card p-4">
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={() => setPlaying(false)}
        />
      )}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3
              className="font-serif-editorial text-xl font-medium"
              style={{ color: 'var(--accent-sage)' }}
            >
              « {entry.spoken} »
            </h3>
            {audioUrl && (
              <button
                type="button"
                data-voice-audio="true"
                onClick={togglePlay}
                aria-label="Écouter la note associée"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white"
                style={{ backgroundColor: 'var(--accent-peach-ink)' }}
              >
                {playing ? (
                  <Pause className="h-3 w-3 fill-current" />
                ) : (
                  <Play className="ml-0.5 h-3 w-3 fill-current" />
                )}
              </button>
            )}
          </div>
          {entry.meaning && (
            <p className="mt-0.5 text-sm font-medium" style={{ color: 'var(--ink-primary)' }}>
              → {entry.meaning}
            </p>
          )}
          {entry.note && (
            <p className="mt-1 text-xs italic" style={{ color: 'var(--ink-secondary)' }}>
              {entry.note}
            </p>
          )}
          <p className="mt-1.5 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            {formatFrenchShortDate(entry.date)}
          </p>
        </div>

        <button
          type="button"
          onClick={onEdit}
          aria-label={`Modifier ${entry.spoken}`}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
        >
          <Edit3 className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
}
