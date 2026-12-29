import {
  createDefaultPractical,
  createDefaultSettings,
  db,
} from '../db/database';
import { createDemoLullabyWavBlob } from './audioUtils';
import m0Url from '../assets/demo/marius-m0.webp?url';
import m1Url from '../assets/demo/marius-m1.webp?url';
import walkUrl from '../assets/demo/promenade-marseille.webp?url';
import type {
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
} from '../types/models';

async function loadDemoPhoto(
  id: string,
  url: string,
  createdAt: string
): Promise<StoredPhoto | null> {
  if (typeof fetch !== 'function' || typeof url !== 'string' || url.startsWith('/assets/missing')) {
    return null;
  }
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return {
      id,
      blob,
      mimeType: blob.type || 'image/webp',
      width: 960,
      height: url.includes('promenade') ? 720 : 960,
      createdAt,
    };
  } catch {
    return null;
  }
}

export async function seedDemoData(): Promise<void> {
  const now = new Date().toISOString();

  const [photoM0, photoM1, photoWalk] = await Promise.all([
    loadDemoPhoto('demo_m0', m0Url, '2026-11-29T09:15:00'),
    loadDemoPhoto('demo_m1', m1Url, '2026-12-28T10:30:00'),
    loadDemoPhoto('demo_walk', walkUrl, '2026-12-14T11:00:00'),
  ]);

  const photos: StoredPhoto[] = [photoM0, photoM1, photoWalk].filter(
    (p): p is StoredPhoto => p !== null
  );

  const lullaby = createDemoLullabyWavBlob();
  const demoAudioClips: StoredAudioClip[] = [
    {
      id: 'demo_audio_1',
      blob: lullaby.blob,
      mimeType: 'audio/wav',
      durationSec: lullaby.durationSec,
      title: 'Boîte à musique du soir',
      date: '2026-12-27',
      category: 'Berceuse',
      speaker: 'Maman & Papa',
      note: 'Les petites notes douces qui l’apaisent juste avant de s’endormir.',
      createdAt: '2026-12-27T20:30:00',
    },
  ];

  const profile: BabyProfile = {
    id: 'main',
    firstName: 'Marius',
    birthDate: '2026-11-29T08:42:00',
    birthPlace: 'Marseille — Maternité Saint-Joseph',
    birthWeightG: 3420,
    birthHeightCm: 50.5,
    birthHeadCm: 34.5,
    photoId: photoM0 ? 'demo_m0' : undefined,
    timeCapsule: {
      weather: 'Ciel bleu clair, mistral léger, 12 °C au lever du soleil',
      news: 'Premières illuminations d’hiver sur le Vieux-Port et marchés de Noël ouverts',
      song: '« La Bohème » — doucement passée en boucle dans la chambre',
      breadPrice: '1,25 € la baguette tradition à la boulangerie du coin',
      anecdote:
        'Il a serré le doigt de son papa dès la première minute et poussé un petit soupir très tranquille.',
    },
    updatedAt: now,
  };

  const measurements: GrowthMeasurement[] = [
    {
      id: 'demo_m_0',
      date: '2026-11-29',
      weightG: 3420,
      heightCm: 50.5,
      headCm: 34.5,
      note: 'Mensurations de naissance',
    },
    {
      id: 'demo_m_1',
      date: '2026-12-13',
      weightG: 3860,
      heightCm: 52,
      headCm: 35.8,
      note: 'Visite des 2 semaines — en pleine forme',
    },
    {
      id: 'demo_m_2',
      date: '2026-12-29',
      weightG: 4350,
      heightCm: 54,
      headCm: 37,
      note: 'Visite du 1er mois',
    },
  ];

  const memories: MemoryEntry[] = [
    {
      id: 'demo_s_1',
      date: '2026-11-29',
      category: 'Éveil',
      title: 'Bienvenue parmi nous, Marius',
      note: 'Un dimanche matin paisible à 08 h 42. Ses yeux grands ouverts ont tout de suite cherché la lumière douce de la fenêtre.',
      moodEmoji: '🥹',
      photoId: photoM0 ? 'demo_m0' : undefined,
      isMilestone: false,
      createdAt: '2026-11-29T12:00:00',
      updatedAt: '2026-11-29T12:00:00',
    },
    {
      id: 'demo_s_2',
      date: '2026-12-06',
      category: 'Éveil',
      title: '1er bain apprécié',
      note: 'Après un peu d’hésitation, il s’est complètement détendu dans l’eau chaude, les petits poings ouverts comme une étoile de mer.',
      moodEmoji: '🥰',
      isMilestone: true,
      milestoneKey: 'first_bath',
      createdAt: '2026-12-06T19:30:00',
      updatedAt: '2026-12-06T19:30:00',
    },
    {
      id: 'demo_s_3',
      date: '2026-12-10',
      category: 'Dodo',
      title: 'Une sieste en écharpe de 3 heures',
      note: 'Collé contre le cœur de maman, bercé par le murmure du salon, sans même un sursaut.',
      moodEmoji: '😴',
      isMilestone: false,
      createdAt: '2026-12-10T16:15:00',
      updatedAt: '2026-12-10T16:15:00',
    },
    {
      id: 'demo_s_4',
      date: '2026-12-14',
      category: 'Éveil',
      title: '1ère promenade',
      note: 'Grand soleil d’hiver au parc. Il a cligné des yeux sous les pins et s’est endormi au bout de cinq minutes.',
      moodEmoji: '🌿',
      photoId: photoWalk ? 'demo_walk' : undefined,
      isMilestone: true,
      milestoneKey: 'first_walk',
      createdAt: '2026-12-14T14:00:00',
      updatedAt: '2026-12-14T14:00:00',
    },
    {
      id: 'demo_s_5',
      date: '2026-12-18',
      category: 'Éveil',
      title: '1er vrai sourire',
      note: 'Juste après la tétée du matin, en entendant la voix de papa. Un sourire immense, yeux plissés, qui a illuminé toute la cuisine.',
      moodEmoji: '😊',
      photoId: photoM1 ? 'demo_m1' : undefined,
      isMilestone: true,
      milestoneKey: 'first_smile',
      createdAt: '2026-12-18T09:10:00',
      updatedAt: '2026-12-18T09:10:00',
    },
    {
      id: 'demo_s_6',
      date: '2026-12-25',
      category: 'Moments drôles',
      title: 'Premier hoquet de Noël',
      note: 'En plein silence au moment de l’ouverture des cadeaux, trois petits « hic » sonores qui ont fait rire toute la table.',
      moodEmoji: '😄',
      isMilestone: false,
      createdAt: '2026-12-25T15:00:00',
      updatedAt: '2026-12-25T15:00:00',
    },
  ];

  const monthlyCards: MonthlyCard[] = [
    {
      monthIndex: 0,
      photoId: photoM0 ? 'demo_m0' : undefined,
      summary:
        'Nos tout premiers jours ensemble. Le calme, la découverte de sa voix, de son odeur et de son petit rythme tout doux.',
      highlights: 'Naissance à Marseille • 3 420 g • 50,5 cm',
      date: '2026-11-29',
      updatedAt: now,
    },
    {
      monthIndex: 1,
      photoId: photoM1 ? 'demo_m1' : undefined,
      summary:
        'Déjà un mois ! Son regard devient plus vif, il adore observer les contrastes, écouter les chansons douces et offrir ses premiers vrais sourires.',
      highlights: '4 350 g • 54 cm • 1er sourire & 1ère promenade',
      date: '2026-12-29',
      updatedAt: now,
    },
  ];

  const relatives: RelativeCard[] = [
    {
      id: 'demo_r_1',
      name: 'Camille',
      relation: 'Maman',
      branch: 'parents',
      note: 'Toujours émerveillée par tes petites mimiques endormies.',
      order: 0,
    },
    {
      id: 'demo_r_2',
      name: 'Thomas',
      relation: 'Papa',
      branch: 'parents',
      note: 'Expert officiel en berceuses fausses et câlins tout chauds.',
      order: 1,
    },
    {
      id: 'demo_r_3',
      name: 'Hélène',
      relation: 'Grand-mère',
      branch: 'grandparents',
      note: 'Tricoteuse de tes premiers chaussons couleur sauge.',
      order: 2,
    },
    {
      id: 'demo_r_4',
      name: 'Jacques',
      relation: 'Grand-père',
      branch: 'grandparents',
      note: 'Déjà prêt à t’emmener pêcher sur la côte quand tu seras grand.',
      order: 3,
    },
    {
      id: 'demo_r_5',
      name: 'Claire & Léo',
      relation: 'Marraine & Parrain',
      branch: 'extended',
      note: 'Promis, on sera toujours là pour tes grandes aventures.',
      order: 4,
    },
  ];

  const guestbook: GuestbookEntry[] = [
    {
      id: 'demo_g_1',
      author: 'Hélène',
      relation: 'Grand-mère',
      message:
        'Bienvenue mon petit Marius. Je te souhaite une vie pleine de douceur, de rires partagés et de curiosité sans limite.',
      prediction: 'Architecte ou grand voyageur, avec un sourire désarmant.',
      sealed: false,
      createdAt: '2026-12-01T14:20:00',
    },
    {
      id: 'demo_g_2',
      author: 'Jacques',
      relation: 'Grand-père',
      message:
        'Garde toujours les yeux grands ouverts sur la mer et sur les gens que tu aimes. Fier d’être ton papi.',
      prediction: 'Capitaine d’un voilier ou chef cuisinier étoilé.',
      sealed: false,
      createdAt: '2026-12-03T17:45:00',
    },
    {
      id: 'demo_g_3',
      author: 'Camille & Thomas',
      relation: 'Tes parents',
      message:
        'Mon grand Marius de 18 ans, si tu lis ces lignes, souviens-toi à quel point ton arrivée a illuminé notre hiver 2026. On t’aime plus fort que tout.',
      prediction: 'Tu auras toujours ce petit air malicieux quand tu veux quelque chose.',
      sealed: true,
      createdAt: '2026-12-29T08:42:00',
    },
    {
      id: 'demo_g_4',
      author: 'Claire & Léo',
      relation: 'Marraine & Parrain',
      message:
        'Lettre à ouvrir le jour de tes 18 ans : on t’a gardé une promesse et un souvenir secret depuis ton premier Noël !',
      prediction: 'Musicien le week-end et champion de blagues.',
      sealed: true,
      createdAt: '2026-12-25T20:10:00',
    },
  ];

  const practical: PracticalData = {
    id: 'main',
    clothingSize: '1 mois (54 cm)',
    diaperSize: 'Taille 1 (2–5 kg)',
    shoeSize: 'Chaussons 0–3 mois',
    pediatricianMemo:
      'Cabinet Dr. Martin — 04 91 00 00 00. Penser au carnet de santé et à la vitamine D quotidienne.',
    appointments: [
      {
        id: 'demo_rdv_1',
        date: '2027-01-29',
        title: 'Visite pédiatre des 2 mois',
        location: 'Cabinet Dr. Martin',
        done: false,
      },
      {
        id: 'demo_rdv_2',
        date: '2026-12-29',
        title: 'Visite du 1er mois',
        location: 'Cabinet Dr. Martin',
        done: true,
      },
    ],
    dailyLogs: [
      {
        id: 'demo_log_1',
        timestamp: '2026-12-29T07:30:00',
        kind: 'biberon',
        detail: '120 ml — très bon appétit',
      },
      {
        id: 'demo_log_2',
        timestamp: '2026-12-29T09:15:00',
        kind: 'sieste',
        detail: '1 h 20 au calme',
      },
      {
        id: 'demo_log_3',
        timestamp: '2026-12-29T10:45:00',
        kind: 'couche',
        detail: 'Change complet',
      },
    ],
    updatedAt: now,
  };

  const demoFirstWords: FirstWordEntry[] = [
    {
      id: 'demo_fw_1',
      date: '2026-12-26',
      spoken: 'Areuh',
      meaning: 'Sa toute première petite conversation du matin',
      note: 'En regardant le mobile tourner au-dessus de son lit',
      createdAt: '2026-12-26T08:30:00',
    },
  ];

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

      await db.profile.put(profile);
      await db.measurements.bulkPut(measurements);
      await db.memories.bulkPut(memories);
      await db.monthlyCards.bulkPut(monthlyCards);
      await db.relatives.bulkPut(relatives);
      await db.guestbook.bulkPut(guestbook);
      await db.audioClips.bulkPut(demoAudioClips);
      await db.firstWords.bulkPut(demoFirstWords);
      await db.practical.put(practical);
      if (photos.length > 0) {
        await db.photos.bulkPut(photos);
      }
      await db.settings.put({
        ...(existingSettings || createDefaultSettings()),
        isDemoDataActive: true,
      });
    }
  );
}

export async function clearDemoData(): Promise<void> {
  const existingProfile = await db.profile.get('main');
  const existingSettings = await db.settings.get('main');

  const cleanProfile: BabyProfile = {
    id: 'main',
    firstName: existingProfile?.firstName || 'Marius',
    birthDate: '',
    birthPlace: '',
    birthWeightG: null,
    birthHeightCm: null,
    birthHeadCm: null,
    photoId: undefined,
    timeCapsule: {
      weather: '',
      news: '',
      song: '',
      breadPrice: '',
      anecdote: '',
    },
    updatedAt: new Date().toISOString(),
  };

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
      await db.profile.put(cleanProfile);
      await db.practical.put({
        ...createDefaultPractical(),
        clothingSize: '',
        diaperSize: '',
        shoeSize: '',
      });
      await db.settings.put({
        ...(existingSettings || createDefaultSettings()),
        isDemoDataActive: false,
      });
    }
  );
}
