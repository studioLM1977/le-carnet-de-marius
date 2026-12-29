import { useMemo, useState } from 'react';
import {
  BookHeart,
  CheckCircle2,
  Circle,
  Edit3,
  Mic,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { db, deletePhotoIfUnused } from '../db/database';
import {
  formatFrenchDate,
  formatFrenchShortDate,
  getMonthIndexForDate,
} from '../lib/dates';
import { CATEGORY_META, MILESTONE_SUGGESTIONS } from '../lib/milestones';
import {
  MEMORY_CATEGORIES,
  type BabyProfile,
  type MemoryCategory,
  type MemoryEntry,
  type StoredAudioClip,
} from '../types/models';
import {
  MemoryEditorSheet,
  type MemoryPrefill,
} from '../components/journal/MemoryEditorSheet';
import { VoiceBoxPanel } from '../components/journal/VoiceBoxPanel';
import { VoiceMemoSheet } from '../components/journal/VoiceMemoSheet';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { PhotoImage } from '../components/ui/PhotoImage';
import { useToast } from '../components/ui/Toast';

interface JournalPageProps {
  profile: BabyProfile;
  memories: MemoryEntry[];
  audioClips: StoredAudioClip[];
  onOpenPhoto: (url: string, caption?: string) => void;
  onOpenSearch?: () => void;
}

export function JournalPage({
  profile,
  memories,
  audioClips,
  onOpenPhoto,
  onOpenSearch,
}: JournalPageProps) {
  const { showToast } = useToast();
  const [subTab, setSubTab] = useState<'timeline' | 'milestones' | 'voice'>('timeline');
  const [selectedCategory, setSelectedCategory] = useState<MemoryCategory | 'ALL'>('ALL');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MemoryEntry | null>(null);
  const [prefill, setPrefill] = useState<MemoryPrefill | null>(null);
  const [entryToDelete, setEntryToDelete] = useState<MemoryEntry | null>(null);

  const [voiceSheetOpen, setVoiceSheetOpen] = useState(false);
  const [editingVoice, setEditingVoice] = useState<StoredAudioClip | null>(null);
  const [voiceToDelete, setVoiceToDelete] = useState<StoredAudioClip | null>(null);

  const availableMonths = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of memories) {
      const idx = getMonthIndexForDate(profile.birthDate, m.date);
      if (idx !== null) {
        map.set(`M${idx}`, `${idx === 0 ? 'M0 (1er mois)' : `M${idx}`}`);
      } else if (m.date?.length >= 7) {
        const key = m.date.slice(0, 7);
        const [y, mo] = key.split('-');
        const label = new Intl.DateTimeFormat('fr-FR', {
          month: 'short',
          year: 'numeric',
        }).format(new Date(Number(y), Number(mo) - 1, 1));
        map.set(key, label);
      }
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [memories, profile.birthDate]);

  const filteredMemories = useMemo(() => {
    return [...memories]
      .filter((entry) => {
        if (selectedCategory !== 'ALL' && entry.category !== selectedCategory) {
          return false;
        }
        if (selectedMonth !== 'ALL') {
          if (selectedMonth.startsWith('M')) {
            const targetIdx = Number(selectedMonth.slice(1));
            if (getMonthIndexForDate(profile.birthDate, entry.date) !== targetIdx) {
              return false;
            }
          } else if (!entry.date.startsWith(selectedMonth)) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        const diff = b.date.localeCompare(a.date);
        return diff !== 0 ? diff : b.createdAt.localeCompare(a.createdAt);
      });
  }, [memories, selectedCategory, selectedMonth, profile.birthDate]);

  const milestoneByKey = useMemo(() => {
    const map = new Map<string, MemoryEntry>();
    for (const m of memories) {
      if (m.milestoneKey) {
        map.set(m.milestoneKey, m);
      }
    }
    return map;
  }, [memories]);

  const completedCount = MILESTONE_SUGGESTIONS.filter((s) =>
    milestoneByKey.has(s.key)
  ).length;

  const openNewMemory = (nextPrefill?: MemoryPrefill) => {
    setEditingEntry(null);
    setPrefill(nextPrefill || null);
    setEditorOpen(true);
  };

  const openEditMemory = (entry: MemoryEntry) => {
    setEditingEntry(entry);
    setPrefill(null);
    setEditorOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!entryToDelete) return;
    await db.memories.delete(entryToDelete.id);
    if (entryToDelete.photoId) {
      await deletePhotoIfUnused(entryToDelete.photoId);
    }
    setEntryToDelete(null);
    setEditorOpen(false);
    showToast('Souvenir supprimé');
  };

  const handleConfirmDeleteVoice = async () => {
    if (!voiceToDelete) return;
    await db.audioClips.delete(voiceToDelete.id);
    setVoiceToDelete(null);
    setVoiceSheetOpen(false);
    showToast('Note vocale supprimée');
  };

  return (
    <div className="animate-page-reveal space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1
            className="font-serif-editorial text-2xl font-medium tracking-tight"
            style={{ color: 'var(--ink-primary)' }}
          >
            Journal
          </h1>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            Souvenirs, premières fois &amp; boîte à voix
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Rechercher"
              className="flex h-9 w-9 items-center justify-center rounded-full border"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-soft)',
                color: 'var(--ink-secondary)',
              }}
            >
              <Search className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (subTab === 'voice') {
                setEditingVoice(null);
                setVoiceSheetOpen(true);
              } else {
                openNewMemory();
              }
            }}
            className="btn-primary shrink-0 px-3.5 py-2 text-xs"
          >
            {subTab === 'voice' ? <Mic className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {subTab === 'voice' ? 'Audio' : 'Ajouter'}
          </button>
        </div>
      </div>

      {/* 3-Tab Segmented Control */}
      <div
        className="grid grid-cols-3 gap-1 rounded-2xl p-1"
        style={{ backgroundColor: 'var(--bg-subtle)' }}
      >
        <button
          type="button"
          onClick={() => setSubTab('timeline')}
          className="flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-all"
          style={{
            backgroundColor: subTab === 'timeline' ? 'var(--bg-card)' : 'transparent',
            color: subTab === 'timeline' ? 'var(--ink-primary)' : 'var(--ink-muted)',
            boxShadow: subTab === 'timeline' ? 'var(--shadow-card)' : 'none',
          }}
        >
          <BookHeart className="h-3.5 w-3.5" />
          Frise ({memories.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('milestones')}
          className="flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-all"
          style={{
            backgroundColor: subTab === 'milestones' ? 'var(--bg-card)' : 'transparent',
            color: subTab === 'milestones' ? 'var(--ink-primary)' : 'var(--ink-muted)',
            boxShadow: subTab === 'milestones' ? 'var(--shadow-card)' : 'none',
          }}
        >
          <Sparkles className="h-3.5 w-3.5" />
          1ères fois ({completedCount})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('voice')}
          className="flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-all"
          style={{
            backgroundColor: subTab === 'voice' ? 'var(--bg-card)' : 'transparent',
            color: subTab === 'voice' ? 'var(--ink-primary)' : 'var(--ink-muted)',
            boxShadow: subTab === 'voice' ? 'var(--shadow-card)' : 'none',
          }}
        >
          <Mic className="h-3.5 w-3.5" />
          Voix ({audioClips.length})
        </button>
      </div>

      {subTab === 'timeline' ? (
        <>
          {/* Category Filters */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor:
                  selectedCategory === 'ALL' ? 'var(--accent-sage)' : 'var(--bg-card)',
                color: selectedCategory === 'ALL' ? '#ffffff' : 'var(--ink-secondary)',
                border: '1px solid var(--border-soft)',
              }}
            >
              Tous
            </button>
            {MEMORY_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              const meta = CATEGORY_META[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className="shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-sage)' : 'var(--bg-card)',
                    color: active ? '#ffffff' : 'var(--ink-secondary)',
                    border: '1px solid var(--border-soft)',
                  }}
                >
                  {meta.emoji} {cat}
                </button>
              );
            })}
          </div>

          {availableMonths.length > 0 && (
            <div className="flex items-center justify-end">
              <select
                aria-label="Filtrer par mois"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="paper-input w-auto rounded-full px-3.5 py-1.5 text-xs font-medium"
              >
                <option value="ALL">Tous les mois</option>
                {availableMonths.map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {filteredMemories.length === 0 ? (
            <div className="paper-card px-5 py-10 text-center">
              <div
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
                style={{ backgroundColor: 'var(--accent-sage-soft)', color: 'var(--accent-sage)' }}
              >
                <BookHeart className="h-6 w-6" />
              </div>
              <h2
                className="font-serif-editorial mt-3 text-lg font-medium"
                style={{ color: 'var(--ink-primary)' }}
              >
                {memories.length === 0
                  ? `Ajoutez le premier souvenir de ${profile.firstName}`
                  : 'Aucun souvenir pour ce filtre'}
              </h2>
              <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                {memories.length === 0
                  ? 'Notez ses petits sourires, ses siestes paisibles, vos promenades et gardez une photo souvenir.'
                  : 'Essayez une autre catégorie ou affichez tous les mois.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (memories.length === 0) {
                    openNewMemory();
                  } else {
                    setSelectedCategory('ALL');
                    setSelectedMonth('ALL');
                  }
                }}
                className="btn-primary mt-4 text-xs"
              >
                {memories.length === 0 ? 'Écrire un premier souvenir' : 'Réinitialiser les filtres'}
              </button>
            </div>
          ) : (
            <div className="relative space-y-3.5 pl-4">
              <div
                className="absolute bottom-2 left-[5px] top-2 w-px"
                style={{ backgroundColor: 'var(--border-medium)' }}
              />
              {filteredMemories.map((entry) => {
                const meta = CATEGORY_META[entry.category];
                return (
                  <article key={entry.id} className="paper-card relative overflow-hidden p-4">
                    <span
                      className="absolute -left-[15px] top-6 h-2.5 w-2.5 rounded-full border-2"
                      style={{
                        backgroundColor: entry.isMilestone
                          ? 'var(--accent-peach)'
                          : 'var(--accent-sage)',
                        borderColor: 'var(--bg-canvas)',
                      }}
                    />

                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                          style={{
                            backgroundColor: meta.bgVar,
                            color: meta.colorVar,
                          }}
                        >
                          {meta.emoji} {entry.category}
                        </span>
                        {entry.isMilestone && (
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                            style={{
                              backgroundColor: 'var(--accent-peach-soft)',
                              color: 'var(--accent-peach-ink)',
                            }}
                          >
                            <Sparkles className="h-2.5 w-2.5" />
                            1ère fois
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => openEditMemory(entry)}
                        aria-label={`Modifier ${entry.title}`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors hover:opacity-80"
                        style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <h3
                      className="font-serif-editorial mt-2 text-lg font-medium leading-snug"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {entry.moodEmoji ? `${entry.moodEmoji} ` : ''}
                      {entry.title}
                    </h3>

                    <p className="mt-0.5 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                      {formatFrenchDate(entry.date)}
                    </p>

                    {entry.note && (
                      <p
                        className="mt-2.5 whitespace-pre-line text-sm leading-relaxed"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {entry.note}
                      </p>
                    )}

                    {entry.photoId && (
                      <div
                        className="mt-3 overflow-hidden rounded-2xl border"
                        style={{ borderColor: 'var(--border-soft)', maxHeight: '260px' }}
                      >
                        <PhotoImage
                          photoId={entry.photoId}
                          alt={entry.title}
                          className="h-full max-h-[260px] w-full object-cover"
                          onClick={(url) => onOpenPhoto(url, entry.title)}
                        />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      ) : subTab === 'milestones' ? (
        <div className="space-y-2.5">
          <div
            className="paper-card flex items-center justify-between gap-4 p-4"
            style={{ backgroundColor: 'var(--accent-peach-soft)', borderColor: 'rgba(224,168,144,0.3)' }}
          >
            <div>
              <p className="text-xs font-semibold" style={{ color: 'var(--accent-peach-ink)' }}>
                Progression des grandes étapes
              </p>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Touchez une étape pour la dater, ajouter un mot ou une photo.
              </p>
            </div>
            <span
              className="tabular-nums shrink-0 rounded-full px-3 py-1 text-sm font-semibold"
              style={{ backgroundColor: 'var(--bg-card)', color: 'var(--accent-peach-ink)' }}
            >
              {completedCount}/{MILESTONE_SUGGESTIONS.length}
            </span>
          </div>

          <div className="space-y-2">
            {MILESTONE_SUGGESTIONS.map((item) => {
              const linked = milestoneByKey.get(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    if (linked) {
                      openEditMemory(linked);
                    } else {
                      openNewMemory({
                        title: item.title,
                        category: item.category,
                        moodEmoji: item.emoji,
                        isMilestone: true,
                        milestoneKey: item.key,
                      });
                    }
                  }}
                  className="paper-card flex w-full items-center gap-3 p-3.5 text-left transition-transform active:scale-[0.99]"
                >
                  {linked ? (
                    <CheckCircle2
                      className="h-5.5 w-5.5 shrink-0"
                      style={{ color: 'var(--accent-sage)' }}
                    />
                  ) : (
                    <Circle
                      className="h-5.5 w-5.5 shrink-0"
                      style={{ color: 'var(--border-medium)' }}
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p
                      className="text-sm font-semibold"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {item.emoji} {item.title}
                    </p>
                    <p
                      className="mt-0.5 truncate text-xs"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {linked
                        ? `Enregistré le ${formatFrenchShortDate(linked.date)}${linked.note ? ` · ${linked.note}` : ''}`
                        : item.hint}
                    </p>
                  </div>
                  <span
                    className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                    style={{
                      backgroundColor: linked
                        ? 'var(--accent-sage-soft)'
                        : 'var(--bg-subtle)',
                      color: linked ? 'var(--accent-sage)' : 'var(--ink-secondary)',
                    }}
                  >
                    {linked ? 'Voir' : 'Noter'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <VoiceBoxPanel
          clips={audioClips}
          firstName={profile.firstName}
          onAdd={() => {
            setEditingVoice(null);
            setVoiceSheetOpen(true);
          }}
          onEdit={(clip) => {
            setEditingVoice(clip);
            setVoiceSheetOpen(true);
          }}
        />
      )}

      <MemoryEditorSheet
        open={editorOpen}
        editing={editingEntry}
        prefill={prefill}
        onClose={() => setEditorOpen(false)}
        onRequestDelete={(entry) => setEntryToDelete(entry)}
      />

      <VoiceMemoSheet
        open={voiceSheetOpen}
        editing={editingVoice}
        onClose={() => setVoiceSheetOpen(false)}
        onRequestDelete={(clip) => setVoiceToDelete(clip)}
      />

      <ConfirmDialog
        open={Boolean(entryToDelete)}
        title="Supprimer ce souvenir ?"
        message={`Voulez-vous vraiment retirer « ${entryToDelete?.title || ''} » du carnet ?`}
        confirmLabel="Supprimer"
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => setEntryToDelete(null)}
      />

      <ConfirmDialog
        open={Boolean(voiceToDelete)}
        title="Supprimer cette note vocale ?"
        message={`Voulez-vous vraiment retirer « ${voiceToDelete?.title || ''} » de la boîte à voix ?`}
        confirmLabel="Supprimer"
        danger
        onConfirm={handleConfirmDeleteVoice}
        onCancel={() => setVoiceToDelete(null)}
      />
    </div>
  );
}
