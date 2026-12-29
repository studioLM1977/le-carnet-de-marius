import { useEffect, useState } from 'react';
import { db } from '../db/database';

/**
 * Resolves a stored audio Blob from IndexedDB into an object URL with automatic cleanup.
 */
export function useAudioUrl(audioId: string | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!audioId) {
      setUrl(null);
      return;
    }

    let active = true;
    let objectUrl: string | null = null;

    db.audioClips
      .get(audioId)
      .then((record) => {
        if (!active) return;
        if (record?.blob) {
          objectUrl = URL.createObjectURL(record.blob);
          setUrl(objectUrl);
        } else {
          setUrl(null);
        }
      })
      .catch(() => {
        if (active) setUrl(null);
      });

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [audioId]);

  return url;
}
