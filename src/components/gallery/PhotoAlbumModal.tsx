import { useMemo, useState } from 'react';
import { Images, Play } from 'lucide-react';
import { useAllPhotoUrls } from '../../hooks/usePhotoUrl';
import { formatFrenchShortDate } from '../../lib/dates';
import type {
  BabyProfile,
  MemoryEntry,
  MonthlyCard,
  RelativeCard,
} from '../../types/models';
import { Lightbox, type LightboxItem } from '../ui/Lightbox';
import { SheetModal } from '../ui/SheetModal';

type AlbumFilter = 'all' | 'memories' | 'monthly' | 'relatives';

interface AlbumEntry {
  photoId: string;
  filterGroup: Exclude<AlbumFilter, 'all'>;
  tag: string;
  caption: string;
  date?: string;
}

interface PhotoAlbumModalProps {
  open: boolean;
  onClose: () => void;
  profile: BabyProfile;
  memories: MemoryEntry[];
  monthlyCards: MonthlyCard[];
  relatives: RelativeCard[];
}

export function PhotoAlbumModal({
  open,
  onClose,
  profile,
  memories,
  monthlyCards,
  relatives,
}: PhotoAlbumModalProps) {
  const [filter, setFilter] = useState<AlbumFilter>('all');
  const [slideshowState, setSlideshowState] = useState<{
    index: number;
    autoPlay: boolean;
  } | null>(null);

  const photoUrls = useAllPhotoUrls(open);

  const entries = useMemo(() => {
    const seen = new Set<string>();
    const list: AlbumEntry[] = [];

    const pushUnique = (item: AlbumEntry) => {
      if (!item.photoId || seen.has(item.photoId)) return;
      seen.add(item.photoId);
      list.push(item);
    };

    if (profile.photoId) {
      pushUnique({
        photoId: profile.photoId,
        filterGroup: 'monthly',
        tag: 'Portrait',
        caption: `Portrait de ${profile.firstName}`,
        date: profile.birthDate ? profile.birthDate.slice(0, 10) : undefined,
      });
    }

    for (const c of [...monthlyCards].sort((a, b) => a.monthIndex - b.monthIndex)) {
      if (c.photoId) {
        pushUnique({
          photoId: c.photoId,
          filterGroup: 'monthly',
          tag: c.monthIndex === 0 ? 'M0' : `M${c.monthIndex}`,
          caption: c.summary || (c.monthIndex === 0 ? 'Naissance' : `${c.monthIndex} mois`),
          date: c.date,
        });
      }
    }

    for (const m of [...memories].sort((a, b) => b.date.localeCompare(a.date))) {
      if (m.photoId) {
        pushUnique({
          photoId: m.photoId,
          filterGroup: 'memories',
          tag: m.category,
          caption: m.title,
          date: m.date,
        });
      }
    }

    for (const r of [...relatives].sort((a, b) => a.order - b.order)) {
      if (r.photoId) {
        pushUnique({
          photoId: r.photoId,
          filterGroup: 'relatives',
          tag: r.relation,
          caption: r.name,
        });
      }
    }

    return list;
  }, [profile, monthlyCards, memories, relatives]);

  const resolvedItems = useMemo(() => {
    return entries
      .filter((entry) => filter === 'all' || entry.filterGroup === filter)
      .map((entry) => {
        const src = photoUrls.get(entry.photoId);
        if (!src) return null;
        return {
          ...entry,
          src,
          formattedDate: entry.date ? formatFrenchShortDate(entry.date) : undefined,
        };
      })
      .filter((v): v is NonNullable<typeof v> => v !== null);
  }, [entries, filter, photoUrls]);

  const lightboxItems: LightboxItem[] = resolvedItems.map((i) => ({
    src: i.src,
    caption: i.caption,
    tag: i.tag,
    date: i.formattedDate,
  }));

  return (
    <>
      <SheetModal
        open={open}
        onClose={onClose}
        title="Album photos"
        subtitle={`${resolvedItems.length} photo${resolvedItems.length > 1 ? 's' : ''} stockée${resolvedItems.length > 1 ? 's' : ''} en local`}
        footer={
          resolvedItems.length > 0 ? (
            <button
              type="button"
              onClick={() => setSlideshowState({ index: 0, autoPlay: true })}
              className="btn-primary w-full text-xs"
            >
              <Play className="h-4 w-4 fill-current" />
              Lancer le diaporama ({resolvedItems.length})
            </button>
          ) : undefined
        }
      >
        <div className="space-y-4">
          {/* Filters */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(
              [
                { id: 'all', label: 'Toutes' },
                { id: 'memories', label: 'Souvenirs' },
                { id: 'monthly', label: 'Mois par mois' },
                { id: 'relatives', label: 'Proches' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor:
                    filter === opt.id ? 'var(--accent-sage)' : 'var(--bg-subtle)',
                  color: filter === opt.id ? '#ffffff' : 'var(--ink-secondary)',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {resolvedItems.length === 0 ? (
            <div className="py-10 text-center">
              <div
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
                style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
              >
                <Images className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
                Aucune photo dans cette catégorie
              </p>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                Ajoutez des photos dans le Journal, la galerie Mois par mois ou le Trombinoscope.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {resolvedItems.map((item, idx) => (
                <button
                  key={item.photoId}
                  type="button"
                  onClick={() => setSlideshowState({ index: idx, autoPlay: false })}
                  className="group relative aspect-square overflow-hidden rounded-xl border transition-transform active:scale-95"
                  style={{
                    borderColor: 'var(--border-soft)',
                    backgroundColor: 'var(--bg-subtle)',
                  }}
                >
                  <img
                    src={item.src}
                    alt={item.caption}
                    className="h-full w-full object-cover"
                  />
                  <span
                    className="absolute bottom-1 left-1 rounded-full px-1.5 py-0.5 text-[9px] font-semibold"
                    style={{
                      backgroundColor: 'rgba(46, 52, 54, 0.65)',
                      color: '#ffffff',
                    }}
                  >
                    {item.tag}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </SheetModal>

      {slideshowState && (
        <Lightbox
          items={lightboxItems}
          initialIndex={slideshowState.index}
          autoPlayInitial={slideshowState.autoPlay}
          onClose={() => setSlideshowState(null)}
        />
      )}
    </>
  );
}
