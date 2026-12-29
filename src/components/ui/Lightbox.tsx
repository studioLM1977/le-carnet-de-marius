import { useEffect } from 'react';
import { X } from 'lucide-react';

interface LightboxProps {
  src: string | null;
  caption?: string;
  onClose: () => void;
}

export function Lightbox({ src, caption, onClose }: LightboxProps) {
  useEffect(() => {
    if (!src) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [src, onClose]);

  if (!src) return null;

  return (
    <div
      className="no-print animate-fade-in fixed inset-0 z-[65] flex flex-col items-center justify-center bg-[#141817]/92 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Fermer l'image"
        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
        style={{ top: 'max(1rem, var(--safe-top))' }}
      >
        <X className="h-5 w-5" />
      </button>

      <img
        src={src}
        alt={caption || 'Photo agrandie'}
        className="max-h-[82dvh] max-w-full rounded-2xl object-contain shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      />

      {caption && (
        <p className="mt-3 max-w-md text-center text-sm text-white/85">{caption}</p>
      )}
    </div>
  );
}
