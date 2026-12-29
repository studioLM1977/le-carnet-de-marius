import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';

export interface LightboxItem {
  src: string;
  caption?: string;
  date?: string;
  tag?: string;
}

interface LightboxProps {
  src?: string | null;
  caption?: string;
  items?: LightboxItem[];
  initialIndex?: number;
  autoPlayInitial?: boolean;
  onClose: () => void;
}

export function Lightbox({
  src,
  caption,
  items,
  initialIndex = 0,
  autoPlayInitial = false,
  onClose,
}: LightboxProps) {
  const slides: LightboxItem[] =
    items && items.length > 0
      ? items
      : src
        ? [{ src, caption }]
        : [];

  const [index, setIndex] = useState(initialIndex);
  const [autoPlay, setAutoPlay] = useState(autoPlayInitial);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setIndex(Math.max(0, Math.min(initialIndex, Math.max(0, slides.length - 1))));
    setAutoPlay(autoPlayInitial);
  }, [initialIndex, autoPlayInitial, slides.length, src]);

  const canNavigate = slides.length > 1;
  const goPrev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);
  const goNext = () => setIndex((i) => (i + 1) % slides.length);

  useEffect(() => {
    if (slides.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (canNavigate && e.key === 'ArrowLeft') goPrev();
      if (canNavigate && e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (!autoPlay || !canNavigate) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 4000);
    return () => window.clearInterval(id);
  }, [autoPlay, canNavigate, slides.length]);

  if (slides.length === 0) return null;
  const active = slides[Math.min(index, slides.length - 1)];

  return createPortal(
    <div
      className="no-print animate-fade-in fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#141817]/94 p-4 backdrop-blur-sm"
      onClick={onClose}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (!canNavigate || touchStartX.current === null) return;
        const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        touchStartX.current = null;
        if (delta > 50) goPrev();
        else if (delta < -50) goNext();
      }}
    >
      {/* Top Bar */}
      <div
        className="absolute left-4 right-4 flex items-center justify-between gap-3"
        style={{ top: 'max(1rem, var(--safe-top))' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          {canNavigate && (
            <span className="tabular-nums rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
              {index + 1} / {slides.length}
            </span>
          )}
          {canNavigate && (
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              aria-label={autoPlay ? 'Pause diaporama' : 'Lancer le diaporama'}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-white/25"
            >
              {autoPlay ? (
                <Pause className="h-3.5 w-3.5" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              {autoPlay ? 'Pause' : 'Diaporama'}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer l'image"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Image */}
      <img
        src={active.src}
        alt={active.caption || 'Photo agrandie'}
        className="max-h-[76dvh] max-w-full rounded-2xl object-contain shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      />

      {/* Navigation Arrows */}
      {canNavigate && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Photo précédente"
            className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/25"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Photo suivante"
            className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors hover:bg-white/25"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      {/* Caption */}
      {(active.caption || active.date || active.tag) && (
        <div
          className="mt-3 max-w-md text-center"
          onClick={(e) => e.stopPropagation()}
        >
          {(active.tag || active.date) && (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
              {[active.tag, active.date].filter(Boolean).join(' · ')}
            </p>
          )}
          {active.caption && (
            <p className="mt-0.5 text-sm text-white/95">{active.caption}</p>
          )}
        </div>
      )}
    </div>,
    document.body
  );
}
