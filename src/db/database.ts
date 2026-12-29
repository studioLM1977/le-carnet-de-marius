import Dexie, { type Table } from 'dexie';
import type {
  AppSettings,
  BabyProfile,
  FirstWordEntry,
  GrowthMeasurement,
  GuestbookEntry,
  MemoryEntry,
  MonthlyCard,
  PracticalData,
  RelativeCard,
  StoredAudioClip,
  StoredPhoto,
  TasteDiscoveryEntry,
  ToothRecord,
} from '../types/models';
import { compressImageFile } from '../lib/imageCompression';

export class CarnetDeMariusDB extends Dexie {
  profile!: Table<BabyProfile, 'main'>;
  measurements!: Table<GrowthMeasurement, string>;
  memories!: Table<MemoryEntry, string>;
  monthlyCards!: Table<MonthlyCard, number>;
  relatives!: Table<RelativeCard, string>;
  guestbook!: Table<GuestbookEntry, string>;
  practical!: Table<PracticalData, 'main'>;
  photos!: Table<StoredPhoto, string>;
  audioClips!: Table<StoredAudioClip, string>;
  teeth!: Table<ToothRecord, string>;
  firstWords!: Table<FirstWordEntry, string>;
  tastes!: Table<TasteDiscoveryEntry, string>;
  settings!: Table<AppSettings, 'main'>;

  constructor() {
    super('CarnetDeMariusDB');
    this.version(1).stores({
      profile: 'id',
      measurements: 'id, date',
      memories: 'id, date, category, isMilestone, milestoneKey',
      monthlyCards: 'monthIndex',
      relatives: 'id, order',
      guestbook: 'id, createdAt, sealed',
      practical: 'id',
      photos: 'id',
      settings: 'id',
    });
    this.version(2).stores({
      profile: 'id',
      measurements: 'id, date',
      memories: 'id, date, category, isMilestone, milestoneKey',
      monthlyCards: 'monthIndex',
      relatives: 'id, order',
      guestbook: 'id, createdAt, sealed',
      practical: 'id',
      photos: 'id',
      audioClips: 'id, date, createdAt',
      teeth: 'toothId, eruptedDate',
      settings: 'id',
    });
    this.version(3).stores({
      profile: 'id',
      measurements: 'id, date',
      memories: 'id, date, category, isMilestone, milestoneKey',
      monthlyCards: 'monthIndex',
      relatives: 'id, order',
      guestbook: 'id, createdAt, sealed',
      practical: 'id',
      photos: 'id',
      audioClips: 'id, date, createdAt',
      teeth: 'toothId, eruptedDate',
      firstWords: 'id, date, createdAt',
      tastes: 'id, date, category, reaction',
      settings: 'id',
    });
  }
}

export const db = new CarnetDeMariusDB();

export function createId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${random}`;
}

export function createDefaultProfile(): BabyProfile {
  return {
    id: 'main',
    firstName: 'Marius',
    birthDate: '',
    birthPlace: '',
    birthWeightG: null,
    birthHeightCm: null,
    birthHeadCm: null,
    timeCapsule: {
      weather: '',
      news: '',
      song: '',
      breadPrice: '',
      anecdote: '',
    },
    updatedAt: new Date().toISOString(),
  };
}

export function createDefaultPractical(): PracticalData {
  return {
    id: 'main',
    clothingSize: '1 mois (54 cm)',
    diaperSize: 'Taille 1 (2–5 kg)',
    shoeSize: 'Chaussons 0–3 mois',
    pediatricianMemo: '',
    appointments: [],
    dailyLogs: [],
    updatedAt: new Date().toISOString(),
  };
}

export function createDefaultSettings(): AppSettings {
  return {
    id: 'main',
    practicalModeEnabled: true,
    darkMode: false,
    pinEnabled: false,
    pinHash: null,
    isDemoDataActive: false,
    lastBackupAt: null,
    maxMonthIndex: 12,
    soundsEnabled: true,
    animationsEnabled: true,
    autoPlayMusicOnVisit: true,
  };
}

export async function saveCompressedPhoto(file: Blob): Promise<string> {
  const compressed = await compressImageFile(file, 1200, 0.82);
  const id = createId('photo');
  await db.photos.put({
    id,
    blob: compressed.blob,
    mimeType: compressed.mimeType,
    width: compressed.width,
    height: compressed.height,
    createdAt: new Date().toISOString(),
  });
  return id;
}

export async function deletePhotoIfUnused(photoId: string | undefined): Promise<void> {
  if (!photoId) return;
  const [profile, memories, monthlyCards, relatives] = await Promise.all([
    db.profile.get('main'),
    db.memories.toArray(),
    db.monthlyCards.toArray(),
    db.relatives.toArray(),
  ]);

  const used =
    profile?.photoId === photoId ||
    memories.some((m) => m.photoId === photoId) ||
    monthlyCards.some((c) => c.photoId === photoId) ||
    relatives.some((r) => r.photoId === photoId);

  if (!used) {
    await db.photos.delete(photoId);
  }
}

export interface StorageStats {
  photoCount: number;
  photoBytes: number;
  audioCount: number;
  audioBytes: number;
  teethCount: number;
  firstWordsCount: number;
  tastesCount: number;
  memoriesCount: number;
  measurementsCount: number;
  relativesCount: number;
  guestbookCount: number;
}

export async function getStorageStats(): Promise<StorageStats> {
  const [
    photos,
    audioClips,
    teethCount,
    firstWordsCount,
    tastesCount,
    memoriesCount,
    measurementsCount,
    relativesCount,
    guestbookCount,
  ] = await Promise.all([
    db.photos.toArray(),
    db.audioClips.toArray(),
    db.teeth.count(),
    db.firstWords.count(),
    db.tastes.count(),
    db.memories.count(),
    db.measurements.count(),
    db.relatives.count(),
    db.guestbook.count(),
  ]);
  const photoBytes = photos.reduce((sum, p) => sum + (p.blob?.size || 0), 0);
  const audioBytes = audioClips.reduce((sum, a) => sum + (a.blob?.size || 0), 0);
  return {
    photoCount: photos.length,
    photoBytes,
    audioCount: audioClips.length,
    audioBytes,
    teethCount,
    firstWordsCount,
    tastesCount,
    memoriesCount,
    measurementsCount,
    relativesCount,
    guestbookCount,
  };
}
