import type { ReactNode } from 'react';
import { usePhotoUrl } from '../../hooks/usePhotoUrl';

interface PhotoImageProps {
  photoId?: string;
  alt: string;
  className?: string;
  fallback?: ReactNode;
  onClick?: (url: string) => void;
}

export function PhotoImage({
  photoId,
  alt,
  className = 'h-full w-full object-cover',
  fallback,
  onClick,
}: PhotoImageProps) {
  const url = usePhotoUrl(photoId);

  if (!url) {
    return fallback ? <>{fallback}</> : null;
  }

  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      className={`${className} ${onClick ? 'cursor-zoom-in' : ''}`}
      onClick={onClick ? () => onClick(url) : undefined}
    />
  );
}
