import {
  createDefaultPractical,
  createDefaultProfile,
  createDefaultSettings,
  createId,
  db,
} from '../db/database';
import { blobToDataUrl, dataUrlToBlob } from './imageCompression';
import type {
  AudioCategory,
  BackupPayloadV1,
  BabyProfile,
  FirstWordEntry,
  GrowthMeasurement,
  GuestbookEntry,
  MemoryEntry,
  MonthlyCard,
  PracticalData,
  RelativeCard,
  SerializedAudioClip,
  SerializedPhoto,
  StoredAudioClip,
  StoredPhoto,
  TasteCategory,
  TasteDiscoveryEntry,
  TasteReaction,
  ToothRecord,
} from '../types/models';

export interface ParsedBackupSummary {
  payload: BackupPayloadV1;
  childName: string;
  memoriesCount: number;
  measurementsCount: number;
  monthlyCardsCount: number;
  relativesCount: number;
  guestbookCount: number;
  teethCount: number;
  audioClipsCount: number;
  firstWordsCount: number;
  tastesCount: number;
  photosCount: number;
  exportedAt: string | null;
}

export async function buildBackupPayload(): Promise<BackupPayloadV1> {
  const [
    profile,
    measurements,
    memories,
    monthlyCards,
    relatives,
    guestbook,
    teeth,
    audioClips,
    firstWords,
    tastes,
    practical,
    settings,
    photos,
  ] = await Promise.all([
    db.profile.get('main'),
    db.measurements.toArray(),
    db.memories.toArray(),
    db.monthlyCards.toArray(),
    db.relatives.toArray(),
    db.guestbook.toArray(),
    db.teeth.toArray(),
    db.audioClips.toArray(),
    db.firstWords.toArray(),
    db.tastes.toArray(),
    db.practical.get('main'),
    db.settings.get('main'),
    db.photos.toArray(),
  ]);

  const serializedPhotos: SerializedPhoto[] = await Promise.all(
    photos.map(async (photo) => ({
      id: photo.id,
      dataUrl: await blobToDataUrl(photo.blob),
      mimeType: photo.mimeType,
      width: photo.width,
      height: photo.height,
      createdAt: photo.createdAt,
    }))
  );

  const serializedAudio: SerializedAudioClip[] = await Promise.all(
    audioClips.map(async (clip) => ({
      id: clip.id,
      dataUrl: await blobToDataUrl(clip.blob),
      mimeType: clip.mimeType,
      durationSec: clip.durationSec,
      title: clip.title,
      date: clip.date,
      category: clip.category,
      speaker: clip.speaker,
      note: clip.note,
      createdAt: clip.createdAt,
    }))
  );

  const safeProfile = profile || createDefaultProfile();
  const safePractical = practical || createDefaultPractical();
  const safeSettings = settings || createDefaultSettings();

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: {
      firstName: safeProfile.firstName,
      birthDate: safeProfile.birthDate,
      birthPlace: safeProfile.birthPlace,
      birthWeightG: safeProfile.birthWeightG,
      birthHeightCm: safeProfile.birthHeightCm,
      birthHeadCm: safeProfile.birthHeadCm,
      photoId: safeProfile.photoId,
      timeCapsule: safeProfile.timeCapsule,
      updatedAt: safeProfile.updatedAt,
    },
    measurements,
    memories,
    monthlyCards,
    relatives,
    guestbook,
    teeth,
    audioClips: serializedAudio,
    firstWords,
    tastes,
    practical: {
      clothingSize: safePractical.clothingSize,
      diaperSize: safePractical.diaperSize,
      shoeSize: safePractical.shoeSize,
      pediatricianMemo: safePractical.pediatricianMemo,
      appointments: safePractical.appointments,
      dailyLogs: safePractical.dailyLogs,
      updatedAt: safePractical.updatedAt,
    },
    settings: {
      practicalModeEnabled: safeSettings.practicalModeEnabled,
      darkMode: safeSettings.darkMode,
      maxMonthIndex: safeSettings.maxMonthIndex,
      isDemoDataActive: safeSettings.isDemoDataActive,
      soundsEnabled: safeSettings.soundsEnabled ?? true,
      animationsEnabled: safeSettings.animationsEnabled ?? true,
      autoPlayMusicOnVisit: safeSettings.autoPlayMusicOnVisit ?? true,
    },
    photos: serializedPhotos,
  };
}

export async function exportBackupJson(): Promise<string> {
  const payload = await buildBackupPayload();
  const json = JSON.stringify(payload, null, 2);
  const current = await db.settings.get('main');
  await db.settings.put({
    ...(current || createDefaultSettings()),
    lastBackupAt: payload.exportedAt,
  });
  return json;
}

export async function downloadBackupFile(): Promise<{ fileName: string; sizeBytes: number }> {
  const json = await exportBackupJson();
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const dateStamp = new Date().toISOString().slice(0, 10);
  const fileName = `carnet-de-marius-sauvegarde-${dateStamp}.json`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return { fileName, sizeBytes: blob.size };
}

export function parseBackupJson(rawText: string): ParsedBackupSummary {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Le fichier sélectionné n’est pas un JSON valide.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Format de sauvegarde invalide.');
  }

  const obj = parsed as Record<string, unknown>;
  if (obj.version !== 1) {
    throw new Error('Version de sauvegarde non prise en charge (attendue : version 1).');
  }

  if (!obj.profile || typeof obj.profile !== 'object') {
    throw new Error('La sauvegarde ne contient pas la fiche de Marius.');
  }

  const profileObj = obj.profile as Record<string, unknown>;
  const measurements = Array.isArray(obj.measurements)
    ? (obj.measurements as GrowthMeasurement[])
    : [];
  const memories = Array.isArray(obj.memories)
    ? (obj.memories as MemoryEntry[])
    : [];
  const monthlyCards = Array.isArray(obj.monthlyCards)
    ? (obj.monthlyCards as MonthlyCard[])
    : [];
  const relatives = Array.isArray(obj.relatives)
    ? (obj.relatives as RelativeCard[])
    : [];
  const guestbook = Array.isArray(obj.guestbook)
    ? (obj.guestbook as GuestbookEntry[])
    : [];
  const teeth = Array.isArray(obj.teeth) ? (obj.teeth as ToothRecord[]) : [];
  const audioClips = Array.isArray(obj.audioClips)
    ? (obj.audioClips as SerializedAudioClip[])
    : [];
  const firstWords = Array.isArray(obj.firstWords)
    ? (obj.firstWords as FirstWordEntry[])
    : [];
  const tastes = Array.isArray(obj.tastes)
    ? (obj.tastes as TasteDiscoveryEntry[])
    : [];
  const photos = Array.isArray(obj.photos)
    ? (obj.photos as SerializedPhoto[])
    : [];

  return {
    payload: obj as unknown as BackupPayloadV1,
    childName:
      typeof profileObj.firstName === 'string' && profileObj.firstName.trim()
        ? profileObj.firstName.trim()
        : 'Marius',
    memoriesCount: memories.length,
    measurementsCount: measurements.length,
    monthlyCardsCount: monthlyCards.length,
    relativesCount: relatives.length,
    guestbookCount: guestbook.length,
    teethCount: teeth.length,
    audioClipsCount: audioClips.length,
    firstWordsCount: firstWords.length,
    tastesCount: tastes.length,
    photosCount: photos.length,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : null,
  };
}

export async function importBackupJson(rawText: string): Promise<ParsedBackupSummary> {
  const summary = parseBackupJson(rawText);
  const { payload } = summary;
  const now = new Date().toISOString();

  const rawProfile = payload.profile as Partial<BabyProfile>;
  const normalizedProfile: BabyProfile = {
    id: 'main',
    firstName: rawProfile.firstName || 'Marius',
    birthDate: rawProfile.birthDate || '',
    birthPlace: rawProfile.birthPlace || '',
    birthWeightG:
      typeof rawProfile.birthWeightG === 'number' ? rawProfile.birthWeightG : null,
    birthHeightCm:
      typeof rawProfile.birthHeightCm === 'number' ? rawProfile.birthHeightCm : null,
    birthHeadCm:
      typeof rawProfile.birthHeadCm === 'number' ? rawProfile.birthHeadCm : null,
    photoId: rawProfile.photoId,
    timeCapsule: {
      weather: rawProfile.timeCapsule?.weather || '',
      news: rawProfile.timeCapsule?.news || '',
      song: rawProfile.timeCapsule?.song || '',
      breadPrice: rawProfile.timeCapsule?.breadPrice || '',
      anecdote: rawProfile.timeCapsule?.anecdote || '',
    },
    updatedAt: rawProfile.updatedAt || now,
  };

  const normalizedMeasurements: GrowthMeasurement[] = (payload.measurements || []).map(
    (m) => ({
      id: m.id || createId('m'),
      date: m.date,
      weightG: typeof m.weightG === 'number' ? m.weightG : null,
      heightCm: typeof m.heightCm === 'number' ? m.heightCm : null,
      headCm: typeof m.headCm === 'number' ? m.headCm : null,
      note: m.note || '',
    })
  );

  const normalizedMemories: MemoryEntry[] = (payload.memories || []).map((s) => ({
    id: s.id || createId('s'),
    date: s.date,
    category: s.category || 'Éveil',
    title: s.title || 'Souvenir',
    note: s.note || '',
    moodEmoji: s.moodEmoji,
    photoId: s.photoId,
    isMilestone: Boolean(s.isMilestone),
    milestoneKey: s.milestoneKey,
    createdAt: s.createdAt || now,
    updatedAt: s.updatedAt || now,
  }));

  const normalizedMonthlyCards: MonthlyCard[] = (payload.monthlyCards || []).map(
    (c) => ({
      monthIndex: Number(c.monthIndex),
      photoId: c.photoId,
      summary: c.summary || '',
      highlights: c.highlights || '',
      date: c.date,
      updatedAt: c.updatedAt || now,
    })
  );

  const normalizedRelatives: RelativeCard[] = (payload.relatives || []).map(
    (r, idx) => ({
      id: r.id || createId('r'),
      name: r.name || '',
      relation: r.relation || '',
      branch: r.branch,
      photoId: r.photoId,
      note: r.note || '',
      order: typeof r.order === 'number' ? r.order : idx,
    })
  );

  const normalizedGuestbook: GuestbookEntry[] = (payload.guestbook || []).map((g) => ({
    id: g.id || createId('g'),
    author: g.author || 'Anonyme',
    relation: g.relation || '',
    message: g.message || '',
    prediction: g.prediction || '',
    sealed: Boolean(g.sealed),
    createdAt: g.createdAt || now,
  }));

  const normalizedTeeth: ToothRecord[] = (payload.teeth || [])
    .filter((t) => t.toothId && t.eruptedDate)
    .map((t) => ({
      toothId: t.toothId,
      eruptedDate: t.eruptedDate,
      note: t.note || '',
    }));

  const normalizedPractical: PracticalData = payload.practical
    ? {
        id: 'main',
        clothingSize: payload.practical.clothingSize || '',
        diaperSize: payload.practical.diaperSize || '',
        shoeSize: payload.practical.shoeSize || '',
        pediatricianMemo: payload.practical.pediatricianMemo || '',
        appointments: Array.isArray(payload.practical.appointments)
          ? payload.practical.appointments
          : [],
        dailyLogs: Array.isArray(payload.practical.dailyLogs)
          ? payload.practical.dailyLogs
          : [],
        updatedAt: payload.practical.updatedAt || now,
      }
    : createDefaultPractical();

  const restoredPhotos: StoredPhoto[] = [];
  for (const photo of payload.photos || []) {
    if (photo.id && typeof photo.dataUrl === 'string' && photo.dataUrl.startsWith('data:')) {
      restoredPhotos.push({
        id: photo.id,
        blob: dataUrlToBlob(photo.dataUrl),
        mimeType: photo.mimeType || 'image/webp',
        width: photo.width || 0,
        height: photo.height || 0,
        createdAt: photo.createdAt || now,
      });
    }
  }

  const restoredAudio: StoredAudioClip[] = [];
  for (const clip of payload.audioClips || []) {
    if (clip.id && typeof clip.dataUrl === 'string' && clip.dataUrl.startsWith('data:')) {
      restoredAudio.push({
        id: clip.id,
        blob: dataUrlToBlob(clip.dataUrl),
        mimeType: clip.mimeType || 'audio/webm',
        durationSec: Number.isFinite(clip.durationSec) ? clip.durationSec : 0,
        title: clip.title || 'Note vocale',
        date: clip.date || now.slice(0, 10),
        category: (clip.category as AudioCategory) || 'Autre',
        speaker: clip.speaker || '',
        note: clip.note || '',
        createdAt: clip.createdAt || now,
      });
    }
  }

  const normalizedFirstWords: FirstWordEntry[] = (payload.firstWords || []).map(
    (w) => ({
      id: w.id || createId('fw'),
      date: w.date || now.slice(0, 10),
      spoken: w.spoken || '',
      meaning: w.meaning || '',
      note: w.note || '',
      audioClipId: w.audioClipId,
      createdAt: w.createdAt || now,
    })
  );

  const normalizedTastes: TasteDiscoveryEntry[] = (payload.tastes || []).map(
    (t) => ({
      id: t.id || createId('taste'),
      date: t.date || now.slice(0, 10),
      food: t.food || '',
      category: (t.category as TasteCategory) || 'Légume',
      reaction: (t.reaction as TasteReaction) || 'neutral',
      texture: t.texture || '',
      note: t.note || '',
      createdAt: t.createdAt || now,
    })
  );

  const existingSettings = await db.settings.get('main');

  await db.transaction(
    'rw',
    [
      db.profile,
      db.measurements,
      db.memories,
      db.monthlyCards,
      db.relatives,
      db.guestbook,
      db.teeth,
      db.audioClips,
      db.firstWords,
      db.tastes,
      db.practical,
      db.photos,
      db.settings,
    ],
    async () => {
      await Promise.all([
        db.measurements.clear(),
        db.memories.clear(),
        db.monthlyCards.clear(),
        db.relatives.clear(),
        db.guestbook.clear(),
        db.teeth.clear(),
        db.audioClips.clear(),
        db.firstWords.clear(),
        db.tastes.clear(),
        db.photos.clear(),
      ]);

      await db.profile.put(normalizedProfile);
      if (normalizedMeasurements.length) {
        await db.measurements.bulkPut(normalizedMeasurements);
      }
      if (normalizedMemories.length) {
        await db.memories.bulkPut(normalizedMemories);
      }
      if (normalizedMonthlyCards.length) {
        await db.monthlyCards.bulkPut(normalizedMonthlyCards);
      }
      if (normalizedRelatives.length) {
        await db.relatives.bulkPut(normalizedRelatives);
      }
      if (normalizedGuestbook.length) {
        await db.guestbook.bulkPut(normalizedGuestbook);
      }
      if (normalizedTeeth.length) {
        await db.teeth.bulkPut(normalizedTeeth);
      }
      if (restoredAudio.length) {
        await db.audioClips.bulkPut(restoredAudio);
      }
      if (normalizedFirstWords.length) {
        await db.firstWords.bulkPut(normalizedFirstWords);
      }
      if (normalizedTastes.length) {
        await db.tastes.bulkPut(normalizedTastes);
      }
      await db.practical.put(normalizedPractical);
      if (restoredPhotos.length) {
        await db.photos.bulkPut(restoredPhotos);
      }

      const baseSettings = existingSettings || createDefaultSettings();
      await db.settings.put({
        ...baseSettings,
        practicalModeEnabled:
          payload.settings?.practicalModeEnabled ?? baseSettings.practicalModeEnabled,
        darkMode: payload.settings?.darkMode ?? baseSettings.darkMode,
        maxMonthIndex: Math.max(
          12,
          payload.settings?.maxMonthIndex ?? baseSettings.maxMonthIndex
        ),
        soundsEnabled:
          payload.settings?.soundsEnabled ?? baseSettings.soundsEnabled ?? true,
        animationsEnabled:
          payload.settings?.animationsEnabled ?? baseSettings.animationsEnabled ?? true,
        autoPlayMusicOnVisit:
          payload.settings?.autoPlayMusicOnVisit ?? baseSettings.autoPlayMusicOnVisit ?? true,
        isDemoDataActive: payload.settings?.isDemoDataActive ?? false,
        lastBackupAt: now,
      });
    }
  );

  return summary;
}
