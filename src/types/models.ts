export type MemoryCategory =
  | 'Éveil'
  | 'Motricité'
  | 'Dodo'
  | 'Alimentation'
  | 'Moments drôles'
  | 'Santé/Visites';

export const MEMORY_CATEGORIES: MemoryCategory[] = [
  'Éveil',
  'Motricité',
  'Dodo',
  'Alimentation',
  'Moments drôles',
  'Santé/Visites',
];

export type AudioCategory =
  | 'Gazouillis'
  | 'Rire'
  | 'Berceuse'
  | 'Mot d’un proche'
  | 'Autre';

export const AUDIO_CATEGORIES: AudioCategory[] = [
  'Gazouillis',
  'Rire',
  'Berceuse',
  'Mot d’un proche',
  'Autre',
];

export type TasteCategory =
  | 'Légume'
  | 'Fruit'
  | 'Céréale'
  | 'Protéine'
  | 'Laitage'
  | 'Autre';

export const TASTE_CATEGORIES: TasteCategory[] = [
  'Légume',
  'Fruit',
  'Céréale',
  'Protéine',
  'Laitage',
  'Autre',
];

export type TasteReaction = 'loved' | 'neutral' | 'grimace';

export interface FirstWordEntry {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  spoken: string;
  meaning: string;
  note?: string;
  audioClipId?: string;
  createdAt: string;
}

export interface TasteDiscoveryEntry {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  food: string;
  category: TasteCategory;
  reaction: TasteReaction;
  texture?: string;
  note?: string;
  createdAt: string;
}

export type RelativeBranch =
  | 'parents'
  | 'grandparents'
  | 'greatGrandparents'
  | 'extended';

export interface TimeCapsule {
  weather: string;
  news: string;
  song: string;
  breadPrice: string;
  anecdote: string;
}

export interface BabyProfile {
  id: 'main';
  firstName: string;
  /** Local ISO string YYYY-MM-DDTHH:mm:ss or YYYY-MM-DD or empty string */
  birthDate: string;
  birthPlace: string;
  birthWeightG: number | null;
  birthHeightCm: number | null;
  birthHeadCm: number | null;
  photoId?: string;
  timeCapsule: TimeCapsule;
  updatedAt: string;
}

export interface GrowthMeasurement {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  weightG: number | null;
  heightCm: number | null;
  headCm: number | null;
  note?: string;
}

export interface MemoryEntry {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  category: MemoryCategory;
  title: string;
  note: string;
  moodEmoji?: string;
  photoId?: string;
  isMilestone: boolean;
  milestoneKey?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MonthlyCard {
  monthIndex: number; // 0, 1, 2, ...
  photoId?: string;
  summary: string;
  highlights: string;
  date?: string;
  updatedAt: string;
}

export interface RelativeCard {
  id: string;
  name: string;
  relation: string;
  branch?: RelativeBranch;
  photoId?: string;
  note: string;
  order: number;
}

export interface GuestbookEntry {
  id: string;
  author: string;
  relation: string;
  message: string;
  prediction?: string;
  sealed: boolean;
  createdAt: string;
}

export interface AppointmentItem {
  id: string;
  date: string;
  title: string;
  location?: string;
  done: boolean;
}

export type DailyLogKind = 'biberon' | 'tetee' | 'sieste' | 'couche';

export interface DailyLogItem {
  id: string;
  timestamp: string;
  kind: DailyLogKind;
  detail: string;
}

export interface PracticalData {
  id: 'main';
  clothingSize: string;
  diaperSize: string;
  shoeSize: string;
  pediatricianMemo: string;
  appointments: AppointmentItem[];
  dailyLogs: DailyLogItem[];
  updatedAt: string;
}

export interface StoredPhoto {
  id: string;
  blob: Blob;
  mimeType: string;
  width: number;
  height: number;
  createdAt: string;
}

export interface StoredAudioClip {
  id: string;
  blob: Blob;
  mimeType: string;
  durationSec: number;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  category: AudioCategory;
  speaker?: string;
  note?: string;
  createdAt: string;
}

export interface SerializedAudioClip {
  id: string;
  dataUrl: string;
  mimeType: string;
  durationSec: number;
  title: string;
  date: string;
  category: AudioCategory;
  speaker?: string;
  note?: string;
  createdAt: string;
}

export interface ToothRecord {
  toothId: string;
  /** YYYY-MM-DD */
  eruptedDate: string;
  note?: string;
}

export interface AppSettings {
  id: 'main';
  practicalModeEnabled: boolean;
  darkMode: boolean;
  pinEnabled: boolean;
  pinHash: string | null;
  isDemoDataActive: boolean;
  lastBackupAt: string | null;
  maxMonthIndex: number;
  soundsEnabled?: boolean;
  animationsEnabled?: boolean;
  autoPlayMusicOnVisit?: boolean;
}

export interface SerializedPhoto {
  id: string;
  dataUrl: string;
  mimeType: string;
  width: number;
  height: number;
  createdAt: string;
}

export interface BackupPayloadV1 {
  version: 1;
  exportedAt: string;
  profile: Omit<BabyProfile, 'id'> & { id?: 'main' };
  measurements: GrowthMeasurement[];
  memories: MemoryEntry[];
  monthlyCards?: MonthlyCard[];
  relatives?: RelativeCard[];
  guestbook: GuestbookEntry[];
  teeth?: ToothRecord[];
  audioClips?: SerializedAudioClip[];
  firstWords?: FirstWordEntry[];
  tastes?: TasteDiscoveryEntry[];
  practical?: Omit<PracticalData, 'id'> & { id?: 'main' };
  settings?: Partial<Omit<AppSettings, 'id'>>;
  photos?: SerializedPhoto[];
}

export type AppTab = 'home' | 'journal' | 'evolution' | 'family' | 'settings';
