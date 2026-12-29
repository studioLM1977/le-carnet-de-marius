// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../db/database';
import { exportBackupJson, importBackupJson, parseBackupJson } from '../backup';
import { clearDemoData, seedDemoData } from '../demoData';

describe('backup export / import', () => {
  beforeEach(async () => {
    await clearDemoData();
    await db.photos.clear();
  });

  it('round-trips a full backup including binary photo blobs, audio clips, and teeth', async () => {
    await seedDemoData();

    const sampleBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
    await db.photos.put({
      id: 'test_photo_1',
      blob: new Blob([sampleBytes], { type: 'image/png' }),
      mimeType: 'image/png',
      width: 100,
      height: 100,
      createdAt: '2026-12-29T10:00:00',
    });

    await db.teeth.put({
      toothId: 'l-ic-r',
      eruptedDate: '2027-06-02',
      note: 'Première petite perle',
    });

    await db.tastes.put({
      id: 'taste_1',
      date: '2027-04-12',
      food: 'Carotte',
      category: 'Légume',
      reaction: 'loved',
      texture: 'Purée lisse',
      createdAt: '2027-04-12T12:00:00',
    });

    const exported = await exportBackupJson();
    const summary = parseBackupJson(exported);
    expect(summary.childName).toBe('Marius');
    expect(summary.memoriesCount).toBe(6);
    expect(summary.measurementsCount).toBe(3);
    expect(summary.guestbookCount).toBe(4);
    expect(summary.photosCount).toBe(1);
    expect(summary.audioClipsCount).toBe(1);
    expect(summary.teethCount).toBe(1);
    expect(summary.firstWordsCount).toBe(1);
    expect(summary.tastesCount).toBe(1);

    await clearDemoData();
    expect(await db.memories.count()).toBe(0);
    expect(await db.photos.count()).toBe(0);
    expect(await db.audioClips.count()).toBe(0);
    expect(await db.teeth.count()).toBe(0);
    expect(await db.firstWords.count()).toBe(0);
    expect(await db.tastes.count()).toBe(0);

    await importBackupJson(exported);
    expect(await db.memories.count()).toBe(6);
    expect(await db.measurements.count()).toBe(3);
    expect(await db.relatives.count()).toBe(5);
    expect(await db.teeth.count()).toBe(1);
    expect(await db.audioClips.count()).toBe(1);
    expect(await db.firstWords.count()).toBe(1);
    expect(await db.tastes.count()).toBe(1);
    const restoredPhoto = await db.photos.get('test_photo_1');
    expect(restoredPhoto).toBeDefined();
    expect(restoredPhoto?.blob.size).toBe(sampleBytes.length);
  });

  it('accepts minimal v1 schema matching specification example', async () => {
    const minimalJson = JSON.stringify({
      version: 1,
      profile: {
        firstName: 'Marius',
        birthDate: '2026-11-29T08:42:00',
        birthPlace: 'Marseille',
        birthWeightG: 3420,
        birthHeightCm: 50.5,
        birthHeadCm: 34.5,
        timeCapsule: { weather: 'Soleil', news: '', song: '', breadPrice: '1,25 €' },
      },
      measurements: [
        { id: 'm1', date: '2026-12-29', weightG: 4350, heightCm: 54, headCm: 37 },
      ],
      memories: [
        {
          id: 's1',
          date: '2026-12-18',
          category: 'Éveil',
          title: '1er vrai sourire',
          note: 'Magique',
          isMilestone: true,
        },
      ],
      guestbook: [
        {
          id: 'g1',
          author: 'Hélène',
          relation: 'Grand-mère',
          message: 'Bienvenue !',
          prediction: 'Voyageur',
          sealed: false,
        },
      ],
    });

    const summary = await importBackupJson(minimalJson);
    expect(summary.memoriesCount).toBe(1);
    expect(summary.teethCount).toBe(0);
    expect(summary.audioClipsCount).toBe(0);
    expect(await db.memories.count()).toBe(1);
    expect((await db.profile.get('main'))?.firstName).toBe('Marius');
  });

  it('rejects malformed or wrong-version backups', () => {
    expect(() => parseBackupJson('not json')).toThrow();
    expect(() => parseBackupJson(JSON.stringify({ version: 2, profile: {} }))).toThrow();
  });
});
