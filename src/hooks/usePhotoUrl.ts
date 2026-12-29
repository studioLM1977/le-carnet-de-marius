import { useEffect, useState } from 'react';
import { db } from '../db/database';

/**
 * Resolves a stored Blob from IndexedDB into an object URL and automatically revokes it.
 */
export function usePhotoUrl(photoId: string | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!photoId) {
      setUrl(null);
      return;
    }

    let active = true;
    let objectUrl: string | null = null;

    db.photos
      .get(photoId)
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
  }, [photoId]);

  return url;
}

/**
 * Batch-resolves all photos in IndexedDB into a Map<photoId, objectUrl> for the print view.
 */
export function useAllPhotoUrls(enabled: boolean): Map<string, string> {
  const [map, setMap] = useState<Map<string, string>>(() => new Map());

  useEffect(() => {
    if (!enabled) {
      setMap(new Map());
      return;
    }

    let active = true;
    const createdUrls: string[] = [];

    db.photos.toArray().then((records) => {
      if (!active) return;
      const next = new Map<string, string>();
      for (const rec of records) {
        if (rec.blob) {
          const url = URL.createObjectURL(rec.blob);
          createdUrls.push(url);
          next.set(rec.id, url);
        }
      }
      setMap(next);
    });

    return () => {
      active = false;
      for (const url of createdUrls) {
        URL.revokeObjectURL(url);
      }
    };
  }, [enabled]);

  return map;
}
