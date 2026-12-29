import { Music, Pause, Play, Square, Timer, Volume2, Wind } from 'lucide-react';
import { formatDuration } from '../../lib/audioUtils';
import {
  AMBIENCE_TRACKS,
  DEFAULT_WELCOME_TRACK_ID,
  LULLABY_TRACKS,
  type MusicTrack,
} from '../../lib/musicBox';
import { playTap } from '../../lib/soundEngine';
import { SheetModal } from '../ui/SheetModal';
import { useMusicBox, type SleepTimerMinutes } from './MusicBoxProvider';

const TIMER_OPTIONS: Array<{ value: SleepTimerMinutes; label: string }> = [
  { value: 5, label: '5 min' },
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: null, label: 'Continu' },
];

export function EqualizerBars({ active = true }: { active?: boolean }) {
  return (
    <span
      className="inline-flex h-3.5 items-end gap-[2px]"
      aria-hidden="true"
    >
      <span
        className={`w-[2.5px] rounded-full bg-current ${active ? 'animate-music-bar-1' : 'h-1.5 opacity-55'}`}
      />
      <span
        className={`w-[2.5px] rounded-full bg-current ${active ? 'animate-music-bar-2' : 'h-2.5 opacity-55'}`}
      />
      <span
        className={`w-[2.5px] rounded-full bg-current ${active ? 'animate-music-bar-3' : 'h-1 opacity-55'}`}
      />
    </span>
  );
}

export function MusicBoxSheet() {
  const {
    currentTrackId,
    currentTrack,
    isPlaying,
    volume,
    timerMinutes,
    remainingSeconds,
    drawerOpen,
    playTrack,
    togglePlay,
    stop,
    setVolume,
    setTimer,
    closeDrawer,
  } = useMusicBox();

  const renderTrackCard = (track: MusicTrack) => {
    const selected = currentTrackId === track.id;
    const playingThis = selected && isPlaying;
    return (
      <button
        key={track.id}
        type="button"
        onClick={() => {
          playTap();
          playTrack(track.id);
        }}
        className="flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all active:scale-[0.985]"
        style={{
          backgroundColor: selected
            ? track.kind === 'lullaby'
              ? 'var(--accent-sage-soft)'
              : 'var(--accent-slate-soft)'
            : 'var(--bg-card)',
          borderColor: selected
            ? track.kind === 'lullaby'
              ? 'var(--accent-sage)'
              : 'var(--accent-slate)'
            : 'var(--border-soft)',
          boxShadow: selected ? 'var(--shadow-card)' : 'none',
        }}
      >
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg"
          style={{
            backgroundColor: selected ? 'var(--bg-card)' : 'var(--bg-subtle)',
          }}
        >
          {track.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p
              className="truncate text-sm font-semibold"
              style={{ color: 'var(--ink-primary)' }}
            >
              {track.title}
            </p>
            {track.id === DEFAULT_WELCOME_TRACK_ID && (
              <span
                className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
                style={{
                  backgroundColor: 'var(--accent-peach-soft)',
                  color: 'var(--accent-peach-ink)',
                }}
              >
                Accueil
              </span>
            )}
          </div>
          <p
            className="truncate text-[11px]"
            style={{ color: 'var(--ink-muted)' }}
          >
            {track.subtitle}
          </p>
        </div>
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
          style={{
            backgroundColor: playingThis
              ? track.kind === 'lullaby'
                ? 'var(--accent-sage)'
                : 'var(--accent-slate)'
              : 'var(--bg-subtle)',
            color: playingThis ? '#ffffff' : 'var(--ink-secondary)',
          }}
        >
          {playingThis ? (
            <EqualizerBars active />
          ) : (
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
          )}
        </span>
      </button>
    );
  };

  return (
    <SheetModal
      open={drawerOpen}
      onClose={closeDrawer}
      title="Berceuses & Ambiances"
      subtitle="Piano feutré, harpe douce & ambiances 100 % hors-ligne"
    >
      <div className="space-y-4">
        {/* Active player header card */}
        {currentTrack && (
          <div
            className="paper-card-subtle flex items-center justify-between gap-3 p-3.5"
            style={{
              backgroundColor:
                currentTrack.kind === 'lullaby'
                  ? 'var(--accent-sage-soft)'
                  : 'var(--accent-slate-soft)',
            }}
          >
            <div className="min-w-0">
              <div
                className="flex items-center gap-2 text-[11px] font-semibold"
                style={{
                  color:
                    currentTrack.kind === 'lullaby'
                      ? 'var(--accent-sage)'
                      : 'var(--accent-slate)',
                }}
              >
                <EqualizerBars active={isPlaying} />
                <span>{isPlaying ? 'En lecture' : 'En pause'}</span>
                {remainingSeconds !== null && (
                  <span className="tabular-nums">
                    · {formatDuration(remainingSeconds)}
                  </span>
                )}
              </div>
              <p
                className="font-serif-editorial mt-0.5 truncate text-base font-medium"
                style={{ color: 'var(--ink-primary)' }}
              >
                {currentTrack.emoji} {currentTrack.title}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Mettre en pause' : 'Reprendre'}
                className="flex h-9 w-9 items-center justify-center rounded-full text-white shadow-sm"
                style={{
                  backgroundColor:
                    currentTrack.kind === 'lullaby'
                      ? 'var(--accent-sage)'
                      : 'var(--accent-slate)',
                }}
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-current" />
                ) : (
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                )}
              </button>
              <button
                type="button"
                onClick={() => stop(0.35)}
                aria-label="Arrêter la musique"
                className="flex h-9 w-9 items-center justify-center rounded-full"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--ink-secondary)',
                }}
              >
                <Square className="h-3.5 w-3.5 fill-current" />
              </button>
            </div>
          </div>
        )}

        {/* Volume & Sleep Timer */}
        <div className="paper-card space-y-3 p-3.5">
          <div className="flex items-center gap-3">
            <Volume2 className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-sage)' }} />
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Volume de la boîte à musique"
              className="h-1.5 flex-1 cursor-pointer accent-[#6B9080]"
            />
            <span
              className="tabular-nums w-9 text-right text-[11px] font-semibold"
              style={{ color: 'var(--ink-muted)' }}
            >
              {Math.round(volume * 100)}%
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 text-xs font-medium"
              style={{ color: 'var(--ink-secondary)' }}
            >
              <Timer className="h-3.5 w-3.5" style={{ color: 'var(--accent-peach-ink)' }} />
              Minuteur
            </span>
            <div className="flex flex-wrap gap-1">
              {TIMER_OPTIONS.map((opt) => {
                const active = timerMinutes === opt.value;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      playTap();
                      setTimer(opt.value);
                    }}
                    className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-peach-soft)' : 'var(--bg-subtle)',
                      color: active ? 'var(--accent-peach-ink)' : 'var(--ink-secondary)',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Lullabies */}
        <div className="space-y-2">
          <p
            className="flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--accent-sage)' }}
          >
            <Music className="h-3.5 w-3.5" />
            Berceuses boîte à musique
          </p>
          <div className="space-y-2">
            {LULLABY_TRACKS.map(renderTrackCard)}
          </div>
        </div>

        {/* Sleep Ambiences */}
        <div className="space-y-2">
          <p
            className="flex items-center gap-1.5 px-1 text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--accent-slate)' }}
          >
            <Wind className="h-3.5 w-3.5" />
            Ambiances dodo
          </p>
          <div className="space-y-2">
            {AMBIENCE_TRACKS.map(renderTrackCard)}
          </div>
        </div>

        <p
          className="px-2 pb-1 text-center text-[11px] leading-relaxed"
          style={{ color: 'var(--ink-muted)' }}
        >
          Ajustez le volume directement avec les boutons de votre téléphone si besoin
          (fonctionne même en mode silencieux sur iPhone). Gardez un volume doux près de bébé.
        </p>
      </div>
    </SheetModal>
  );
}
