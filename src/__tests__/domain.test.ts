import { describe, expect, it } from 'vitest';
import { matchRooftopPlants, validateRooftopInputs } from '@/data/rooftopData';
import { matchesSpeciesSearch, species } from '@/data/speciesData';
import { parseTrees } from '@/data/treeData';
import { normalizeArabicText } from '@/lib/formatters';
import { buildCanonicalTreeUrl, parseHashRoute } from '@/lib/router';
import { computeCanyonMetrics, estimateSolarAccess } from '@/lib/solarAccess';
import {
  careConditions,
  provisionalPhotoDatesTarget,
  summarizeCareByTree,
  type CareFollowUpLog,
} from '@/lib/storage/careLogsStore';
import {
  computeInitiativeProgress,
  createDefaultInitiativeState,
  parseStreetInitiative,
} from '@/lib/storage/initiativeStore';
import { parseDraft } from '@/lib/storage/plantingDraftStore';
import { parseShadeNeeds } from '@/lib/storage/shadeNeedsStore';

describe('Router & Canonical URLs', () => {
  it('parses all valid routes including urban-guide and deep links', () => {
    expect(parseHashRoute('')).toEqual({ page: 'home' });
    expect(parseHashRoute('#home')).toEqual({ page: 'home' });
    expect(parseHashRoute('#urban-guide')).toEqual({ page: 'urban' });
    expect(parseHashRoute('#rooftop-guide')).toEqual({ page: 'rooftop' });
    expect(parseHashRoute('#species-delonix')).toEqual({ page: 'guide', speciesAnchor: 'species-delonix' });
    expect(parseHashRoute('#tree-map/tree-001')).toEqual({
      page: 'map',
      treeId: 'tree-001',
      invalidDeepLink: false,
    });
    expect(parseHashRoute('#tree-map/')).toEqual({
      page: 'map',
      treeId: null,
      invalidDeepLink: true,
    });
    expect(parseHashRoute('#planting/care')).toEqual({
      page: 'planting',
      section: 'care',
      storyTreeId: null,
      invalidStoryDeepLink: false,
    });
    expect(parseHashRoute('#planting/story/tree-002')).toEqual({
      page: 'planting',
      section: 'story',
      storyTreeId: 'tree-002',
      invalidStoryDeepLink: false,
    });
  });

  it('flags localhost vs configured public base URL for QR links', () => {
    const localRes = buildCanonicalTreeUrl('tree-001', undefined, 'http://localhost:5173/#home');
    expect(localRes.isLocalOnly).toBe(true);
    expect(localRes.url).toBe('http://localhost:5173/#tree-map/tree-001');

    const publicRes = buildCanonicalTreeUrl('tree-001', 'https://tanta.example.org/guide', 'http://localhost:5173/');
    expect(publicRes.isLocalOnly).toBe(false);
    expect(publicRes.usedConfiguredBase).toBe(true);
    expect(publicRes.url).toBe('https://tanta.example.org/guide#tree-map/tree-001');
  });
});

describe('Solar Access & Urban Canyon Metrics', () => {
  it('estimates higher summer solar hours than winter in Tanta', () => {
    const res = estimateSolarAccess(30.7885, 31.0019, 14, 1.25, 15, 12, 90);
    expect(res.summer[0]).toBeGreaterThan(0);
    expect(res.summer[1]).toBeLessThanOrEqual(14.5);
    expect(res.summer[1]).toBeGreaterThan(res.winter[1]);
  });

  it('classifies open vs deep street canyons', () => {
    expect(computeCanyonMetrics(24, 3, 3, 3).classification).toBe('open');
    expect(computeCanyonMetrics(10, 5, 5, 3).classification).toBe('deep');
  });
});

describe('Arabic Normalization & Species Search', () => {
  it('normalizes hamza, taa marbuta, and diacritics', () => {
    expect(normalizeArabicText('أَشْجَار البُونْسيانا')).toBe('اشجار البونسيانا');
    expect(normalizeArabicText('شجرة جميلة')).toBe('شجره جميله');
  });

  it('matches species by Arabic or Latin query regardless of definite article', () => {
    const delonix = species.find(s => s.id === 'delonix')!;
    const bauhinia = species.find(s => s.id === 'bauhinia')!;
    expect(matchesSpeciesSearch(delonix, 'بونسيانا')).toBe(true);
    expect(matchesSpeciesSearch(delonix, 'البونسيانا')).toBe(true);
    expect(matchesSpeciesSearch(delonix, 'Delonix')).toBe(true);
    expect(matchesSpeciesSearch(bauhinia, 'خف الجمل')).toBe(true);
    expect(matchesSpeciesSearch(bauhinia, 'البونسيانا')).toBe(false);
  });
});

describe('GeoJSON & Local Storage Resilience', () => {
  it('validates GeoJSON FeatureCollection and rejects duplicate IDs', () => {
    const trees = parseTrees({
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          id: 'tree-001',
          geometry: { type: 'Point', coordinates: [31.0019, 30.7885] },
          properties: { name: 'شجرة فيكوس', status: 'تجريبية' },
        },
      ],
    });
    expect(trees).toHaveLength(1);

    expect(() =>
      parseTrees({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            id: 'dup',
            geometry: { type: 'Point', coordinates: [31, 30] },
            properties: { name: 'أ', status: 'تجريبية' },
          },
          {
            type: 'Feature',
            id: 'dup',
            geometry: { type: 'Point', coordinates: [31, 30] },
            properties: { name: 'ب', status: 'تجريبية' },
          },
        ],
      })
    ).toThrow();
  });

  it('rejects malformed planting draft and corrupt shade reports gracefully', () => {
    expect(parseDraft('{bad json')).toBeNull();
    expect(
      parseShadeNeeds(
        JSON.stringify({
          version: 1,
          reports: [
            { id: 's1', location: [31.0, 30.78], reason: 'محطة مكشوفة', createdAt: '2026-11-01T10:00:00Z' },
            { id: 'bad', location: [999, 30], reason: '', createdAt: 'bad' },
          ],
        })
      )
    ).toEqual({
      reports: [
        { id: 's1', location: [31.0, 30.78], reason: 'محطة مكشوفة', createdAt: '2026-11-01T10:00:00Z' },
      ],
      hadInvalidData: true,
    });
  });

  it('falls back safely on corrupt street initiative storage and computes progress', () => {
    const parsed = parseStreetInitiative('corrupt');
    expect(parsed.hadInvalidData).toBe(true);
    expect(parsed.state).toEqual(createDefaultInitiativeState());
    const progress = computeInitiativeProgress(parsed.state.taskStatuses);
    expect(progress.total).toBe(6);
    expect(progress.percent).toBeGreaterThan(0);
  });
});

describe('Care Continuity Badge Rules', () => {
  it('awards trial badge only after 3 distinct dates with photos', () => {
    const demoTrees = parseTrees({
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          id: 'tree-001',
          geometry: { type: 'Point', coordinates: [31.0019, 30.7885] },
          properties: { name: 'شجرة فيكوس', status: 'تجريبية' },
        },
      ],
    });
    const fakePhoto = new Blob(['x'], { type: 'image/png' });
    const logs: CareFollowUpLog[] = [
      {
        id: 'c1',
        treeId: 'tree-001',
        followUpDate: '2026-11-01',
        condition: careConditions[0],
        observation: 'ري أول',
        createdAt: '2026-11-01T08:00:00Z',
        photo: fakePhoto,
        photoName: '1.png',
        photoType: 'image/png',
        photoSize: 1,
      },
      {
        id: 'c2',
        treeId: 'tree-001',
        followUpDate: '2026-11-01', // same day -> still 1 photo date
        condition: careConditions[0],
        observation: 'متابعة تانية في نفس اليوم',
        createdAt: '2026-11-01T14:00:00Z',
        photo: fakePhoto,
        photoName: '2.png',
        photoType: 'image/png',
        photoSize: 1,
      },
      {
        id: 'c3',
        treeId: 'tree-001',
        followUpDate: '2026-11-05',
        condition: careConditions[0],
        observation: 'متابعة بدون صورة',
        createdAt: '2026-11-05T10:00:00Z',
        photo: null,
        photoName: '',
        photoType: '',
        photoSize: 0,
      },
      {
        id: 'c4',
        treeId: 'tree-001',
        followUpDate: '2026-11-10',
        condition: careConditions[0],
        observation: 'متابعة بصورة',
        createdAt: '2026-11-10T10:00:00Z',
        photo: fakePhoto,
        photoName: '3.png',
        photoType: 'image/png',
        photoSize: 1,
      },
    ];

    const beforeThree = summarizeCareByTree(logs, demoTrees);
    expect(beforeThree[0].documentedPhotoDateCount).toBe(2);
    expect(beforeThree[0].hasTrialBadge).toBe(false);

    const afterThree = summarizeCareByTree(
      [
        ...logs,
        {
          id: 'c5',
          treeId: 'tree-001',
          followUpDate: '2026-11-15',
          condition: careConditions[0],
          observation: 'متابعة ثالثة بصورة',
          createdAt: '2026-11-15T10:00:00Z',
          photo: fakePhoto,
          photoName: '4.png',
          photoType: 'image/png',
          photoSize: 1,
        },
      ],
      demoTrees
    );
    expect(afterThree[0].documentedPhotoDateCount).toBe(provisionalPhotoDatesTarget);
    expect(afterThree[0].hasTrialBadge).toBe(true);
  });
});

describe('Rooftop Guide Validation & Matching', () => {
  it('validates bounds and matches suitable container plants', () => {
    expect(validateRooftopInputs('0', '5').ok).toBe(false);
    expect(validateRooftopInputs('2', '15').ok).toBe(false);
    const valid = validateRooftopInputs('0.3', '4.5');
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      const matches = matchRooftopPlants(valid.areaSqm, valid.sunHours);
      const ids = matches.map(m => m.plant.id);
      expect(ids).toContain('lettuce');
      expect(ids).toContain('parsley');
      expect(ids).toContain('mint');
      expect(ids).not.toContain('cherryTomato');
    }
  });
});
