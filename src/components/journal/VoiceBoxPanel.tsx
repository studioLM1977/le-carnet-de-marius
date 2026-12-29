import { useEffect, useRef, useState } from 'react';
import { Edit3, Mic, Pause, Play, Volume2 } from 'lucide-react';
import { useAudioUrl } from '../../hooks/useAudioUrl';
import { formatDuration } from '../../lib/audioUtils';
import { formatFrenchShortDate } from '../../lib/dates';
import type { StoredAudioClip } from '../../types/models';
import { useMusicBox } from '../audio/MusicBoxProvider';
import { EqualizerBars } from '../audio/MusicBoxSheet';

interface VoiceBoxPanelProps {
  clips: StoredAudioClip[];
  firstName: string;
  onAdd: () => void;
  onEdit: (clip: StoredAudioClip) => void;
}

export function VoiceBoxPanel({
  clips,
  firstName,
  onAdd,
  onEdit,
}: VoiceBoxPanelProps) {
  const [activeClipId, setActiveClipId] = useState<string | null>(null);
  const sorted = [...clips].sort((a, b) => {
    const diff = b.date.localeCompare(a.date);
    return diff !== 0 ? diff : b.createdAt.localeCompare(a.createdAt);
  });

  if (sorted.length === 0) {
    return (
      <div className="paper-card px-5 py-10 text-center">
        <div
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--accent-peach-soft)', color: 'var(--accent-peach-ink)' }}
        >
          <Mic className="h-6 w-6" />
        </div>
        <h2
          className="font-serif-editorial mt-3 text-lg font-medium"
          style={{ color: 'var(--ink-primary)' }}
        >
          Enregistrez le premier son de {firstName}
        </h2>
        <p
          className="mx-auto mt-1 max-w-xs text-xs leading-relaxed"
          style={{ color: 'var(--ink-muted)' }}
        >
          Gardez ses gazouillis, ses éclats de rire, une berceuse ou un message vocal de ses
          grands-parents — stockés 100 % localement.
        </p>
        <button type="button" onClick={onAdd} className="btn-primary mt-4 text-xs">
          <Mic className="h-3.5 w-3.5" />
          Enregistrer une note vocale
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sorted.map((clip) => (
        <AudioClipCard
          key={clip.id}
          clip={clip}
          isActive={activeClipId === clip.id}
          onActivate={() => setActiveClipId(clip.id)}
          onDeactivate={() => setActiveClipId(null)}
          onEdit={() => onEdit(clip)}
        />
      ))}
    </div>
  );
}

function AudioClipCard({
  clip,
  isActive,
  onActivate,
  onDeactivate,
  onEdit,
}: {
  clip: StoredAudioClip;
  isActive: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  onEdit: () => void;
}) {
  const { pauseForVoice } = useMusicBox();
  const audioUrl = useAudioUrl(clip.id);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(clip.durationSec || 0);

  useEffect(() => {
    if (!isActive && playing && audioRef.current) {
      audioRef.current.pause();
      setPlaying(false);
    }
  }, [isActive, playing]);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el || !audioUrl) return;
    if (playing) {
      el.pause();
      setPlaying(false);
      onDeactivate();
    } else {
      pauseForVoice();
      onActivate();
      try {
        await el.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  };

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <article className="paper-card p-4">
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setDuration(d);
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => {
            setPlaying(false);
            setCurrentTime(0);
            onDeactivate();
          }}
        />
      )}

      <div className="flex items-start gap-3">
        <button
          type="button"
          data-voice-audio="true"
          onClick={togglePlay}
          disabled={!audioUrl}
          aria-label={playing ? `Mettre en pause ${clip.title}` : `Écouter ${clip.title}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition-transform active:scale-95 disabled:opacity-40"
          style={{
            backgroundColor: playing ? 'var(--accent-peach-ink)' : 'var(--accent-sage)',
          }}
        >
          {playing ? (
            <Pause className="h-4.5 w-4.5 fill-current" />
          ) : (
            <Play className="ml-0.5 h-4.5 w-4.5 fill-current" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{
                    backgroundColor: 'var(--accent-peach-soft)',
                    color: 'var(--accent-peach-ink)',
                  }}
                >
                  {playing ? <EqualizerBars active /> : <Volume2 className="h-2.5 w-2.5" />}
                  {clip.category}
                </span>
                {clip.speaker && (
                  <span className="text-[11px] font-medium" style={{ color: 'var(--ink-secondary)' }}>
                    {clip.speaker}
                  </span>
                )}
              </div>
              <h3
                className="font-serif-editorial mt-1 truncate text-base font-medium"
                style={{ color: 'var(--ink-primary)' }}
              >
                {clip.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={onEdit}
              aria-label={`Modifier ${clip.title}`}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
            >
              <Edit3 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Interactive Progress Bar */}
          <div className="mt-2.5 flex items-center gap-2.5">
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={0.1}
              value={currentTime}
              onChange={(e) => {
                const next = Number(e.target.value);
                setCurrentTime(next);
                if (audioRef.current) audioRef.current.currentTime = next;
              }}
              aria-label="Position de lecture"
              className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full accent-[#6B9080]"
              style={{
                background: `linear-gradient(to right, var(--accent-sage) ${pct}%, var(--bg-subtle) ${pct}%)`,
              }}
            />
            <span className="tabular-nums text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              {formatDuration(playing ? currentTime : duration)}
            </span>
          </div>

          <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            <span className="shrink-0 whitespace-nowrap">{formatFrenchShortDate(clip.date)}</span>
            {clip.note && <span className="min-w-0 truncate italic">{clip.note}</span>}
          </div>
        </div>
      </div>
    </article>
  );
}
