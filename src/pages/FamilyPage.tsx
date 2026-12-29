import { useState } from 'react';
import {
  Edit3,
  Eye,
  EyeOff,
  Feather,
  GitFork,
  LayoutGrid,
  Lock,
  Plus,
  Smartphone,
  Sparkles,
  Users,
} from 'lucide-react';
import { db, deletePhotoIfUnused } from '../db/database';
import { calculateBabyAge, formatFrenchDate, formatFrenchShortDate } from '../lib/dates';
import { playEnvelopeOpen, playEnvelopeSeal } from '../lib/soundEngine';
import type {
  AppSettings,
  BabyProfile,
  GuestbookEntry,
  RelativeCard,
} from '../types/models';
import { FamilyTreeView } from '../components/family/FamilyTreeView';
import { GuestbookEditorSheet } from '../components/family/GuestbookEditorSheet';
import { GuestKioskModal } from '../components/family/GuestKioskModal';
import { RelativeEditorSheet } from '../components/family/RelativeEditorSheet';
import { useCelebration } from '../components/ui/CelebrationOverlay';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { PhotoImage } from '../components/ui/PhotoImage';
import { useToast } from '../components/ui/Toast';

interface FamilyPageProps {
  profile: BabyProfile;
  relatives: RelativeCard[];
  guestbook: GuestbookEntry[];
  settings: AppSettings;
}

export function FamilyPage({
  profile,
  relatives,
  guestbook,
  settings,
}: FamilyPageProps) {
  const { showToast } = useToast();
  const { celebrate } = useCelebration();
  const [subTab, setSubTab] = useState<'relatives' | 'guestbook'>('relatives');
  const [familyView, setFamilyView] = useState<'grid' | 'tree'>('grid');
  const [kioskOpen, setKioskOpen] = useState(false);

  const [relativeSheetOpen, setRelativeSheetOpen] = useState(false);
  const [editingRelative, setEditingRelative] = useState<RelativeCard | null>(null);
  const [relativeToDelete, setRelativeToDelete] = useState<RelativeCard | null>(null);

  const [guestSheetOpen, setGuestSheetOpen] = useState(false);
  const [editingGuest, setEditingGuest] = useState<GuestbookEntry | null>(null);
  const [guestToDelete, setGuestToDelete] = useState<GuestbookEntry | null>(null);

  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());

  const age = calculateBabyAge(profile.birthDate);
  const sortedRelatives = [...relatives].sort((a, b) => a.order - b.order);
  const sortedGuestbook = [...guestbook].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        playEnvelopeSeal();
      } else {
        next.add(id);
        playEnvelopeOpen();
        celebrate('stars');
      }
      return next;
    });
  };

  const handleDeleteRelative = async () => {
    if (!relativeToDelete) return;
    await db.relatives.delete(relativeToDelete.id);
    if (relativeToDelete.photoId) {
      await deletePhotoIfUnused(relativeToDelete.photoId);
    }
    setRelativeToDelete(null);
    setRelativeSheetOpen(false);
    showToast('Fiche retirée du trombinoscope');
  };

  const handleDeleteGuest = async () => {
    if (!guestToDelete) return;
    await db.guestbook.delete(guestToDelete.id);
    setGuestToDelete(null);
    setGuestSheetOpen(false);
    showToast('Message supprimé');
  };

  const initialsOf = (name: string) => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  return (
    <div className="animate-page-reveal space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1
            className="font-serif-editorial text-2xl font-medium tracking-tight"
            style={{ color: 'var(--ink-primary)' }}
          >
            Proches
          </h1>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            Sa famille &amp; les vœux pour ses 18 ans
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (subTab === 'relatives') {
              setEditingRelative(null);
              setRelativeSheetOpen(true);
            } else {
              setEditingGuest(null);
              setGuestSheetOpen(true);
            }
          }}
          className="btn-primary shrink-0 px-3.5 py-2 text-xs"
        >
          <Plus className="h-4 w-4" />
          {subTab === 'relatives' ? 'Proche' : 'Message'}
        </button>
      </div>

      {/* Segmented Control */}
      <div
        className="grid grid-cols-2 rounded-2xl p-1"
        style={{ backgroundColor: 'var(--bg-subtle)' }}
      >
        <button
          type="button"
          onClick={() => setSubTab('relatives')}
          className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all"
          style={{
            backgroundColor: subTab === 'relatives' ? 'var(--bg-card)' : 'transparent',
            color: subTab === 'relatives' ? 'var(--ink-primary)' : 'var(--ink-muted)',
            boxShadow: subTab === 'relatives' ? 'var(--shadow-card)' : 'none',
          }}
        >
          <Users className="h-3.5 w-3.5" />
          Trombinoscope ({relatives.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('guestbook')}
          className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all"
          style={{
            backgroundColor: subTab === 'guestbook' ? 'var(--bg-card)' : 'transparent',
            color: subTab === 'guestbook' ? 'var(--ink-primary)' : 'var(--ink-muted)',
            boxShadow: subTab === 'guestbook' ? 'var(--shadow-card)' : 'none',
          }}
        >
          <Feather className="h-3.5 w-3.5" />
          Livre d’or ({guestbook.length})
        </button>
      </div>

      {subTab === 'relatives' ? (
        sortedRelatives.length === 0 ? (
          <div className="paper-card px-5 py-10 text-center">
            <div
              className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--accent-sage-soft)', color: 'var(--accent-sage)' }}
            >
              <Users className="h-6 w-6" />
            </div>
            <h2
              className="font-serif-editorial mt-3 text-lg font-medium"
              style={{ color: 'var(--ink-primary)' }}
            >
              Présentez la famille de {profile.firstName}
            </h2>
            <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
              Ajoutez parents, grands-parents, arrière-grands-parents, parrain, marraine, oncles et
              tantes avec leur photo et un petit mot.
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingRelative(null);
                setRelativeSheetOpen(true);
              }}
              className="btn-primary mt-4 text-xs"
            >
              Ajouter le premier proche
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex justify-end">
              <div
                className="inline-flex rounded-full p-0.5"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              >
                <button
                  type="button"
                  onClick={() => setFamilyView('grid')}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition-all"
                  style={{
                    backgroundColor: familyView === 'grid' ? 'var(--bg-card)' : 'transparent',
                    color: familyView === 'grid' ? 'var(--ink-primary)' : 'var(--ink-muted)',
                    boxShadow: familyView === 'grid' ? 'var(--shadow-card)' : 'none',
                  }}
                >
                  <LayoutGrid className="h-3 w-3" />
                  Grille
                </button>
                <button
                  type="button"
                  onClick={() => setFamilyView('tree')}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold transition-all"
                  style={{
                    backgroundColor: familyView === 'tree' ? 'var(--bg-card)' : 'transparent',
                    color: familyView === 'tree' ? 'var(--ink-primary)' : 'var(--ink-muted)',
                    boxShadow: familyView === 'tree' ? 'var(--shadow-card)' : 'none',
                  }}
                >
                  <GitFork className="h-3 w-3" />
                  Arbre
                </button>
              </div>
            </div>

            {familyView === 'tree' ? (
              <FamilyTreeView
                profile={profile}
                relatives={sortedRelatives}
                onEditRelative={(rel) => {
                  setEditingRelative(rel);
                  setRelativeSheetOpen(true);
                }}
              />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {sortedRelatives.map((rel, idx) => {
                  const toneBg =
                    idx % 3 === 0
                      ? 'var(--accent-sage-soft)'
                      : idx % 3 === 1
                        ? 'var(--accent-peach-soft)'
                        : 'var(--accent-slate-soft)';
                  const toneInk =
                    idx % 3 === 0
                      ? 'var(--accent-sage)'
                      : idx % 3 === 1
                        ? 'var(--accent-peach-ink)'
                        : 'var(--accent-slate)';
                  return (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => {
                        setEditingRelative(rel);
                        setRelativeSheetOpen(true);
                      }}
                      className="paper-card flex flex-col items-center p-4 text-center transition-transform active:scale-[0.98]"
                    >
                      <div
                        className="h-16 w-16 overflow-hidden rounded-full border-2"
                        style={{
                          backgroundColor: toneBg,
                          borderColor: 'var(--bg-card)',
                          boxShadow: '0 0 0 1px var(--border-soft)',
                        }}
                      >
                        <PhotoImage
                          photoId={rel.photoId}
                          alt={rel.name}
                          className="h-full w-full object-cover"
                          fallback={
                            <div
                              className="font-serif-editorial flex h-full w-full items-center justify-center text-lg font-medium"
                              style={{ color: toneInk }}
                            >
                              {initialsOf(rel.name)}
                            </div>
                          }
                        />
                      </div>
                      <h3
                        className="font-serif-editorial mt-2.5 text-base font-medium leading-tight"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        {rel.name}
                      </h3>
                      <span
                        className="mt-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        style={{ backgroundColor: toneBg, color: toneInk }}
                      >
                        {rel.relation}
                      </span>
                      {rel.note && (
                        <p
                          className="mt-2 line-clamp-3 text-[11px] leading-snug"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          « {rel.note} »
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )
      ) : (
        <div className="space-y-3.5">
          {/* 18th Birthday Countdown Banner */}
          <div className="paper-card sealed-envelope-card flex items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <p
                className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide"
                style={{ color: 'var(--accent-gold-ink)' }}
              >
                <Lock className="h-3.5 w-3.5" />
                Vœux pour ses 18 ans
              </p>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                {age.valid && age.eighteenthBirthdayDate
                  ? `Ouverture prévue le ${formatFrenchDate(age.eighteenthBirthdayDate)}`
                  : 'Renseignez la date de naissance pour activer le compte à rebours'}
              </p>
            </div>
            {age.valid && (
              <div
                className="shrink-0 rounded-2xl px-3 py-1.5 text-center tabular-nums"
                style={{ backgroundColor: 'var(--bg-card)', color: 'var(--accent-gold-ink)' }}
              >
                <p className="text-sm font-bold leading-tight">
                  {age.yearsRemainingTo18} ans
                </p>
                <p className="text-[10px]">
                  {age.monthsRemainingTo18 > 0
                    ? `${age.monthsRemainingTo18} mois`
                    : `${age.daysUntil18} j`}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setKioskOpen(true)}
            className="btn-secondary w-full text-xs"
          >
            <Smartphone className="h-4 w-4" style={{ color: 'var(--accent-sage)' }} />
            Mode invité (prêter le téléphone)
          </button>

          {sortedGuestbook.length === 0 ? (
            <div className="paper-card px-5 py-10 text-center">
              <div
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
                style={{ backgroundColor: 'var(--accent-gold-soft)', color: 'var(--accent-gold-ink)' }}
              >
                <Feather className="h-6 w-6" />
              </div>
              <h2
                className="font-serif-editorial mt-3 text-lg font-medium"
                style={{ color: 'var(--ink-primary)' }}
              >
                Ouvrez le livre d’or de {profile.firstName}
              </h2>
              <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                Recueillez des vœux, des conseils et des prédictions amusantes — avec l’option de
                les sceller jusqu’à ses 18 ans.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingGuest(null);
                  setGuestSheetOpen(true);
                }}
                className="btn-primary mt-4 text-xs"
              >
                Écrire le premier mot
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedGuestbook.map((entry) => {
                const isRevealed = !entry.sealed || revealedIds.has(entry.id);
                return (
                  <article
                    key={entry.id}
                    className={`paper-card p-4 ${entry.sealed && !isRevealed ? 'sealed-envelope-card' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3
                            className="font-serif-editorial text-base font-medium"
                            style={{ color: 'var(--ink-primary)' }}
                          >
                            {entry.author}
                          </h3>
                          {entry.relation && (
                            <span
                              className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                              style={{
                                backgroundColor: 'var(--bg-subtle)',
                                color: 'var(--ink-secondary)',
                              }}
                            >
                              {entry.relation}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                          {formatFrenchShortDate(entry.createdAt)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingGuest(entry);
                          setGuestSheetOpen(true);
                        }}
                        aria-label={`Modifier le message de ${entry.author}`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--ink-secondary)',
                        }}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {entry.sealed && !isRevealed ? (
                      <div className="mt-3 flex flex-col items-center gap-2 rounded-2xl px-3 py-4 text-center">
                        <span
                          className="animate-shimmer-glow flex h-10 w-10 items-center justify-center rounded-full"
                          style={{
                            backgroundColor: 'var(--bg-card)',
                            color: 'var(--accent-gold-ink)',
                            boxShadow: 'var(--shadow-card)',
                          }}
                        >
                          <Lock className="h-4.5 w-4.5" />
                        </span>
                        <p
                          className="text-xs font-semibold"
                          style={{ color: 'var(--accent-gold-ink)' }}
                        >
                          Lettre scellée jusqu’aux 18 ans
                        </p>
                        {age.valid && (
                          <p className="tabular-nums text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                            Encore {age.daysUntil18.toLocaleString('fr-FR')} jours de mystère
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleReveal(entry.id)}
                          className="btn-secondary mt-1 px-3 py-1.5 text-[11px]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Révéler le message
                        </button>
                      </div>
                    ) : (
                      <div className="animate-envelope-reveal mt-3 space-y-2.5">
                        <p
                          className="whitespace-pre-line text-sm leading-relaxed"
                          style={{ color: 'var(--ink-primary)' }}
                        >
                          « {entry.message} »
                        </p>

                        {entry.prediction && (
                          <div
                            className="flex items-start gap-2 rounded-xl px-3 py-2 text-xs"
                            style={{
                              backgroundColor: 'var(--accent-sage-soft)',
                              color: 'var(--ink-secondary)',
                            }}
                          >
                            <Sparkles
                              className="mt-0.5 h-3.5 w-3.5 shrink-0"
                              style={{ color: 'var(--accent-sage)' }}
                            />
                            <span>
                              <strong style={{ color: 'var(--ink-primary)' }}>
                                Prédiction :
                              </strong>{' '}
                              {entry.prediction}
                            </span>
                          </div>
                        )}

                        {entry.sealed && (
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => toggleReveal(entry.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold"
                              style={{ color: 'var(--accent-gold-ink)' }}
                            >
                              <EyeOff className="h-3.5 w-3.5" />
                              Refermer l’enveloppe
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      <RelativeEditorSheet
        open={relativeSheetOpen}
        editing={editingRelative}
        nextOrder={relatives.length}
        onClose={() => setRelativeSheetOpen(false)}
        onRequestDelete={(r) => setRelativeToDelete(r)}
      />

      <GuestbookEditorSheet
        open={guestSheetOpen}
        editing={editingGuest}
        onClose={() => setGuestSheetOpen(false)}
        onRequestDelete={(g) => setGuestToDelete(g)}
      />

      <ConfirmDialog
        open={Boolean(relativeToDelete)}
        title="Retirer cette fiche ?"
        message={`Voulez-vous retirer ${relativeToDelete?.name || ''} du trombinoscope ?`}
        confirmLabel="Retirer"
        danger
        onConfirm={handleDeleteRelative}
        onCancel={() => setRelativeToDelete(null)}
      />

      <ConfirmDialog
        open={Boolean(guestToDelete)}
        title="Supprimer ce message ?"
        message={`Voulez-vous supprimer le mot de ${guestToDelete?.author || ''} ?`}
        confirmLabel="Supprimer"
        danger
        onConfirm={handleDeleteGuest}
        onCancel={() => setGuestToDelete(null)}
      />

      <GuestKioskModal
        open={kioskOpen}
        onClose={() => setKioskOpen(false)}
        firstName={profile.firstName}
        settings={settings}
      />
    </div>
  );
}
