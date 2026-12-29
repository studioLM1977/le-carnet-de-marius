import { useState } from 'react';
import { ArrowLeftRight, Camera } from 'lucide-react';
import { usePhotoUrl } from '../../hooks/usePhotoUrl';
import type { MonthlyCard } from '../../types/models';

interface BeforeAfterCompareProps {
  monthIndices: number[];
  cardsByMonth: Map<number, MonthlyCard>;
}

export function BeforeAfterCompare({
  monthIndices,
  cardsByMonth,
}: BeforeAfterCompareProps) {
  const [leftMonth, setLeftMonth] = useState(0);
  const [rightMonth, setRightMonth] = useState(monthIndices.includes(1) ? 1 : monthIndices[monthIndices.length - 1] ?? 0);
  const [sliderMode, setSliderMode] = useState(false);
  const [splitPct, setSplitPct] = useState(50);

  const leftCard = cardsByMonth.get(leftMonth);
  const rightCard = cardsByMonth.get(rightMonth);
  const leftUrl = usePhotoUrl(leftCard?.photoId);
  const rightUrl = usePhotoUrl(rightCard?.photoId);
  const canUseSlider = Boolean(leftUrl && rightUrl);

  const monthLabel = (m: number) => (m === 0 ? 'M0 · Naiss.' : `M${m} · ${m} mois`);

  return (
    <section className="paper-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.1em]"
            style={{ color: 'var(--accent-slate)' }}
          >
            Comparateur visuel
          </p>
          <h2
            className="font-serif-editorial text-lg font-medium"
            style={{ color: 'var(--ink-primary)' }}
          >
            Avant / Après
          </h2>
        </div>

        {canUseSlider && (
          <button
            type="button"
            onClick={() => setSliderMode((v) => !v)}
            className="btn-secondary px-3 py-1.5 text-[11px]"
          >
            <ArrowLeftRight className="h-3 w-3" />
            {sliderMode ? 'Côte à côte' : 'Curseur'}
          </button>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <select
          aria-label="Mois avant"
          value={leftMonth}
          onChange={(e) => setLeftMonth(Number(e.target.value))}
          className="paper-input py-2 text-xs font-semibold"
        >
          {monthIndices.map((m) => (
            <option key={m} value={m}>
              {monthLabel(m)}
            </option>
          ))}
        </select>
        <select
          aria-label="Mois après"
          value={rightMonth}
          onChange={(e) => setRightMonth(Number(e.target.value))}
          className="paper-input py-2 text-xs font-semibold"
        >
          {monthIndices.map((m) => (
            <option key={m} value={m}>
              {monthLabel(m)}
            </option>
          ))}
        </select>
      </div>

      {sliderMode && canUseSlider && leftUrl && rightUrl ? (
        <div className="mt-3.5 space-y-2.5">
          <div
            className="relative aspect-square w-full overflow-hidden rounded-2xl border select-none"
            style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-subtle)' }}
          >
            {/* After image (full base) */}
            <img
              src={rightUrl}
              alt={monthLabel(rightMonth)}
              className="h-full w-full object-cover"
            />
            {/* Before image (clipped left) */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
            >
              <img
                src={leftUrl}
                alt={monthLabel(leftMonth)}
                className="h-full w-full object-cover"
              />
            </div>
            {/* Divider line */}
            <div
              className="pointer-events-none absolute bottom-0 top-0 w-0.5 bg-white shadow"
              style={{ left: `${splitPct}%` }}
            >
              <div className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#2E3436] shadow-md">
                <ArrowLeftRight className="h-3.5 w-3.5" />
              </div>
            </div>

            <span className="absolute bottom-2.5 left-2.5 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              M{leftMonth}
            </span>
            <span className="absolute bottom-2.5 right-2.5 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              M{rightMonth}
            </span>
          </div>

          <input
            type="range"
            min={5}
            max={95}
            value={splitPct}
            onChange={(e) => setSplitPct(Number(e.target.value))}
            aria-label="Glisser pour comparer avant et après"
            className="w-full accent-[#6B9080]"
          />
        </div>
      ) : (
        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          {[
            { idx: leftMonth, url: leftUrl, card: leftCard },
            { idx: rightMonth, url: rightUrl, card: rightCard },
          ].map(({ idx, url, card }, i) => (
            <div key={`${idx}-${i}`} className="space-y-1.5">
              <div
                className="relative aspect-square overflow-hidden rounded-2xl border"
                style={{ borderColor: 'var(--border-soft)', backgroundColor: 'var(--bg-subtle)' }}
              >
                {url ? (
                  <img
                    src={url}
                    alt={monthLabel(idx)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className="flex h-full w-full flex-col items-center justify-center gap-1 p-2 text-center"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    <Camera className="h-5 w-5 opacity-60" />
                    <span className="text-[11px]">Pas de photo</span>
                  </div>
                )}
                <span
                  className="absolute bottom-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{
                    backgroundColor: 'rgba(46, 52, 54, 0.65)',
                    color: '#ffffff',
                  }}
                >
                  M{idx}
                </span>
              </div>
              {card?.highlights && (
                <p
                  className="line-clamp-2 text-[11px] leading-snug"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {card.highlights}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
