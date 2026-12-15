import type { Feature, Point } from 'geojson';
import type { Coordinates } from '@/types/domain';

export type Tree = Feature<Point, { name: string; status: string }> & { id: string | number };

export const treeFilters = ['الكل', 'شجرة قائمة', 'مزروعة ضمن المبادرة', 'موقع مقترح'] as const;

export interface TreeDisplayMeta {
  areaLabel: string;
  plainNote: string;
}

const demoTreeMeta: Record<string, TreeDisplayMeta> = {
  'tree-001': {
    areaLabel: 'محور شارع البحر — وسط طنطا',
    plainNote: 'نقطة تجريبية لتمثيل شجرة ظل قائمة على رصيف محوري مزدحم بالمشاة.',
  },
  'tree-002': {
    areaLabel: 'محيط منطقة الاستاد — طنطا',
    plainNote: 'نقطة تجريبية توضح حالة شجرة قائمة في قطاع سكني رياضي.',
  },
  'tree-003': {
    areaLabel: 'جنوب وسط المدينة — طنطا',
    plainNote: 'نقطة عينة أولية لاختبار عرض الأشجار ورموز QR على الخريطة.',
  },
  'tree-004': {
    areaLabel: 'غرب وسط طنطا',
    plainNote: 'نقطة عينة تجريبية لاختبار التغطية الجغرافية على الخريطة.',
  },
  'tree-005': {
    areaLabel: 'شرق وسط طنطا',
    plainNote: 'نقطة عينة تجريبية لاختبار ربط القصص ومتابعة الرعاية.',
  },
  'tree-006': {
    areaLabel: 'شمال وسط طنطا',
    plainNote: 'نقطة عينة تجريبية قريبة من المحاور الشمالية للمدينة.',
  },
};

export function getTreeDisplayMeta(tree: Tree): TreeDisplayMeta {
  const key = String(tree.id);
  return (
    demoTreeMeta[key] ?? {
      areaLabel: 'مدينة طنطا — عينة تجريبية',
      plainNote: 'نقطة مرصودة ضمن بيانات العينة الأولية للموقع.',
    }
  );
}

export function isValidCoordinates(value: unknown): value is Coordinates {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    value.every((n): n is number => typeof n === 'number' && Number.isFinite(n)) &&
    Math.abs(value[0]) <= 180 &&
    Math.abs(value[1]) <= 90
  );
}

export function parseTrees(data: unknown): Tree[] {
  const collection = data as { type?: string; features?: unknown[] } | null;
  if (collection?.type !== 'FeatureCollection' || !Array.isArray(collection.features)) {
    throw new Error('Invalid GeoJSON collection');
  }
  const ids = new Set<string>();
  return collection.features.map(item => {
    const tree = item as Tree | null;
    const coords = tree?.geometry?.coordinates;
    if (
      tree?.type !== 'Feature' ||
      tree.geometry?.type !== 'Point' ||
      !isValidCoordinates(coords) ||
      !['string', 'number'].includes(typeof tree.id) ||
      String(tree.id).trim() === '' ||
      (typeof tree.id === 'number' && !Number.isFinite(tree.id)) ||
      ids.has(String(tree.id)) ||
      typeof tree.properties?.name !== 'string' ||
      !tree.properties.name.trim() ||
      typeof tree.properties?.status !== 'string' ||
      !tree.properties.status.trim()
    ) {
      throw new Error('Invalid tree record or duplicate ID');
    }
    ids.add(String(tree.id));
    return {
      ...tree,
      properties: {
        ...tree.properties,
        status:
          tree.properties.status === 'شجرة مزروعة ضمن المبادرة'
            ? 'مزروعة ضمن المبادرة'
            : tree.properties.status,
      },
    };
  });
}
