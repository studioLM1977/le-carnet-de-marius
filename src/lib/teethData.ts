import type { ToothRecord } from '../types/models';

export interface BabyToothSpec {
  toothId: string;
  arch: 'upper' | 'lower';
  positionIndex: number; // 0..9 left to right (viewer perspective)
  shortName: string;
  frenchName: string;
  typicalAge: string;
  widthType: 'incisor-c' | 'incisor-l' | 'canine' | 'molar-1' | 'molar-2';
}

export const BABY_TEETH: BabyToothSpec[] = [
  // Upper arch (10 teeth, viewer left = baby right)
  { toothId: 'u-m2-r', arch: 'upper', positionIndex: 0, shortName: 'M2', frenchName: '2e molaire supérieure droite', typicalAge: '25–33 mois', widthType: 'molar-2' },
  { toothId: 'u-m1-r', arch: 'upper', positionIndex: 1, shortName: 'M1', frenchName: '1ère molaire supérieure droite', typicalAge: '13–19 mois', widthType: 'molar-1' },
  { toothId: 'u-c-r', arch: 'upper', positionIndex: 2, shortName: 'C', frenchName: 'Canine supérieure droite', typicalAge: '16–22 mois', widthType: 'canine' },
  { toothId: 'u-il-r', arch: 'upper', positionIndex: 3, shortName: 'IL', frenchName: 'Incisive latérale supérieure droite', typicalAge: '9–13 mois', widthType: 'incisor-l' },
  { toothId: 'u-ic-r', arch: 'upper', positionIndex: 4, shortName: 'IC', frenchName: 'Incisive centrale supérieure droite', typicalAge: '8–12 mois', widthType: 'incisor-c' },
  { toothId: 'u-ic-l', arch: 'upper', positionIndex: 5, shortName: 'IC', frenchName: 'Incisive centrale supérieure gauche', typicalAge: '8–12 mois', widthType: 'incisor-c' },
  { toothId: 'u-il-l', arch: 'upper', positionIndex: 6, shortName: 'IL', frenchName: 'Incisive latérale supérieure gauche', typicalAge: '9–13 mois', widthType: 'incisor-l' },
  { toothId: 'u-c-l', arch: 'upper', positionIndex: 7, shortName: 'C', frenchName: 'Canine supérieure gauche', typicalAge: '16–22 mois', widthType: 'canine' },
  { toothId: 'u-m1-l', arch: 'upper', positionIndex: 8, shortName: 'M1', frenchName: '1ère molaire supérieure gauche', typicalAge: '13–19 mois', widthType: 'molar-1' },
  { toothId: 'u-m2-l', arch: 'upper', positionIndex: 9, shortName: 'M2', frenchName: '2e molaire supérieure gauche', typicalAge: '25–33 mois', widthType: 'molar-2' },

  // Lower arch (10 teeth, viewer left = baby right)
  { toothId: 'l-m2-r', arch: 'lower', positionIndex: 0, shortName: 'M2', frenchName: '2e molaire inférieure droite', typicalAge: '23–31 mois', widthType: 'molar-2' },
  { toothId: 'l-m1-r', arch: 'lower', positionIndex: 1, shortName: 'M1', frenchName: '1ère molaire inférieure droite', typicalAge: '14–18 mois', widthType: 'molar-1' },
  { toothId: 'l-c-r', arch: 'lower', positionIndex: 2, shortName: 'C', frenchName: 'Canine inférieure droite', typicalAge: '17–23 mois', widthType: 'canine' },
  { toothId: 'l-il-r', arch: 'lower', positionIndex: 3, shortName: 'IL', frenchName: 'Incisive latérale inférieure droite', typicalAge: '10–16 mois', widthType: 'incisor-l' },
  { toothId: 'l-ic-r', arch: 'lower', positionIndex: 4, shortName: 'IC', frenchName: 'Incisive centrale inférieure droite', typicalAge: '6–10 mois', widthType: 'incisor-c' },
  { toothId: 'l-ic-l', arch: 'lower', positionIndex: 5, shortName: 'IC', frenchName: 'Incisive centrale inférieure gauche', typicalAge: '6–10 mois', widthType: 'incisor-c' },
  { toothId: 'l-il-l', arch: 'lower', positionIndex: 6, shortName: 'IL', frenchName: 'Incisive latérale inférieure gauche', typicalAge: '10–16 mois', widthType: 'incisor-l' },
  { toothId: 'l-c-l', arch: 'lower', positionIndex: 7, shortName: 'C', frenchName: 'Canine inférieure gauche', typicalAge: '17–23 mois', widthType: 'canine' },
  { toothId: 'l-m1-l', arch: 'lower', positionIndex: 8, shortName: 'M1', frenchName: '1ère molaire inférieure gauche', typicalAge: '14–18 mois', widthType: 'molar-1' },
  { toothId: 'l-m2-l', arch: 'lower', positionIndex: 9, shortName: 'M2', frenchName: '2e molaire inférieure gauche', typicalAge: '23–31 mois', widthType: 'molar-2' },
];

export interface OrderedTooth {
  record: ToothRecord;
  spec: BabyToothSpec;
  orderNumber: number;
}

export function computeTeethOrder(records: ToothRecord[]): OrderedTooth[] {
  const specMap = new Map(BABY_TEETH.map((t) => [t.toothId, t]));
  return [...records]
    .filter((r) => specMap.has(r.toothId) && Boolean(r.eruptedDate))
    .sort((a, b) => {
      const dateCmp = a.eruptedDate.localeCompare(b.eruptedDate);
      return dateCmp !== 0 ? dateCmp : a.toothId.localeCompare(b.toothId);
    })
    .map((record, idx) => ({
      record,
      spec: specMap.get(record.toothId)!,
      orderNumber: idx + 1,
    }));
}
