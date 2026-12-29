import { describe, expect, it } from 'vitest';
import { searchCarnet, type SearchDataSource } from '../search';

const sampleData: SearchDataSource = {
  memories: [
    {
      id: 's1',
      date: '2026-12-18',
      category: 'Éveil',
      title: '1er vrai sourire',
      note: 'Juste après la tétée',
      isMilestone: true,
      createdAt: '2026-12-18T09:00:00',
      updatedAt: '2026-12-18T09:00:00',
    },
  ],
  audioClips: [
    {
      id: 'a1',
      blob: new Blob(['test'], { type: 'audio/wav' }),
      mimeType: 'audio/wav',
      durationSec: 3,
      title: 'Boîte à musique',
      date: '2026-12-27',
      category: 'Berceuse',
      speaker: 'Maman & Papa',
      createdAt: '2026-12-27T20:00:00',
    },
  ],
  firstWords: [
    {
      id: 'fw1',
      date: '2026-12-26',
      spoken: 'Areuh',
      meaning: 'Première conversation',
      createdAt: '2026-12-26T08:00:00',
    },
  ],
  tastes: [
    {
      id: 't1',
      date: '2027-04-12',
      food: 'Purée de carotte',
      category: 'Légume',
      reaction: 'loved',
      createdAt: '2027-04-12T12:00:00',
    },
  ],
  relatives: [
    {
      id: 'r1',
      name: 'Hélène',
      relation: 'Grand-mère',
      note: 'Tricoteuse de chaussons',
      order: 0,
    },
  ],
  guestbook: [
    {
      id: 'g1',
      author: 'Jacques',
      relation: 'Grand-père',
      message: 'Bon vent mon petit marin !',
      sealed: false,
      createdAt: '2026-12-03T10:00:00',
    },
    {
      id: 'g2',
      author: 'Claire & Léo',
      relation: 'Marraine & Parrain',
      message: 'Une promesse secrète pour tes 18 ans !',
      prediction: 'Aventurier',
      sealed: true,
      createdAt: '2026-12-25T10:00:00',
    },
  ],
  measurements: [
    {
      id: 'm1',
      date: '2026-12-29',
      weightG: 4350,
      heightCm: 54,
      headCm: 37,
      note: 'Visite du 1er mois',
    },
  ],
  appointments: [
    {
      id: 'rdv1',
      date: '2027-01-29',
      title: 'Pédiatre des 2 mois',
      location: 'Dr. Martin',
      done: false,
    },
  ],
};

describe('searchCarnet', () => {
  it('performs accent- and case-insensitive matching across all unlocked types', () => {
    expect(searchCarnet('helene', sampleData)[0]?.kind).toBe('relative');
    expect(searchCarnet('PUREE', sampleData)[0]?.kind).toBe('taste');
    expect(searchCarnet('areuh', sampleData)[0]?.kind).toBe('word');
    expect(searchCarnet('boite', sampleData)[0]?.kind).toBe('audio');
    expect(searchCarnet('sourire', sampleData)[0]?.kind).toBe('memory');
    expect(searchCarnet('marin', sampleData)[0]?.kind).toBe('guestbook');
    expect(searchCarnet('pediatre', sampleData)[0]?.kind).toBe('appointment');
  });

  it('strictly excludes sealed 18th-birthday guestbook entries from search results', () => {
    expect(searchCarnet('promesse', sampleData)).toHaveLength(0);
    expect(searchCarnet('aventurier', sampleData)).toHaveLength(0);
    expect(searchCarnet('claire', sampleData)).toHaveLength(0);
  });

  it('returns empty array for short queries (< 2 chars)', () => {
    expect(searchCarnet('a', sampleData)).toHaveLength(0);
    expect(searchCarnet(' ', sampleData)).toHaveLength(0);
  });
});
