import { Music, Pause, Play, X } from 'lucide-react';
import { formatDuration } from '../../lib/audioUtils';
import { DEFAULT_WELCOME_TRACK_ID } from '../../lib/musicBox';
import { EqualizerBars } from './MusicBoxSheet';
import { useMusicBox } from './MusicBoxProvider';

export function MiniMusicPlayer() {
  const {
    currentTrack,
    isPlaying,
    awaitingWelcomeGesture,
    remainingSeconds,
    playTrack,
    togglePlay,
    stop,
    dismissWelcome,
    openDrawer,
  } = useMusicBox();

  if (!currentTrack && awaitingWelcomeGesture) {
    return (
      <div
        className="no-print animate-sheet-up fixed left-1/2 z-30 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2"
        style={{ bottom: 'calc(4.75rem + var(--safe-bottom))' }}
      >
        <div
          className="flex items-center gap-2 rounded-full border py-1.5 pl-3 pr-2 shadow-lg backdrop-blur-md"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-card) 94%, transparent)',
            borderColor: 'var(--border-soft)',
            boxShadow: 'var(--shadow-float)',
          }}
        >
          <button
            type="button"
            data-play-welcome-music="true"
            onClick={() => playTrack(DEFAULT_WELCOME_TRACK_ID)}
            className="flex min-w-0 flex-1 items-center gap-2 text-left"
          >
            <span
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--accent-sage-soft)',
                color: 'var(--accent-sage)',
              }}
            >
              <Music className="h-3.5 w-3.5" />
            </span>
            <span
              className="truncate text-xs font-semibold"
              style={{ color: 'var(--ink-primary)' }}
            >
              🎹 La Berceuse de Marius · écouter
            </span>
          </button>

          <button
            type="button"
            data-dismiss-welcome-music="true"
            onClick={(e) => {
              e.stopPropagation();
              dismissWelcome();
            }}
            aria-label="Ne pas lancer la berceuse"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  if (!currentTrack) return null;

  const accentBg =
    currentTrack.kind === 'lullaby' ? 'var(--accent-sage)' : 'var(--accent-slate)';

  return (
    <div
      className="no-print animate-sheet-up fixed left-1/2 z-30 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2"
      style={{ bottom: 'calc(4.75rem + var(--safe-bottom))' }}
    >
      <div
        className="flex items-center gap-2.5 rounded-full border py-1.5 pl-3 pr-2 shadow-lg backdrop-blur-md"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-card) 94%, transparent)',
          borderColor: 'var(--border-soft)',
          boxShadow: 'var(--shadow-float)',
        }}
      >
        <button
          type="button"
          onClick={openDrawer}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
        >
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
            style={{
              backgroundColor:
                currentTrack.kind === 'lullaby'
                  ? 'var(--accent-sage-soft)'
                  : 'var(--accent-slate-soft)',
              color: accentBg,
            }}
          >
            <EqualizerBars active={isPlaying} />
          </span>
          <span
            className="truncate text-xs font-semibold"
            style={{ color: 'var(--ink-primary)' }}
          >
            {currentTrack.emoji} {currentTrack.title}
          </span>
          {remainingSeconds !== null && (
            <span
              className="tabular-nums shrink-0 text-[10px] font-medium"
              style={{ color: 'var(--ink-muted)' }}
            >
              {formatDuration(remainingSeconds)}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Mettre en pause la berceuse' : 'Reprendre la berceuse'}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white"
          style={{ backgroundColor: accentBg }}
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5 fill-current" />
          ) : (
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
          )}
        </button>

        <button
          type="button"
          onClick={() => stop(0.3)}
          aria-label="Fermer le mini-lecteur"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
