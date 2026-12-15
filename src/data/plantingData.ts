import type { SolarAccessEstimate } from '@/lib/solarAccess';
import type { Species } from './speciesData';

export const fields = [
  { key: 'street', label: 'عرض الشارع من واجهة لواجهة', unit: 'م', min: 0.1 },
  { key: 'sidewalk', label: 'عرض الرصيف عند النقطة', unit: 'م', min: 0 },
  { key: 'nearBuilding', label: 'عدد أدوار المبنى ناحية الزراعة', unit: 'دور', min: 0, floors: true },
  { key: 'oppositeBuilding', label: 'عدد أدوار المبنى المقابل', unit: 'دور', min: 0, floors: true },
  { key: 'direction', label: 'زاوية محور الشارع من الشمال', unit: '°', min: 0, max: 179.9 },
] as const;

export const conditions = [
  { key: 'soil', label: 'نوع التربة', options: ['رملية', 'طينية', 'طميية', 'ردم أو تربة مختلطة'] },
  { key: 'drainage', label: 'صرف التربة', options: ['جيد', 'بطيء', 'المياه بتتجمع'] },
  { key: 'irrigation', label: 'توفر الري', options: ['متاح بانتظام', 'محدود', 'غير متاح'] },
  { key: 'clearance', label: 'عوائق عند النقطة', options: ['فيه عوائق معروفة', 'مفيش عوائق ظاهرة'] },
] as const;

export type SurveyKey = (typeof fields)[number]['key'] | (typeof conditions)[number]['key'];
export type SurveyValues = Record<SurveyKey, string>;

export const metersPerFloor = 3;

export const emptySurvey: SurveyValues = {
  street: '',
  sidewalk: '',
  nearBuilding: '',
  oppositeBuilding: '',
  direction: '',
  soil: '',
  drainage: '',
  irrigation: '',
  clearance: '',
};

export interface StreetPreset {
  id: string;
  label: string;
  subtitle: string;
  values: Partial<SurveyValues>;
}

export const streetPresets: readonly StreetPreset[] = [
  {
    id: 'narrow-side',
    label: 'شارع جانبي ضيق',
    subtitle: 'عرض ٨ م · رصيف ١٫٥ م · ٥ أدوار',
    values: {
      street: '8',
      sidewalk: '1.5',
      nearBuilding: '5',
      oppositeBuilding: '5',
      direction: '0',
    },
  },
  {
    id: 'medium-residential',
    label: 'شارع سكني متوسط',
    subtitle: 'عرض ١٤ م · رصيف ٢٫٥ م · ٥ أدوار',
    values: {
      street: '14',
      sidewalk: '2.5',
      nearBuilding: '5',
      oppositeBuilding: '4',
      direction: '90',
    },
  },
  {
    id: 'wide-arterial',
    label: 'محور رئيسي واسع',
    subtitle: 'عرض ٢٤ م · رصيف ٤ م · ٦ أدوار',
    values: {
      street: '24',
      sidewalk: '4',
      nearBuilding: '6',
      oppositeBuilding: '6',
      direction: '45',
    },
  },
];

export const compassPresets = [
  { label: 'شمال – جنوب', angle: '0' },
  { label: 'شمال شرق – جنوب غرب', angle: '45' },
  { label: 'شرق – غرب', angle: '90' },
  { label: 'شمال غرب – جنوب شرق', angle: '135' },
] as const;

export function measurement(value: string): number | null {
  if (!value.trim()) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function sidewalkMessage(values: SurveyValues): string {
  const street = measurement(values.street);
  const sidewalk = measurement(values.sidewalk);
  return street !== null && sidewalk !== null && sidewalk >= street
    ? 'عرض الرصيف لازم يكون أقل من عرض الشارع من واجهة لواجهة.'
    : '';
}

export interface SiteSpeciesMatch {
  species: Species;
  fit: 'recommended' | 'conditional';
  reason: string;
}

export function evaluateSpeciesForSite(
  speciesList: readonly Species[],
  sun: SolarAccessEstimate,
  sidewalkWidth: number,
  values: SurveyValues
): SiteSpeciesMatch[] {
  const matches: SiteSpeciesMatch[] = [];
  const poorDrainage = values.drainage === 'بطيء' || values.drainage === 'المياه بتتجمع';

  for (const tree of speciesList) {
    if (sun.summer[0] < tree.minSunHours) continue;

    // Conservative pedestrian clearance estimate (~1.2m clear walkway + planting strip)
    const estimatedClearStrip = Math.max(0, sidewalkWidth - 1.2);
    const fitsStrip =
      tree.minSidewalkClass === 'narrow'
        ? sidewalkWidth >= 1.5
        : tree.minSidewalkClass === 'medium'
          ? sidewalkWidth >= 2.2
          : sidewalkWidth >= 3.8;

    const drainageRisk = poorDrainage && (tree.id === 'jacaranda' || tree.id === 'bauhinia');

    if (fitsStrip && !drainageRisk) {
      matches.push({
        species: tree,
        fit: 'recommended',
        reason: `متوافقة مبدئيًا مع ساعات الشمس (${sun.summer[0].toFixed(1)} س صيفًا على الأقل) وعرض الرصيف المتاح (${sidewalkWidth} م، يترك مسار مشاة مناسب عند شريط ${tree.minStripMetersLabel}).`,
      });
    } else {
      const reasons: string[] = [];
      if (!fitsStrip) {
        reasons.push(
          `تحتاج شريط زراعة/ارتداد (${tree.minStripMetersLabel}) أكبر مما يتبقى عادة بعد ترك ممر مشاة مريح (المتبقي التقديري ~${estimatedClearStrip.toFixed(1)} م)`
        );
      }
      if (drainageRisk) {
        reasons.push('حساسة لبطء الصرف أو تجمع المياه وتحتاج تحسين صرف التربة أولًا');
      }
      matches.push({
        species: tree,
        fit: 'conditional',
        reason: `تتوافق مع الشمس، لكن قبل الاعتماد: ${reasons.join('، و')}.`,
      });
    }
  }

  return matches.sort((a, b) => {
    if (a.fit !== b.fit) return a.fit === 'recommended' ? -1 : 1;
    if (a.species.tier !== b.species.tier) return a.species.tier === 'audited' ? -1 : 1;
    return 0;
  });
}
