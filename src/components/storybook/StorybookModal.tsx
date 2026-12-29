import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Baby,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Lock,
  Music,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAllPhotoUrls } from '../../hooks/usePhotoUrl';
import { createDemoLullabyWavBlob } from '../../lib/audioUtils';
import {
  calculateBabyAge,
  formatFrenchDate,
  formatHeightCm,
  formatTimeFromIso,
  formatWeightKg,
} from '../../lib/dates';
import { computeTeethOrder } from '../../lib/teethData';
import type {
  BabyProfile,
  FirstWordEntry,
  GuestbookEntry,
  MemoryEntry,
  MonthlyCard,
  StoredAudioClip,
  TasteDiscoveryEntry,
  ToothRecord,
} from '../../types/models';

interface StorybookModalProps {
  open: boolean;
  onClose: () => void;
  profile: BabyProfile;
  monthlyCards: MonthlyCard[];
  memories: MemoryEntry[];
  guestbook: GuestbookEntry[];
  teeth: ToothRecord[];
  firstWords: FirstWordEntry[];
  tastes: TasteDiscoveryEntry[];
  audioClips: StoredAudioClip[];
}

type StoryPage =
  | { kind: 'cover' }
  | { kind: 'capsule' }
  | { kind: 'monthly'; card: MonthlyCard }
  | { kind: 'memory'; memory: MemoryEntry }
  | { kind: 'milestones_extra' }
  | { kind: 'guestbook' }
  | { kind: 'end' };

export function StorybookModal({
  open,
  onClose,
  profile,
  monthlyCards,
  memories,
  guestbook,
  teeth,
  firstWords,
  tastes,
  audioClips,
}: StorybookModalProps) {
  const [pageIdx, setPageIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [lullabyOn, setLullabyOn] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioObjectUrlRef = useRef<string | null>(null);

  const photoUrls = useAllPhotoUrls(open);
  const age = calculateBabyAge(profile.birthDate);
  const birthTime = formatTimeFromIso(profile.birthDate);

  const hasCapsule = Boolean(
    profile.timeCapsule.weather ||
      profile.timeCapsule.news ||
      profile.timeCapsule.song ||
      profile.timeCapsule.breadPrice ||
      profile.timeCapsule.anecdote
  );

  const orderedTeeth = useMemo(() => computeTeethOrder(teeth), [teeth]);
  const unsealedGuestbook = useMemo(
    () => guestbook.filter((g) => !g.sealed),
    [guestbook]
  );
  const sealedCount = guestbook.length - unsealedGuestbook.length;

  const pages = useMemo<StoryPage[]>(() => {
    const list: StoryPage[] = [{ kind: 'cover' }];
    if (hasCapsule) list.push({ kind: 'capsule' });

    const filledMonths = [...monthlyCards]
      .filter((c) => Boolean(c.photoId || c.summary.trim() || c.highlights.trim()))
      .sort((a, b) => a.monthIndex - b.monthIndex);
    for (const card of filledMonths) {
      list.push({ kind: 'monthly', card });
    }

    const sortedMemories = [...memories].sort((a, b) => a.date.localeCompare(b.date));
    for (const memory of sortedMemories) {
      list.push({ kind: 'memory', memory });
    }

    if (firstWords.length > 0 || orderedTeeth.length > 0 || tastes.length > 0) {
      list.push({ kind: 'milestones_extra' });
    }

    if (guestbook.length > 0) {
      list.push({ kind: 'guestbook' });
    }

    list.push({ kind: 'end' });
    return list;
  }, [hasCapsule, monthlyCards, memories, firstWords.length, orderedTeeth.length, tastes.length, guestbook.length]);

  const stopLullaby = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setLullabyOn(false);
  };

  useEffect(() => {
    if (!open) {
      stopLullaby();
      setAutoPlay(false);
      if (audioObjectUrlRef.current) {
        URL.revokeObjectURL(audioObjectUrlRef.current);
        audioObjectUrlRef.current = null;
      }
      audioRef.current = null;
      return;
    }
    setPageIdx(0);
    setAutoPlay(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const toggleLullaby = async () => {
    if (lullabyOn) {
      stopLullaby();
      return;
    }

    try {
      if (!audioRef.current) {
        const preferred =
          audioClips.find((c) => c.category === 'Berceuse') || null;
        const blob = preferred ? preferred.blob : createDemoLullabyWavBlob().blob;
        const url = URL.createObjectURL(blob);
        audioObjectUrlRef.current = url;
        const el = new Audio(url);
        el.loop = true;
        el.volume = 0.45;
        audioRef.current = el;
      }
      await audioRef.current.play();
      setLullabyOn(true);
    } catch {
      setLullabyOn(false);
    }
  };

  const canPrev = pageIdx > 0;
  const canNext = pageIdx < pages.length - 1;
  const goPrev = () => setPageIdx((i) => Math.max(0, i - 1));
  const goNext = () => setPageIdx((i) => Math.min(pages.length - 1, i + 1));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (!open || !autoPlay) return;
    if (pageIdx >= pages.length - 1) {
      setAutoPlay(false);
      return;
    }
    const id = window.setTimeout(() => {
      setPageIdx((i) => Math.min(pages.length - 1, i + 1));
    }, 5000);
    return () => window.clearTimeout(id);
  }, [open, autoPlay, pageIdx, pages.length]);

  if (!open) return null;

  const activePage = pages[Math.min(pageIdx, pages.length - 1)];
  const progressPct = pages.length > 1 ? ((pageIdx + 1) / pages.length) * 100 : 100;
  const heroPhoto = profile.photoId ? photoUrls.get(profile.photoId) : undefined;

  return createPortal(
    <div
      className="no-print stationery-bg fixed inset-0 z-[72] flex flex-col"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--ink-primary)' }}
      role="dialog"
      aria-modal="true"
      aria-label={`Le petit livre de ${profile.firstName}`}
    >
      {/* Top Bar */}
      <header
        className="flex items-center justify-between gap-2 border-b px-4 py-3"
        style={{
          borderColor: 'var(--border-soft)',
          paddingTop: 'max(0.75rem, var(--safe-top))',
          backgroundColor: 'var(--bg-card)',
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="h-4.5 w-4.5 shrink-0" style={{ color: 'var(--accent-sage)' }} />
          <span className="font-serif-editorial truncate text-sm font-medium">
            Le petit livre de {profile.firstName}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={toggleLullaby}
            aria-label={lullabyOn ? 'Couper la berceuse' : 'Jouer la berceuse'}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-colors"
            style={{
              backgroundColor: lullabyOn ? 'var(--accent-peach-soft)' : 'var(--bg-subtle)',
              color: lullabyOn ? 'var(--accent-peach-ink)' : 'var(--ink-secondary)',
            }}
          >
            {lullabyOn ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            <Music className="h-3 w-3" />
          </button>

          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            aria-label={autoPlay ? 'Pause lecture auto' : 'Lecture automatique'}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-colors"
            style={{
              backgroundColor: autoPlay ? 'var(--accent-sage-soft)' : 'var(--bg-subtle)',
              color: autoPlay ? 'var(--accent-sage)' : 'var(--ink-secondary)',
            }}
          >
            {autoPlay ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            Auto
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le petit livre"
            className="flex h-8 w-8 items-center justify-center rounded-full"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Progress Strip */}
      <div className="h-1 w-full" style={{ backgroundColor: 'var(--bg-subtle)' }}>
        <div
          className="h-full transition-all duration-300"
          style={{ width: `${progressPct}%`, backgroundColor: 'var(--accent-sage)' }}
        />
      </div>

      {/* Book Page Canvas */}
      <div
        className="flex flex-1 items-center justify-center overflow-y-auto px-5 py-6"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
          touchStartX.current = null;
          if (delta > 50 && canPrev) goPrev();
          else if (delta < -50 && canNext) goNext();
        }}
      >
        <div
          key={pageIdx}
          className="paper-card animate-page-reveal mx-auto flex w-full max-w-md flex-col items-center justify-center p-6 text-center sm:p-8"
          style={{ minHeight: '420px' }}
        >
          {activePage.kind === 'cover' && (
            <div className="space-y-4">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.18em]"
                style={{ color: 'var(--accent-sage)' }}
              >
                Rétrospective illustrée
              </p>
              <h2 className="font-serif-editorial text-4xl font-medium tracking-tight">
                {profile.firstName}
              </h2>

              <div
                className="mx-auto h-36 w-36 overflow-hidden rounded-full border-4 shadow-md"
                style={{
                  borderColor: '#FFFFFF',
                  backgroundColor: 'var(--accent-sage-soft)',
                }}
              >
                {heroPhoto ? (
                  <img
                    src={heroPhoto}
                    alt={profile.firstName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center"
                    style={{ color: 'var(--accent-sage)' }}
                  >
                    <Baby className="h-14 w-14" strokeWidth={1.5} />
                  </div>
                )}
              </div>

              <div className="space-y-1 text-xs" style={{ color: 'var(--ink-secondary)' }}>
                {profile.birthDate && (
                  <p>
                    Né le {formatFrenchDate(profile.birthDate)}
                    {birthTime ? ` à ${birthTime.replace(':', ' h ')}` : ''}
                  </p>
                )}
                {profile.birthPlace && <p>{profile.birthPlace}</p>}
                {(profile.birthWeightG || profile.birthHeightCm) && (
                  <p className="pt-1 font-semibold" style={{ color: 'var(--ink-primary)' }}>
                    {formatWeightKg(profile.birthWeightG)} · {formatHeightCm(profile.birthHeightCm)}
                  </p>
                )}
                {age.valid && (
                  <p className="pt-2 font-semibold" style={{ color: 'var(--accent-sage)' }}>
                    {age.formattedAge} ({age.formattedWeeks})
                  </p>
                )}
              </div>
            </div>
          )}

          {activePage.kind === 'capsule' && (
            <div className="w-full space-y-4">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: 'var(--accent-peach-ink)' }}
              >
                Chapitre 1
              </p>
              <h2 className="font-serif-editorial text-2xl font-medium">
                Le monde à sa naissance
              </h2>
              <div className="space-y-2.5 text-left text-sm" style={{ color: 'var(--ink-secondary)' }}>
                {profile.timeCapsule.weather && (
                  <p><strong style={{ color: 'var(--ink-primary)' }}>Météo :</strong> {profile.timeCapsule.weather}</p>
                )}
                {profile.timeCapsule.news && (
                  <p><strong style={{ color: 'var(--ink-primary)' }}>Actualité :</strong> {profile.timeCapsule.news}</p>
                )}
                {profile.timeCapsule.song && (
                  <p><strong style={{ color: 'var(--ink-primary)' }}>Chanson :</strong> {profile.timeCapsule.song}</p>
                )}
                {profile.timeCapsule.breadPrice && (
                  <p><strong style={{ color: 'var(--ink-primary)' }}>Baguette :</strong> {profile.timeCapsule.breadPrice}</p>
                )}
                {profile.timeCapsule.anecdote && (
                  <blockquote
                    className="mt-3 rounded-2xl p-3.5 text-center italic"
                    style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-primary)' }}
                  >
                    « {profile.timeCapsule.anecdote} »
                  </blockquote>
                )}
              </div>
            </div>
          )}

          {activePage.kind === 'monthly' && (() => {
            const url = activePage.card.photoId
              ? photoUrls.get(activePage.card.photoId)
              : undefined;
            const title =
              activePage.card.monthIndex === 0
                ? 'M0 — Naissance'
                : `M${activePage.card.monthIndex} — ${activePage.card.monthIndex} mois`;
            return (
              <div className="w-full space-y-4">
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                  style={{ color: 'var(--accent-slate)' }}
                >
                  Mois par mois
                </p>
                <h2 className="font-serif-editorial text-2xl font-medium">{title}</h2>
                {url && (
                  <img
                    src={url}
                    alt={title}
                    className="mx-auto max-h-56 w-full rounded-2xl object-cover shadow-sm"
                  />
                )}
                {activePage.card.summary && (
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    {activePage.card.summary}
                  </p>
                )}
                {activePage.card.highlights && (
                  <p
                    className="rounded-full px-3.5 py-1 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--accent-sage-soft)',
                      color: 'var(--accent-sage)',
                    }}
                  >
                    {activePage.card.highlights}
                  </p>
                )}
              </div>
            );
          })()}

          {activePage.kind === 'memory' && (() => {
            const m = activePage.memory;
            const url = m.photoId ? photoUrls.get(m.photoId) : undefined;
            return (
              <div className="w-full space-y-3.5">
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: 'var(--accent-sage-soft)',
                      color: 'var(--accent-sage)',
                    }}
                  >
                    {m.category}
                  </span>
                  {m.isMilestone && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: 'var(--accent-peach-soft)',
                        color: 'var(--accent-peach-ink)',
                      }}
                    >
                      <Sparkles className="h-3 w-3" />
                      1ère fois
                    </span>
                  )}
                </div>

                <h2 className="font-serif-editorial text-2xl font-medium leading-snug">
                  {m.moodEmoji ? `${m.moodEmoji} ` : ''}
                  {m.title}
                </h2>
                <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  {formatFrenchDate(m.date)}
                </p>

                {url && (
                  <img
                    src={url}
                    alt={m.title}
                    className="mx-auto max-h-52 w-full rounded-2xl object-cover shadow-sm"
                  />
                )}

                {m.note && (
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                    {m.note}
                  </p>
                )}
              </div>
            );
          })()}

          {activePage.kind === 'milestones_extra' && (
            <div className="w-full space-y-4">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: 'var(--accent-sage)' }}
              >
                Petites découvertes
              </p>
              <h2 className="font-serif-editorial text-2xl font-medium">
                Mots, dents &amp; saveurs
              </h2>
              <div className="space-y-3 text-left text-xs">
                {firstWords.length > 0 && (
                  <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                    <p className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                      Premiers mots ({firstWords.length})
                    </p>
                    <p className="mt-1" style={{ color: 'var(--ink-secondary)' }}>
                      {firstWords.map((w) => `« ${w.spoken} »`).join(' · ')}
                    </p>
                  </div>
                )}
                {orderedTeeth.length > 0 && (
                  <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                    <p className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                      Dents de lait ({orderedTeeth.length} / 20)
                    </p>
                    <p className="mt-1" style={{ color: 'var(--ink-secondary)' }}>
                      {orderedTeeth
                        .map(({ spec, orderNumber }) => `#${orderNumber} ${spec.frenchName}`)
                        .join(' · ')}
                    </p>
                  </div>
                )}
                {tastes.length > 0 && (
                  <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                    <p className="font-semibold" style={{ color: 'var(--ink-primary)' }}>
                      Goûts découverts ({tastes.length})
                    </p>
                    <p className="mt-1" style={{ color: 'var(--ink-secondary)' }}>
                      {tastes.map((t) => t.food).join(', ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activePage.kind === 'guestbook' && (
            <div className="w-full space-y-4">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: 'var(--accent-gold-ink)' }}
              >
                Avec amour
              </p>
              <h2 className="font-serif-editorial text-2xl font-medium">
                Le livre d’or
              </h2>
              <div className="space-y-2.5 text-left">
                {unsealedGuestbook.slice(0, 4).map((g) => (
                  <div
                    key={g.id}
                    className="rounded-2xl p-3"
                    style={{ backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <p className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                      {g.author}
                      {g.relation ? ` · ${g.relation}` : ''}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed italic" style={{ color: 'var(--ink-secondary)' }}>
                      « {g.message} »
                    </p>
                  </div>
                ))}
              </div>
              {sealedCount > 0 && (
                <p
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--accent-gold-soft)',
                    color: 'var(--accent-gold-ink)',
                  }}
                >
                  <Lock className="h-3 w-3" />
                  + {sealedCount} lettre{sealedCount > 1 ? 's' : ''} scellée{sealedCount > 1 ? 's' : ''} pour ses 18 ans
                </p>
              )}
            </div>
          )}

          {activePage.kind === 'end' && (
            <div className="space-y-4">
              <Sparkles className="mx-auto h-9 w-9" style={{ color: 'var(--accent-peach)' }} />
              <h2 className="font-serif-editorial text-3xl font-medium">
                À suivre…
              </h2>
              <p className="mx-auto max-w-xs text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                L’histoire de {profile.firstName} ne fait que commencer. Chaque souvenir ajouté
                viendra enrichir les prochaines pages de son petit livre.
              </p>
              <button type="button" onClick={onClose} className="btn-primary text-xs">
                Revenir au carnet
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Footer Navigation */}
      <footer
        className="flex items-center justify-between border-t px-4 py-3"
        style={{
          borderColor: 'var(--border-soft)',
          paddingBottom: 'max(0.75rem, var(--safe-bottom))',
          backgroundColor: 'var(--bg-card)',
        }}
      >
        <button
          type="button"
          onClick={goPrev}
          disabled={!canPrev}
          className="btn-secondary px-3.5 py-2 text-xs disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" />
          Préc.
        </button>

        <span className="tabular-nums text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
          Page {pageIdx + 1} / {pages.length}
        </span>

        <button
          type="button"
          onClick={goNext}
          disabled={!canNext}
          className="btn-primary px-3.5 py-2 text-xs disabled:opacity-35"
        >
          Suiv.
          <ChevronRight className="h-4 w-4" />
        </button>
      </footer>
    </div>,
    document.body
  );
}
