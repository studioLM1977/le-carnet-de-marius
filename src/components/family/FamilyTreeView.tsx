import { Baby } from 'lucide-react';
import { BRANCH_LABELS, inferRelativeBranch } from '../../lib/relativesTree';
import type { BabyProfile, RelativeBranch, RelativeCard } from '../../types/models';
import { PhotoImage } from '../ui/PhotoImage';

interface FamilyTreeViewProps {
  profile: BabyProfile;
  relatives: RelativeCard[];
  onEditRelative: (rel: RelativeCard) => void;
}

export function FamilyTreeView({
  profile,
  relatives,
  onEditRelative,
}: FamilyTreeViewProps) {
  const sorted = [...relatives].sort((a, b) => a.order - b.order);

  const grouped: Record<RelativeBranch, RelativeCard[]> = {
    greatGrandparents: [],
    grandparents: [],
    parents: [],
    extended: [],
  };

  for (const rel of sorted) {
    grouped[inferRelativeBranch(rel)].push(rel);
  }

  const initialsOf = (name: string) => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  const renderBranchRow = (
    branch: RelativeBranch,
    toneBg: string,
    toneInk: string
  ) => {
    const members = grouped[branch];
    if (members.length === 0) return null;

    return (
      <div key={branch} className="relative flex flex-col items-center">
        <span
          className="mb-2 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
          style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-muted)' }}
        >
          {BRANCH_LABELS[branch]}
        </span>

        <div className="flex flex-wrap items-start justify-center gap-3">
          {members.map((rel) => (
            <button
              key={rel.id}
              type="button"
              onClick={() => onEditRelative(rel)}
              className="flex w-[112px] flex-col items-center rounded-2xl border p-2.5 text-center transition-transform active:scale-95"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-soft)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div
                className="h-11 w-11 overflow-hidden rounded-full border-2"
                style={{
                  backgroundColor: toneBg,
                  borderColor: 'var(--bg-card)',
                  boxShadow: '0 0 0 1px var(--border-soft)',
                }}
              >
                <PhotoImage
                  photoId={rel.photoId}
                  alt={rel.name}
                  className="h-full w-full object-cover"
                  fallback={
                    <div
                      className="font-serif-editorial flex h-full w-full items-center justify-center text-sm font-medium"
                      style={{ color: toneInk }}
                    >
                      {initialsOf(rel.name)}
                    </div>
                  }
                />
              </div>
              <p
                className="mt-1.5 line-clamp-1 text-xs font-semibold"
                style={{ color: 'var(--ink-primary)' }}
              >
                {rel.name}
              </p>
              <p className="line-clamp-1 text-[10px]" style={{ color: toneInk }}>
                {rel.relation}
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  };

  const Connector = () => (
    <div className="flex justify-center" aria-hidden="true">
      <svg width="160" height="24" viewBox="0 0 160 24" fill="none">
        <path
          d="M80 0 V12 M24 12 H136 M24 12 V24 M136 12 V24 M80 12 V24"
          stroke="var(--border-medium)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );

  const SingleStem = () => (
    <div className="flex justify-center" aria-hidden="true">
      <svg width="24" height="22" viewBox="0 0 24 22" fill="none">
        <path
          d="M12 0 V22"
          stroke="var(--border-medium)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );

  return (
    <div className="paper-card space-y-1 overflow-hidden p-4 sm:p-5">
      <p
        className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[0.12em]"
        style={{ color: 'var(--accent-sage)' }}
      >
        L’arbre de {profile.firstName}
      </p>

      {/* Great Grandparents */}
      {grouped.greatGrandparents.length > 0 && (
        <>
          {renderBranchRow(
            'greatGrandparents',
            'var(--accent-gold-soft)',
            'var(--accent-gold-ink)'
          )}
          <Connector />
        </>
      )}

      {/* Grandparents */}
      {grouped.grandparents.length > 0 && (
        <>
          {renderBranchRow(
            'grandparents',
            'var(--accent-slate-soft)',
            'var(--accent-slate)'
          )}
          <Connector />
        </>
      )}

      {/* Parents */}
      {grouped.parents.length > 0 && (
        <>
          {renderBranchRow(
            'parents',
            'var(--accent-peach-soft)',
            'var(--accent-peach-ink)'
          )}
          <Connector />
        </>
      )}

      {/* Central Node: Marius */}
      <div className="flex flex-col items-center py-1">
        <div
          className="flex flex-col items-center rounded-[1.5rem] border-2 px-6 py-3.5 text-center"
          style={{
            backgroundColor: 'var(--accent-sage-soft)',
            borderColor: 'var(--accent-sage)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div
            className="h-16 w-16 overflow-hidden rounded-full border-3"
            style={{
              borderColor: '#ffffff',
              backgroundColor: 'var(--bg-card)',
            }}
          >
            <PhotoImage
              photoId={profile.photoId}
              alt={profile.firstName}
              className="h-full w-full object-cover"
              fallback={
                <div
                  className="flex h-full w-full items-center justify-center"
                  style={{ color: 'var(--accent-sage)' }}
                >
                  <Baby className="h-7 w-7" />
                </div>
              }
            />
          </div>
          <p
            className="font-serif-editorial mt-2 text-lg font-medium"
            style={{ color: 'var(--ink-primary)' }}
          >
            {profile.firstName}
          </p>
          <p className="text-[10px] font-semibold" style={{ color: 'var(--accent-sage)' }}>
            Au cœur de sa tribu
          </p>
        </div>
      </div>

      {/* Extended / Godparents */}
      {grouped.extended.length > 0 && (
        <>
          <SingleStem />
          {renderBranchRow(
            'extended',
            'var(--accent-sage-soft)',
            'var(--accent-sage)'
          )}
        </>
      )}

      <p className="pt-3 text-center text-[11px]" style={{ color: 'var(--ink-muted)' }}>
        Touchez un membre pour modifier sa fiche ou changer sa branche.
      </p>
    </div>
  );
}
