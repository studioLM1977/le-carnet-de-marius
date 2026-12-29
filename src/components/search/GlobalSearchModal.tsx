import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookHeart,
  CalendarClock,
  Feather,
  MessageCircleHeart,
  Mic,
  Ruler,
  Search,
  Users,
  Utensils,
} from 'lucide-react';
import { formatFrenchShortDate } from '../../lib/dates';
import {
  SEARCH_KIND_LABELS,
  searchCarnet,
  type SearchDataSource,
  type SearchResultKind,
} from '../../lib/search';
import type { AppTab } from '../../types/models';
import { SheetModal } from '../ui/SheetModal';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  data: SearchDataSource;
  onNavigate: (tab: AppTab) => void;
}

const KIND_ICONS: Record<SearchResultKind, typeof Search> = {
  memory: BookHeart,
  audio: Mic,
  word: MessageCircleHeart,
  taste: Utensils,
  relative: Users,
  guestbook: Feather,
  measurement: Ruler,
  appointment: CalendarClock,
};

export function GlobalSearchModal({
  open,
  onClose,
  data,
  onNavigate,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => searchCarnet(query, data), [query, data]);

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  return (
    <SheetModal
      open={open}
      onClose={handleClose}
      title="Rechercher dans le carnet"
      subtitle="Souvenirs, notes vocales, mots, goûts, proches (les lettres scellées restent secrètes)"
    >
      <div className="space-y-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: 'var(--ink-muted)' }}
          />
          <input
            type="search"
            autoFocus
            className="paper-input"
            style={{ paddingLeft: '2.5rem' }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex. sourire, Hélène, Areuh, promenade…"
          />
        </div>

        {query.trim().length < 2 ? (
          <div className="rounded-2xl p-4 text-center" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              Tapez au moins 2 lettres pour retrouver instantanément un souvenir, un mot doux, un
              proche ou une mesure.
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {['sourire', 'bain', 'Areuh', 'Hélène'].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="rounded-full px-3 py-1 text-[11px] font-semibold transition-opacity hover:opacity-80"
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--accent-sage)',
                    border: '1px solid var(--border-soft)',
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        ) : results.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm font-semibold" style={{ color: 'var(--ink-primary)' }}>
              Aucun résultat pour « {query.trim()} »
            </p>
            <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
              Essayez un autre mot-clé. Les lettres scellées jusqu’aux 18 ans sont exclues de la
              recherche.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
              {results.length} résultat{results.length > 1 ? 's' : ''}
            </p>
            {results.map((item) => {
              const Icon = KIND_ICONS[item.kind];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.targetTab);
                    handleClose();
                  }}
                  className="paper-card flex w-full items-center gap-3 p-3 text-left transition-transform active:scale-[0.99]"
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: 'var(--accent-sage-soft)',
                      color: 'var(--accent-sage)',
                    }}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--ink-secondary)',
                        }}
                      >
                        {SEARCH_KIND_LABELS[item.kind]}
                      </span>
                      {item.date && (
                        <span className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                          {formatFrenchShortDate(item.date)}
                        </span>
                      )}
                    </div>
                    <p
                      className="mt-0.5 truncate text-sm font-semibold"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {item.title}
                    </p>
                    {item.subtitle && (
                      <p
                        className="truncate text-xs"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {item.subtitle}
                      </p>
                    )}
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </SheetModal>
  );
}
