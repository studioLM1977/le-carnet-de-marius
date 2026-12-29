import { describe, expect, it } from 'vitest';
import { BABY_TEETH, computeTeethOrder } from '../teethData';

describe('baby teeth dataset & ordering', () => {
  it('defines 20 unique baby teeth split evenly across upper and lower arches', () => {
    expect(BABY_TEETH).toHaveLength(20);
    const ids = new Set(BABY_TEETH.map((t) => t.toothId));
    expect(ids.size).toBe(20);
    expect(BABY_TEETH.filter((t) => t.arch === 'upper')).toHaveLength(10);
    expect(BABY_TEETH.filter((t) => t.arch === 'lower')).toHaveLength(10);
  });

  it('orders erupted teeth chronologically with 1-based numbering', () => {
    const ordered = computeTeethOrder([
      { toothId: 'u-ic-r', eruptedDate: '2027-07-15', note: 'Sourire lapin' },
      { toothId: 'l-ic-r', eruptedDate: '2027-06-02', note: 'Première dent' },
      { toothId: 'l-ic-l', eruptedDate: '2027-06-14' },
    ]);

    expect(ordered).toHaveLength(3);
    expect(ordered[0].spec.toothId).toBe('l-ic-r');
    expect(ordered[0].orderNumber).toBe(1);
    expect(ordered[1].spec.toothId).toBe('l-ic-l');
    expect(ordered[1].orderNumber).toBe(2);
    expect(ordered[2].spec.toothId).toBe('u-ic-r');
    expect(ordered[2].orderNumber).toBe(3);
  });
});
