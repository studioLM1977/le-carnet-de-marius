import type { MemoryCategory } from '../types/models';

export interface MilestoneSuggestion {
  key: string;
  title: string;
  category: MemoryCategory;
  emoji: string;
  hint: string;
}

export const MILESTONE_SUGGESTIONS: MilestoneSuggestion[] = [
  {
    key: 'first_smile',
    title: '1er vrai sourire',
    category: 'Éveil',
    emoji: '😊',
    hint: 'Un vrai sourire adressé en vous regardant dans les yeux',
  },
  {
    key: 'first_bath',
    title: '1er bain apprécié',
    category: 'Éveil',
    emoji: '🛁',
    hint: 'Tout détendu dans l’eau tiède',
  },
  {
    key: 'first_walk',
    title: '1ère promenade',
    category: 'Éveil',
    emoji: '🌿',
    hint: 'Première bouffée d’air frais en poussette ou écharpe',
  },
  {
    key: 'grandparents_meet',
    title: '1ère rencontre grands-parents',
    category: 'Moments drôles',
    emoji: '🤗',
    hint: 'Des sourires émus et beaucoup de câlins',
  },
  {
    key: 'first_coo',
    title: '1er gazouillis',
    category: 'Éveil',
    emoji: '💬',
    hint: 'Ses tout premiers petits sons mélodieux',
  },
  {
    key: 'holds_head',
    title: 'Tient sa tête',
    category: 'Motricité',
    emoji: '💪',
    hint: 'Sur le ventre ou dans les bras sans soutien',
  },
  {
    key: 'first_laugh',
    title: '1er éclat de rire',
    category: 'Moments drôles',
    emoji: '😄',
    hint: 'Le son le plus doux de la maison',
  },
  {
    key: 'first_full_night',
    title: '1ère nuit complète',
    category: 'Dodo',
    emoji: '🌙',
    hint: 'Une nuit entière de repos bien méritée',
  },
  {
    key: 'grabs_toy',
    title: 'Attrape son premier jouet',
    category: 'Motricité',
    emoji: '🧸',
    hint: 'Petites mains curieuses qui saisissent un hochet',
  },
  {
    key: 'rolls_over',
    title: 'Se retourne seul',
    category: 'Motricité',
    emoji: '🔄',
    hint: 'Du dos sur le ventre (ou inversement)',
  },
  {
    key: 'first_puree',
    title: '1ère purée',
    category: 'Alimentation',
    emoji: '🥕',
    hint: 'Première découverte des saveurs à la cuillère',
  },
  {
    key: 'first_tooth',
    title: '1ère dent',
    category: 'Santé/Visites',
    emoji: '✨',
    hint: 'La toute première petite perle blanche',
  },
  {
    key: 'sits_up',
    title: 'Tient assis',
    category: 'Motricité',
    emoji: '🪑',
    hint: 'Fier comme un grand pour observer le monde',
  },
  {
    key: 'first_crawl',
    title: '1er quatre-pattes',
    category: 'Motricité',
    emoji: '🐾',
    hint: 'En avant toute pour explorer la maison',
  },
  {
    key: 'first_word',
    title: '1er mot',
    category: 'Éveil',
    emoji: '🗣️',
    hint: 'Un mot dit exprès et compris par tous',
  },
  {
    key: 'first_step',
    title: '1er pas',
    category: 'Motricité',
    emoji: '👣',
    hint: 'Première grande aventure sur ses deux pieds',
  },
  {
    key: 'first_trip',
    title: '1er voyage',
    category: 'Moments drôles',
    emoji: '🧳',
    hint: 'Premières valises et nouveaux horizons',
  },
  {
    key: 'first_birthday',
    title: '1er anniversaire',
    category: 'Moments drôles',
    emoji: '🎂',
    hint: 'Sa toute première bougie soufflée en famille',
  },
];

export const RELATION_SUGGESTIONS = [
  'Maman',
  'Papa',
  'Grand-mère',
  'Grand-père',
  'Arrière-grand-mère',
  'Arrière-grand-père',
  'Parrain',
  'Marraine',
  'Tante',
  'Oncle',
  'Frère / Sœur',
  'Cousin / Cousine',
  'Ami(e) de la famille',
];

export const CATEGORY_META: Record<
  MemoryCategory,
  { emoji: string; bgVar: string; colorVar: string }
> = {
  Éveil: {
    emoji: '✨',
    bgVar: 'var(--accent-sage-soft)',
    colorVar: 'var(--accent-sage)',
  },
  Motricité: {
    emoji: '🌱',
    bgVar: 'var(--accent-slate-soft)',
    colorVar: 'var(--accent-slate)',
  },
  Dodo: {
    emoji: '🌙',
    bgVar: 'var(--accent-slate-soft)',
    colorVar: 'var(--accent-slate)',
  },
  Alimentation: {
    emoji: '🍼',
    bgVar: 'var(--accent-peach-soft)',
    colorVar: 'var(--accent-peach-ink)',
  },
  'Moments drôles': {
    emoji: '😄',
    bgVar: 'var(--accent-gold-soft)',
    colorVar: 'var(--accent-gold-ink)',
  },
  'Santé/Visites': {
    emoji: '🩺',
    bgVar: 'var(--accent-rose-soft)',
    colorVar: 'var(--accent-rose)',
  },
};

export const MOOD_EMOJIS = ['😊', '🥰', '😴', '😄', '😮', '🥹', '🍼', '🌟', '🎉', '🤍'];
