import type {
  AppTab,
  AppointmentItem,
  FirstWordEntry,
  GrowthMeasurement,
  GuestbookEntry,
  MemoryEntry,
  RelativeCard,
  StoredAudioClip,
  TasteDiscoveryEntry,
} from '../types/models';
import { formatHeightCm, formatWeightKg } from './dates';

export type SearchResultKind =
  | 'memory'
  | 'audio'
  | 'word'
  | 'taste'
  | 'relative'
  | 'guestbook'
  | 'measurement'
  | 'appointment';

export interface SearchResultItem {
  id: string;
  kind: SearchResultKind;
  title: string;
  subtitle: string;
  date?: string;
  targetTab: AppTab;
}

export interface SearchDataSource {
  memories: MemoryEntry[];
  audioClips: StoredAudioClip[];
  firstWords: FirstWordEntry[];
  tastes: TasteDiscoveryEntry[];
  relatives: RelativeCard[];
  guestbook: GuestbookEntry[];
  measurements: GrowthMeasurement[];
  appointments: AppointmentItem[];
}

export function normalizeSearchText(input: string): string {
  return (input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export const SEARCH_KIND_LABELS: Record<SearchResultKind, string> = {
  memory: 'Souvenir',
  audio: 'Voix',
  word: '1er mot',
  taste: 'Goût',
  relative: 'Proche',
  guestbook: 'Livre d’or',
  measurement: 'Mesure',
  appointment: 'RDV',
};

/**
 * Accent- and case-insensitive search across the entire carnet.
 * IMPORTANT: Sealed 18th-birthday guestbook entries are strictly excluded
 * so their content can never be leaked through search queries.
 */
export function searchCarnet(
  rawQuery: string,
  data: SearchDataSource
): SearchResultItem[] {
  const q = normalizeSearchText(rawQuery);
  if (q.length < 2) return [];

  const matches = (...fields: Array<string | null | undefined>) =>
    fields.some((f) => f && normalizeSearchText(f).includes(q));

  const results: SearchResultItem[] = [];

  for (const m of data.memories) {
    if (matches(m.title, m.note, m.category)) {
      results.push({
        id: `mem:${m.id}`,
        kind: 'memory',
        title: m.title,
        subtitle: m.note || m.category,
        date: m.date,
        targetTab: 'journal',
      });
    }
  }

  for (const a of data.audioClips) {
    if (matches(a.title, a.speaker, a.note, a.category)) {
      results.push({
        id: `aud:${a.id}`,
        kind: 'audio',
        title: a.title,
        subtitle: [a.category, a.speaker, a.note].filter(Boolean).join(' · '),
        date: a.date,
        targetTab: 'journal',
      });
    }
  }

  for (const w of data.firstWords) {
    if (matches(w.spoken, w.meaning, w.note)) {
      results.push({
        id: `fw:${w.id}`,
        kind: 'word',
        title: `« ${w.spoken} »`,
        subtitle: w.meaning || w.note || 'Premier mot',
        date: w.date,
        targetTab: 'evolution',
      });
    }
  }

  for (const t of data.tastes) {
    if (matches(t.food, t.category, t.texture, t.note)) {
      results.push({
        id: `taste:${t.id}`,
        kind: 'taste',
        title: t.food,
        subtitle: [t.category, t.texture, t.note].filter(Boolean).join(' · '),
        date: t.date,
        targetTab: 'evolution',
      });
    }
  }

  for (const r of data.relatives) {
    if (matches(r.name, r.relation, r.note)) {
      results.push({
        id: `rel:${r.id}`,
        kind: 'relative',
        title: r.name,
        subtitle: [r.relation, r.note].filter(Boolean).join(' · '),
        targetTab: 'family',
      });
    }
  }

  // Strictly skip sealed 18th-birthday letters!
  for (const g of data.guestbook) {
    if (g.sealed) continue;
    if (matches(g.author, g.relation, g.message, g.prediction)) {
      results.push({
        id: `gb:${g.id}`,
        kind: 'guestbook',
        title: g.author,
        subtitle: g.message,
        date: g.createdAt.slice(0, 10),
        targetTab: 'family',
      });
    }
  }

  for (const meas of data.measurements) {
    const summary = `${formatWeightKg(meas.weightG)} · ${formatHeightCm(meas.heightCm)}`;
    if (matches(meas.note, meas.date, summary)) {
      results.push({
        id: `meas:${meas.id}`,
        kind: 'measurement',
        title: meas.note || 'Mesure de croissance',
        subtitle: summary,
        date: meas.date,
        targetTab: 'evolution',
      });
    }
  }

  for (const appt of data.appointments) {
    if (matches(appt.title, appt.location, appt.date)) {
      results.push({
        id: `appt:${appt.id}`,
        kind: 'appointment',
        title: appt.title,
        subtitle: appt.location || 'Rendez-vous',
        date: appt.date,
        targetTab: 'settings',
      });
    }
  }

  return results.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}
