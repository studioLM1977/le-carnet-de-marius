import { useState } from 'react';
import {
  Baby,
  BookOpen,
  CalendarHeart,
  CloudSun,
  Croissant,
  Edit3,
  Heart,
  Images,
  MapPin,
  Music,
  Newspaper,
  Ruler,
  Search,
  Share2,
  Shirt,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  calculateBabyAge,
  formatFrenchDate,
  formatFrenchShortDate,
  formatHeightCm,
  formatTimeFromIso,
  formatWeightKg,
} from '../lib/dates';
import { clearDemoData } from '../lib/demoData';
import type {
  AppSettings,
  AppTab,
  BabyProfile,
  GrowthMeasurement,
  MemoryEntry,
  MonthlyCard,
  PracticalData,
} from '../types/models';
import { playMilestoneFanfare, playTap } from '../lib/soundEngine';
import { useMusicBox } from '../components/audio/MusicBoxProvider';
import { EqualizerBars } from '../components/audio/MusicBoxSheet';
import { useCelebration } from '../components/ui/CelebrationOverlay';
import { ProfileEditorSheet } from '../components/home/ProfileEditorSheet';
import { TimeCapsuleSheet } from '../components/home/TimeCapsuleSheet';
import { MonthiversaryCardSheet } from '../components/share/MonthiversaryCardSheet';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { PhotoImage } from '../components/ui/PhotoImage';
import { useToast } from '../components/ui/Toast';

interface HomePageProps {
  profile: BabyProfile;
  measurements: GrowthMeasurement[];
  memories: MemoryEntry[];
  monthlyCards: MonthlyCard[];
  practical: PracticalData;
  settings: AppSettings;
  onNavigate: (tab: AppTab) => void;
  onOpenPhoto: (url: string, caption?: string) => void;
  onOpenSearch: () => void;
  onOpenAlbum: () => void;
  onOpenStorybook: () => void;
}

export function HomePage({
  profile,
  measurements,
  memories,
  monthlyCards,
  practical,
  settings,
  onNavigate,
  onOpenPhoto,
  onOpenSearch,
  onOpenAlbum,
  onOpenStorybook,
}: HomePageProps) {
  const { showToast } = useToast();
  const { celebrate } = useCelebration();
  const { openDrawer: openMusicDrawer, isPlaying: isMusicPlaying } = useMusicBox();
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editCapsuleOpen, setEditCapsuleOpen] = useState(false);
  const [shareCardOpen, setShareCardOpen] = useState(false);
  const [confirmClearDemo, setConfirmClearDemo] = useState(false);

  const age = calculateBabyAge(profile.birthDate);
  const birthTime = formatTimeFromIso(profile.birthDate);

  const sortedMeasurements = [...measurements].sort((a, b) =>
    b.date.localeCompare(a.date)
  );
  const latestMeasurement = sortedMeasurements[0] || null;
  const displayWeight = latestMeasurement?.weightG ?? profile.birthWeightG;
  const displayHeight = latestMeasurement?.heightCm ?? profile.birthHeightCm;

  const milestonesCount = memories.filter((m) => m.isMilestone).length;
  const sortedMemories = [...memories].sort((a, b) => {
    const dateDiff = b.date.localeCompare(a.date);
    return dateDiff !== 0 ? dateDiff : b.createdAt.localeCompare(a.createdAt);
  });
  const latestMemory = sortedMemories[0] || null;

  const capsule = profile.timeCapsule;
  const hasCapsuleContent = Boolean(
    capsule.weather || capsule.news || capsule.song || capsule.breadPrice || capsule.anecdote
  );

  const handleClearDemo = async () => {
    await clearDemoData();
    setConfirmClearDemo(false);
    showToast('Données de démonstration effacées');
  };

  return (
    <div className="animate-page-reveal space-y-5">
      {/* Subtle Demo Banner */}
      {settings.isDemoDataActive && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-xs"
          style={{
            backgroundColor: 'var(--accent-peach-soft)',
            borderColor: 'rgba(224, 168, 144, 0.35)',
            color: 'var(--accent-peach-ink)',
          }}
        >
          <span className="font-medium">
            Mode démonstration actif — exemples pré-remplis pour découvrir le carnet.
          </span>
          <button
            type="button"
            onClick={() => setConfirmClearDemo(true)}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-opacity hover:opacity-80"
            style={{ backgroundColor: 'var(--bg-card)', color: 'var(--accent-peach-ink)' }}
          >
            <Trash2 className="h-3 w-3" />
            Effacer la démo
          </button>
        </div>
      )}

      {/* Hero Header Card */}
      <section className="paper-card relative overflow-hidden p-5 sm:p-6">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-40"
          style={{
            background:
              'radial-gradient(circle, var(--accent-sage-soft) 0%, transparent 70%)',
          }}
        />
        <span
          aria-hidden="true"
          className="animate-twinkle pointer-events-none absolute right-5 top-4 text-sm"
          style={{ color: 'var(--accent-gold)' }}
        >
          ✦
        </span>
        <span
          aria-hidden="true"
          className="animate-twinkle pointer-events-none absolute right-12 top-9 text-[10px]"
          style={{ color: 'var(--accent-peach)', animationDelay: '1.1s' }}
        >
          ✦
        </span>
        <span
          aria-hidden="true"
          className="animate-twinkle pointer-events-none absolute left-5 top-5 text-[11px]"
          style={{ color: 'var(--accent-sage)', animationDelay: '2s' }}
        >
          ✦
        </span>
        <div className="relative flex flex-col items-center text-center sm:flex-row sm:items-center sm:gap-5 sm:text-left">
          <div className="relative shrink-0">
            <div
              className="h-24 w-24 overflow-hidden rounded-full border-4 shadow-sm sm:h-28 sm:w-28"
              style={{
                borderColor: 'var(--bg-card)',
                boxShadow: '0 0 0 1.5px var(--accent-sage-soft), var(--shadow-card)',
                backgroundColor: 'var(--accent-sage-soft)',
              }}
            >
              <PhotoImage
                photoId={profile.photoId}
                alt={`Portrait de ${profile.firstName}`}
                className="h-full w-full object-cover"
                onClick={(url) => onOpenPhoto(url, `Portrait de ${profile.firstName}`)}
                fallback={
                  <div
                    className="flex h-full w-full flex-col items-center justify-center"
                    style={{ color: 'var(--accent-sage)' }}
                  >
                    <Baby className="h-9 w-9" strokeWidth={1.6} />
                  </div>
                }
              />
            </div>
            <button
              type="button"
              onClick={() => setEditProfileOpen(true)}
              aria-label="Modifier la fiche de Marius"
              className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border shadow-sm transition-transform hover:scale-105"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-soft)',
                color: 'var(--ink-secondary)',
              }}
            >
              <Edit3 className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3.5 min-w-0 flex-1 sm:mt-0">
            <p
              className="text-xs font-semibold uppercase tracking-[0.12em]"
              style={{ color: 'var(--accent-sage)' }}
            >
              Le Carnet de
            </p>
            <h1
              className="font-serif-editorial mt-0.5 text-3xl font-medium tracking-tight sm:text-4xl"
              style={{ color: 'var(--ink-primary)' }}
            >
              {profile.firstName || 'Marius'}
            </h1>

            {age.valid ? (
              <div className="mt-2 space-y-1">
                <p
                  className="text-base font-semibold tabular-nums"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {age.formattedAge}
                </p>
                <p className="text-xs tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                  {age.formattedWeeks}
                  {age.totalDays > 0 ? ` · ${age.totalDays} jour${age.totalDays > 1 ? 's' : ''}` : ''}
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setEditProfileOpen(true)}
                className="btn-secondary mt-3 text-xs"
              >
                Renseigner la date de naissance
              </button>
            )}

            {(profile.birthDate || profile.birthPlace) && (
              <div
                className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:justify-start"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {profile.birthDate && (
                  <span>
                    Né le {formatFrenchDate(profile.birthDate)}
                    {birthTime ? ` à ${birthTime.replace(':', ' h ')}` : ''}
                  </span>
                )}
                {profile.birthPlace && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--accent-peach-ink)' }} />
                    {profile.birthPlace}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Monthiversary Countdown Strip */}
        {age.valid && age.nextMonthiversaryDate && (
          <button
            type="button"
            onClick={() => {
              if (age.isMonthiversaryToday) {
                playMilestoneFanfare();
                celebrate('stars');
              } else {
                playTap();
                setShareCardOpen(true);
              }
            }}
            className={`mt-5 flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition-transform active:scale-[0.99] ${
              age.isMonthiversaryToday ? 'animate-shimmer-glow' : ''
            }`}
            style={{ backgroundColor: 'var(--accent-sage-soft)' }}
          >
            <div className="flex items-center gap-2.5">
              <CalendarHeart className="h-4.5 w-4.5 shrink-0" style={{ color: 'var(--accent-sage)' }} />
              <div className="text-left">
                <p className="text-xs font-semibold" style={{ color: 'var(--ink-primary)' }}>
                  {age.isMonthiversaryToday
                    ? `Joyeux ${age.months === 1 ? '1er' : `${age.months}e`} moisiversaire\u00A0!`
                    : `Prochain moisiversaire : ${age.nextMonthNumber} mois`}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                  {age.isMonthiversaryToday
                    ? `Touchez pour fêter · prochain : ${age.nextMonthNumber} mois le ${formatFrenchDate(age.nextMonthiversaryDate)}`
                    : `Le ${formatFrenchDate(age.nextMonthiversaryDate)}`}
                </p>
              </div>
            </div>
            <span
              className="tabular-nums shrink-0 rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--bg-card)',
                color: 'var(--accent-sage)',
              }}
            >
              {age.isMonthiversaryToday
                ? 'Aujourd’hui'
                : `J-${age.daysUntilNextMonthiversary}`}
            </span>
          </button>
        )}

        <div className="mt-3 flex justify-center sm:justify-end">
          <button
            type="button"
            onClick={() => {
              playTap();
              setShareCardOpen(true);
            }}
            className="btn-secondary px-3.5 py-1.5 text-xs"
          >
            <Share2 className="h-3.5 w-3.5" style={{ color: 'var(--accent-sage)' }} />
            Partager une carte « Moisiversaire »
          </button>
        </div>
      </section>

      {/* Quick Discovery Shortcuts */}
      <section className="grid grid-cols-4 gap-2" aria-label="Raccourcis">
        <button
          type="button"
          onClick={() => {
            playTap();
            onOpenSearch();
          }}
          className="paper-card flex flex-col items-center justify-center gap-1 px-1.5 py-2.5 text-[10px] font-semibold transition-transform active:scale-95"
          style={{ color: 'var(--ink-primary)' }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-sage)' }} />
          <span className="truncate">Rechercher</span>
        </button>
        <button
          type="button"
          onClick={() => {
            playTap();
            onOpenAlbum();
          }}
          className="paper-card flex flex-col items-center justify-center gap-1 px-1.5 py-2.5 text-[10px] font-semibold transition-transform active:scale-95"
          style={{ color: 'var(--ink-primary)' }}
        >
          <Images className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-slate)' }} />
          <span className="truncate">Album</span>
        </button>
        <button
          type="button"
          onClick={() => {
            playTap();
            onOpenStorybook();
          }}
          className="paper-card flex flex-col items-center justify-center gap-1 px-1.5 py-2.5 text-[10px] font-semibold transition-transform active:scale-95"
          style={{ color: 'var(--ink-primary)' }}
        >
          <BookOpen className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-peach-ink)' }} />
          <span className="truncate">Petit livre</span>
        </button>
        <button
          type="button"
          onClick={() => {
            playTap();
            openMusicDrawer();
          }}
          className="paper-card flex flex-col items-center justify-center gap-1 px-1.5 py-2.5 text-[10px] font-semibold transition-transform active:scale-95"
          style={{
            backgroundColor: isMusicPlaying ? 'var(--accent-sage-soft)' : 'var(--bg-card)',
            color: isMusicPlaying ? 'var(--accent-sage)' : 'var(--ink-primary)',
            borderColor: isMusicPlaying ? 'var(--accent-sage)' : 'var(--border-soft)',
          }}
        >
          {isMusicPlaying ? (
            <EqualizerBars active />
          ) : (
            <Music className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-gold-ink)' }} />
          )}
          <span className="truncate">Berceuses</span>
        </button>
      </section>

      {/* 4 Quick Info Cards */}
      <section className="grid grid-cols-2 gap-3" aria-label="Repères rapides">
        <button
          type="button"
          onClick={() => onNavigate('evolution')}
          className="paper-card stagger-item flex flex-col justify-between p-4 text-left transition-transform active:scale-[0.98]"
          style={{ animationDelay: '0.04s' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
              Mensurations
            </span>
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--accent-slate-soft)', color: 'var(--accent-slate)' }}
            >
              <Ruler className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-3">
            <p
              className="tabular-nums text-lg font-semibold leading-tight"
              style={{ color: 'var(--ink-primary)' }}
            >
              {formatWeightKg(displayWeight)}
            </p>
            <p className="mt-0.5 tabular-nums text-xs" style={{ color: 'var(--ink-secondary)' }}>
              {formatHeightCm(displayHeight)}
              {latestMeasurement ? ` · ${formatFrenchShortDate(latestMeasurement.date)}` : ''}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('journal')}
          className="paper-card stagger-item flex flex-col justify-between p-4 text-left transition-transform active:scale-[0.98]"
          style={{ animationDelay: '0.1s' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
              Premières fois
            </span>
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--accent-peach-soft)', color: 'var(--accent-peach-ink)' }}
            >
              <Sparkles className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-3">
            <p
              className="tabular-nums text-lg font-semibold leading-tight"
              style={{ color: 'var(--ink-primary)' }}
            >
              {milestonesCount}
            </p>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-secondary)' }}>
              {milestonesCount > 1 ? 'étapes notées' : 'étape notée'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('journal')}
          className="paper-card stagger-item flex flex-col justify-between p-4 text-left transition-transform active:scale-[0.98]"
          style={{ animationDelay: '0.16s' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
              Dernier souvenir
            </span>
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--accent-gold-soft)', color: 'var(--accent-gold-ink)' }}
            >
              <Heart className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-3">
            {latestMemory ? (
              <>
                <p
                  className="line-clamp-2 text-sm font-semibold leading-snug"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {latestMemory.moodEmoji ? `${latestMemory.moodEmoji} ` : ''}
                  {latestMemory.title}
                </p>
                <p className="mt-0.5 text-[11px]" style={{ color: 'var(--ink-secondary)' }}>
                  {formatFrenchShortDate(latestMemory.date)}
                </p>
              </>
            ) : (
              <p className="text-xs font-medium" style={{ color: 'var(--accent-sage)' }}>
                Ajouter le premier souvenir →
              </p>
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="paper-card stagger-item flex flex-col justify-between p-4 text-left transition-transform active:scale-[0.98]"
          style={{ animationDelay: '0.22s' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
              Tailles actuelles
            </span>
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--accent-sage-soft)', color: 'var(--accent-sage)' }}
            >
              <Shirt className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-3">
            <p
              className="truncate text-sm font-semibold leading-tight"
              style={{ color: 'var(--ink-primary)' }}
            >
              {practical.clothingSize || 'À compléter'}
            </p>
            <p className="mt-0.5 truncate text-xs" style={{ color: 'var(--ink-secondary)' }}>
              {practical.diaperSize || 'Couches non renseignées'}
            </p>
          </div>
        </button>
      </section>

      {/* Time Capsule Card: "Le monde à sa naissance" */}
      <section className="paper-card p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.1em]"
              style={{ color: 'var(--accent-peach-ink)' }}
            >
              Capsule temporelle
            </p>
            <h2
              className="font-serif-editorial mt-0.5 text-xl font-medium"
              style={{ color: 'var(--ink-primary)' }}
            >
              Le monde à sa naissance
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setEditCapsuleOpen(true)}
            className="btn-secondary shrink-0 px-3 py-1.5 text-xs"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Éditer
          </button>
        </div>

        {hasCapsuleContent ? (
          <div className="mt-4 space-y-2.5">
            {capsule.weather && (
              <CapsuleRow icon={CloudSun} label="Météo" value={capsule.weather} />
            )}
            {capsule.news && (
              <CapsuleRow icon={Newspaper} label="Actualité" value={capsule.news} />
            )}
            {capsule.song && (
              <CapsuleRow icon={Music} label="Chanson" value={capsule.song} />
            )}
            {capsule.breadPrice && (
              <CapsuleRow icon={Croissant} label="Baguette" value={capsule.breadPrice} />
            )}
            {capsule.anecdote && (
              <div
                className="mt-3 rounded-2xl p-3.5"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              >
                <p
                  className="text-[11px] font-semibold uppercase tracking-wide"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  Anecdote de naissance
                </p>
                <p
                  className="mt-1 text-sm leading-relaxed italic"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  « {capsule.anecdote} »
                </p>
              </div>
            )}
          </div>
        ) : (
          <div
            className="mt-4 rounded-2xl border border-dashed p-5 text-center"
            style={{ borderColor: 'var(--border-medium)', backgroundColor: 'var(--bg-subtle)' }}
          >
            <p className="text-sm font-medium" style={{ color: 'var(--ink-secondary)' }}>
              Gardez une trace de ce jour unique : la météo, la chanson du moment, le prix d’une
              baguette ou votre première anecdote.
            </p>
            <button
              type="button"
              onClick={() => setEditCapsuleOpen(true)}
              className="btn-primary mt-3 text-xs"
            >
              Remplir la capsule
            </button>
          </div>
        )}
      </section>

      <ProfileEditorSheet
        open={editProfileOpen}
        profile={profile}
        onClose={() => setEditProfileOpen(false)}
      />
      <TimeCapsuleSheet
        open={editCapsuleOpen}
        profile={profile}
        onClose={() => setEditCapsuleOpen(false)}
      />
      <MonthiversaryCardSheet
        open={shareCardOpen}
        onClose={() => setShareCardOpen(false)}
        profile={profile}
        measurements={measurements}
        monthlyCards={monthlyCards}
        initialBadgeText={
          age.valid
            ? age.isMonthiversaryToday
              ? `${age.months} mois aujourd’hui`
              : age.formattedAge
            : 'Carnet de naissance'
        }
        initialSubtitle={age.valid ? age.formattedWeeks : undefined}
        initialCaption={latestMemory?.title || capsule.anecdote}
        initialPhotoId={profile.photoId}
      />
      <ConfirmDialog
        open={confirmClearDemo}
        title="Effacer les données de démonstration ?"
        message="Les souvenirs, photos, mesures, fiches proches et messages de démonstration seront supprimés pour repartir d’un carnet vierge. Le prénom restera conservé."
        confirmLabel="Tout effacer"
        danger
        onConfirm={handleClearDemo}
        onCancel={() => setConfirmClearDemo(false)}
      />
    </div>
  );
}

function CapsuleRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CloudSun;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl px-1 py-1">
      <span
        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
        style={{ backgroundColor: 'var(--accent-peach-soft)', color: 'var(--accent-peach-ink)' }}
      >
        <Icon className="h-3.5 w-3.5" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
          {label}
        </p>
        <p className="text-sm leading-snug" style={{ color: 'var(--ink-primary)' }}>
          {value}
        </p>
      </div>
    </div>
  );
}
