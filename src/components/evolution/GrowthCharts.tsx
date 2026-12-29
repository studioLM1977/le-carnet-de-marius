import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info } from 'lucide-react';
import { formatFrenchDayMonth } from '../../lib/dates';
import type { GrowthMeasurement } from '../../types/models';

interface GrowthChartsProps {
  measurements: GrowthMeasurement[];
}

interface ChartPoint {
  label: string;
  fullDate: string;
  value: number;
}

export function GrowthCharts({ measurements }: GrowthChartsProps) {
  const sorted = [...measurements].sort((a, b) => a.date.localeCompare(b.date));

  const weightPoints: ChartPoint[] = sorted
    .filter((m) => m.weightG !== null)
    .map((m) => ({
      label: formatFrenchDayMonth(m.date),
      fullDate: m.date,
      value: m.weightG as number,
    }));

  const heightPoints: ChartPoint[] = sorted
    .filter((m) => m.heightCm !== null)
    .map((m) => ({
      label: formatFrenchDayMonth(m.date),
      fullDate: m.date,
      value: m.heightCm as number,
    }));

  const headPoints: ChartPoint[] = sorted
    .filter((m) => m.headCm !== null)
    .map((m) => ({
      label: formatFrenchDayMonth(m.date),
      fullDate: m.date,
      value: m.headCm as number,
    }));

  return (
    <div className="space-y-4">
      <SingleMetricChart
        id="weight"
        title="Poids"
        unit="g"
        color="#6B9080"
        data={weightPoints}
        formatValue={(v) => `${Math.round(v)} g (${(v / 1000).toFixed(2).replace('.', ',')} kg)`}
        domainPadding={200}
      />

      <SingleMetricChart
        id="height"
        title="Taille"
        unit="cm"
        color="#5C85A3"
        data={heightPoints}
        formatValue={(v) => `${String(v).replace('.', ',')} cm`}
        domainPadding={2}
      />

      <SingleMetricChart
        id="head"
        title="Périmètre crânien"
        unit="cm"
        color="#D4957A"
        data={headPoints}
        formatValue={(v) => `${String(v).replace('.', ',')} cm`}
        domainPadding={1}
      />

      <div
        className="flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-xs leading-relaxed"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-soft)',
          color: 'var(--ink-secondary)',
        }}
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent-slate)' }} />
        <p>
          Ce suivi est purement souvenir et ne remplace pas le carnet de santé médical ni
          l’avis de votre pédiatre.
        </p>
      </div>
    </div>
  );
}

function SingleMetricChart({
  id,
  title,
  unit,
  color,
  data,
  formatValue,
  domainPadding,
}: {
  id: string;
  title: string;
  unit: string;
  color: string;
  data: ChartPoint[];
  formatValue: (val: number) => string;
  domainPadding: number;
}) {
  const latest = data.length > 0 ? data[data.length - 1] : null;
  const gradientId = `grad-${id}`;

  return (
    <section className="paper-card p-4 sm:p-5">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h3
          className="font-serif-editorial text-lg font-medium"
          style={{ color: 'var(--ink-primary)' }}
        >
          {title}
        </h3>
        {latest && (
          <span
            className="tabular-nums rounded-full px-2.5 py-0.5 text-xs font-semibold"
            style={{ backgroundColor: 'var(--bg-subtle)', color }}
          >
            {String(latest.value).replace('.', ',')} {unit}
          </span>
        )}
      </div>

      {data.length === 0 ? (
        <div
          className="flex h-36 items-center justify-center rounded-2xl border border-dashed text-xs"
          style={{
            borderColor: 'var(--border-medium)',
            backgroundColor: 'var(--bg-subtle)',
            color: 'var(--ink-muted)',
          }}
        >
          Ajoutez une mesure de {title.toLowerCase()} pour afficher la courbe.
        </div>
      ) : (
        <div className="h-[205px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 2 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.28} />
                  <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="var(--border-soft)"
                strokeDasharray="4 4"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: 'var(--ink-muted)' }}
                axisLine={false}
                tickLine={false}
                domain={[
                  (min: number) => Math.max(0, Math.floor(min - domainPadding)),
                  (max: number) => Math.ceil(max + domainPadding),
                ]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-soft)',
                  borderRadius: '14px',
                  boxShadow: 'var(--shadow-card)',
                  color: 'var(--ink-primary)',
                  fontSize: '12px',
                }}
                formatter={(value: number) => [formatValue(value), title]}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={color}
                strokeWidth={2.5}
                fillOpacity={1}
                fill={`url(#${gradientId})`}
                dot={{ r: 4, fill: color, stroke: '#ffffff', strokeWidth: 2 }}
                activeDot={{ r: 6, fill: color, stroke: '#ffffff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
