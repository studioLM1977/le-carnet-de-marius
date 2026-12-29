import type { RelativeBranch, RelativeCard } from '../types/models';

export const BRANCH_LABELS: Record<RelativeBranch, string> = {
  parents: 'Parents',
  grandparents: 'Grands-parents',
  greatGrandparents: 'Arrière-grands-parents',
  extended: 'Parrain, Marraine & Proches',
};

export function inferRelativeBranch(rel: Pick<RelativeCard, 'branch' | 'relation'>): RelativeBranch {
  if (rel.branch) return rel.branch;
  const normalized = (rel.relation || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (normalized.includes('arriere-grand') || normalized.includes('arriere grand')) {
    return 'greatGrandparents';
  }
  if (
    normalized.includes('grand-mere') ||
    normalized.includes('grand-pere') ||
    normalized.includes('grand mere') ||
    normalized.includes('grand pere') ||
    normalized.includes('mamie') ||
    normalized.includes('papi') ||
    normalized.includes('papy') ||
    normalized.includes('mamy')
  ) {
    return 'grandparents';
  }
  if (
    normalized === 'maman' ||
    normalized === 'papa' ||
    normalized.includes('mere') ||
    normalized.includes('pere') ||
    normalized.includes('parent')
  ) {
    return 'parents';
  }
  return 'extended';
}
