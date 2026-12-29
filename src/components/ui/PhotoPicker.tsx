import { useRef, useState } from 'react';
import { Camera, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { saveCompressedPhoto } from '../../db/database';
import { usePhotoUrl } from '../../hooks/usePhotoUrl';

interface PhotoPickerProps {
  photoId?: string;
  onChange: (nextPhotoId: string | undefined) => void;
  label?: string;
  hint?: string;
  circle?: boolean;
}

export function PhotoPicker({
  photoId,
  onChange,
  label = 'Photo souvenir',
  hint = 'Compressée localement (max 1200 px, WebP/JPEG)',
  circle = false,
}: PhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const previewUrl = usePhotoUrl(photoId);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setLoading(true);
    try {
      const nextId = await saveCompressedPhoto(file);
      onChange(nextId);
    } catch {
      setError('Impossible de traiter cette photo. Essayez un autre fichier.');
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium" style={{ color: 'var(--ink-primary)' }}>
          {label}
        </span>
        {previewUrl && (
          <button
            type="button"
            onClick={() => onChange(undefined)}
            className="inline-flex items-center gap-1 text-xs font-medium transition-opacity hover:opacity-75"
            style={{ color: 'var(--accent-rose)' }}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Retirer
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {previewUrl ? (
        <div className="flex items-center gap-3">
          <div
            className={`relative overflow-hidden border ${
              circle ? 'h-20 w-20 rounded-full' : 'h-28 w-full max-w-[220px] rounded-2xl'
            }`}
            style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-subtle)' }}
          >
            <img src={previewUrl} alt="Aperçu" className="h-full w-full object-cover" />
          </div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={loading}
            className="btn-secondary text-xs"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Camera className="h-3.5 w-3.5" />
            )}
            Changer
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          className="flex w-full flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed px-4 py-5 text-center transition-colors hover:opacity-90"
          style={{
            borderColor: 'var(--border-medium)',
            backgroundColor: 'var(--bg-subtle)',
            color: 'var(--ink-secondary)',
          }}
        >
          {loading ? (
            <Loader2 className="h-6 w-6 animate-spin" style={{ color: 'var(--accent-sage)' }} />
          ) : (
            <ImagePlus className="h-6 w-6" style={{ color: 'var(--accent-sage)' }} />
          )}
          <span className="text-sm font-medium">
            {loading ? 'Compression en cours…' : 'Choisir ou prendre une photo'}
          </span>
          <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            {hint}
          </span>
        </button>
      )}

      {error && (
        <p className="text-xs font-medium" style={{ color: 'var(--accent-rose)' }}>
          {error}
        </p>
      )}
    </div>
  );
}
