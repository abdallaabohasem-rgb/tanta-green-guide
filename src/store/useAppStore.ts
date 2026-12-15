import { create } from 'zustand';
import { emptySurvey, type SurveyValues } from '@/data/plantingData';
import { parseTrees, type Tree } from '@/data/treeData';
import { todayDateString } from '@/lib/formatters';
import { parseHashRoute, participateHash, treeHashForId } from '@/lib/router';
import {
  addCareLog,
  careConditions,
  createCareLogId,
  deleteCareLog,
  loadCareLogs,
  sortCareLogsNewestFirst,
  type CareCondition,
  type CareFollowUpLog,
} from '@/lib/storage/careLogsStore';
import {
  createDefaultInitiativeState,
  loadStreetInitiative,
  parseStreetInitiative,
  saveStreetInitiative,
  streetInitiativeKey,
  type InitiativeRoleId,
  type InitiativeTaskStatus,
  type StreetInitiativeState,
} from '@/lib/storage/initiativeStore';
import {
  addPendingTree,
  createPendingTreeId,
  deletePendingTree,
  loadPendingTrees,
  pendingTreeStatus,
  type PendingTreeSubmission,
} from '@/lib/storage/pendingTreesStore';
import {
  clearDraftFromStorage,
  draftKey,
  loadDraft,
  parseDraft,
  saveDraftToStorage,
  type PlantingDraft,
} from '@/lib/storage/plantingDraftStore';
import {
  createShadeNeedId,
  loadShadeNeeds,
  parseShadeNeeds,
  saveShadeNeeds,
  shadeNeedsKey,
  type ShadeNeedReport,
} from '@/lib/storage/shadeNeedsStore';
import {
  addTreeStory,
  createTreeStoryId,
  deleteTreeStory,
  loadTreeStories,
  type TreeStoryEntry,
} from '@/lib/storage/treeStoriesStore';
import type { AppPage, Coordinates, DraftTreePhoto, Notice, ParticipateSection } from '@/types/domain';
import treesUrl from '../../trees-demo.geojson?url';

export type PickingMode = 'planting' | 'shade-need' | 'add-tree' | null;

export interface MapLayerVisibility {
  showDemoTrees: boolean;
  showShadeNeeds: boolean;
  showPendingTrees: boolean;
}

const invalidDeepLinkMessage =
  'الشجرة المطلوبة في الرابط مش موجودة في خريطة الأشجار الحالية (رقم المعرّف غير صالح أو الشجرة لسه قيد المراجعة).';

interface AppState {
  // Routing & Navigation
  page: AppPage;
  participateSection: ParticipateSection;
  speciesAnchor: string | null;
  mapVisited: boolean;
  localDataModalOpen: boolean;

  // Map & Trees
  trees: Tree[];
  treesState: 'loading' | 'ready' | 'error';
  selectedTreeId: Tree['id'] | null;
  pendingDeepLinkId: string | null;
  invalidTreeNotice: string;
  filter: string;
  searchQuery: string;
  pickingMode: PickingMode;
  focusLocation: Coordinates | null;
  mobileSheetFolded: boolean;
  layers: MapLayerVisibility;

  // Plant Tree Tool
  plantingLocation: Coordinates | null;
  surveyValues: SurveyValues;
  savedDraft: PlantingDraft | null;
  draftNotice: string;
  surveyVersion: number;

  // Shade Needs Tool
  shadeNeeds: ShadeNeedReport[];
  selectedShadeNeedId: string | null;
  shadeDraftOpen: boolean;
  shadeDraftLocation: Coordinates | null;
  shadeReason: string;
  shadeNotice: Notice | null;
  shadeDeleteError: string;

  // Add Observed Tree Tool
  pendingTrees: PendingTreeSubmission[];
  pendingTreesLoading: boolean;
  addTreeDraftOpen: boolean;
  addTreeDraftLocation: Coordinates | null;
  addTreeDescription: string;
  addTreePhoto: DraftTreePhoto | null;
  addTreeSaving: boolean;
  addTreeNotice: Notice | null;

  // Tree Stories Tool
  treeStories: TreeStoryEntry[];
  treeStoriesLoading: boolean;
  treeStorySaving: boolean;
  treeStoryNotice: Notice | null;
  storyEditorTreeId: string;
  invalidStoryLink: boolean;
  storyDraftText: string;
  storyDraftDate: string;
  storyDraftPhoto: DraftTreePhoto | null;

  // Care Continuity Tool
  careLogs: CareFollowUpLog[];
  careLogsLoading: boolean;
  careSaving: boolean;
  careNotice: Notice | null;
  careDraftTreeId: string;
  careDraftDate: string;
  careDraftCondition: string;
  careDraftObservation: string;
  careDraftPhoto: DraftTreePhoto | null;

  // Street Initiative Demo Tool
  initiativeState: StreetInitiativeState;
  initiativePreviewId: string | null;
  initiativeNotice: Notice | null;

  // Actions
  initApp: () => () => void;
  setLocalDataModalOpen: (open: boolean) => void;
  navigateToHash: (hash: string) => void;
  setFilter: (filter: string) => void;
  setSearchQuery: (query: string) => void;
  setMobileSheetFolded: (folded: boolean) => void;
  toggleLayer: (layer: keyof MapLayerVisibility) => void;
  setFocusLocation: (coords: Coordinates | null) => void;

  // Map & Picking Actions
  startPickingPlanting: () => void;
  selectTree: (tree: Tree) => void;
  dismissTree: () => void;
  handleMapPick: (coords: Coordinates) => void;
  cancelPicking: () => void;
  clearPlantingPoint: () => void;

  // Planting Draft Actions
  updateSurveyValues: (values: SurveyValues) => void;
  savePlantingDraft: () => void;
  restorePlantingDraft: () => void;
  removePlantingDraft: () => void;

  // Shade Need Actions
  startShadeNeedReport: () => void;
  startMovingShadePoint: () => void;
  cancelShadeDraft: () => void;
  setShadeReason: (reason: string) => void;
  saveShadeNeed: () => boolean;
  selectShadeNeed: (report: ShadeNeedReport, focus?: boolean) => void;
  dismissShadeNeed: () => void;
  deleteShadeNeed: (id: string) => void;

  // Add Tree Actions
  startAddTreeReport: () => void;
  startMovingAddTreePoint: () => void;
  cancelAddTreeDraft: () => void;
  setAddTreeDescription: (desc: string) => void;
  setAddTreePhoto: (photo: DraftTreePhoto | null) => void;
  saveAddTree: () => Promise<boolean>;
  removePendingTree: (id: string) => Promise<void>;

  // Tree Story Actions
  selectStoryTreeId: (treeId: string) => void;
  openStoryEditorForTree: (treeId: string) => void;
  setStoryDraftText: (text: string) => void;
  setStoryDraftDate: (date: string) => void;
  setStoryDraftPhoto: (photo: DraftTreePhoto | null) => void;
  saveTreeStory: (input: {
    treeId: string;
    story: string;
    entryDate: string;
    photo: DraftTreePhoto | null;
  }) => Promise<boolean>;
  removeTreeStory: (id: string) => Promise<void>;

  // Care Log Actions
  openCareLoggerForTree: (treeId: string) => void;
  setCareDraftTreeId: (treeId: string) => void;
  setCareDraftDate: (date: string) => void;
  setCareDraftCondition: (condition: string) => void;
  setCareDraftObservation: (obs: string) => void;
  setCareDraftPhoto: (photo: DraftTreePhoto | null) => void;
  saveCareLog: (input: {
    treeId: string;
    followUpDate: string;
    condition: CareCondition;
    observation: string;
    photo: DraftTreePhoto | null;
  }) => Promise<boolean>;
  removeCareLog: (id: string) => Promise<void>;

  // Street Initiative Actions
  toggleInitiativePreview: (id: string, coordinates: Coordinates) => void;
  toggleInitiativeRole: (roleId: InitiativeRoleId) => void;
  updateInitiativeTaskStatus: (taskId: string, status: InitiativeTaskStatus) => void;
  resetInitiativeDemo: () => void;
}

const initialRoute = parseHashRoute();
const initialShadeLoad = loadShadeNeeds();
const initialInitiativeLoad = loadStreetInitiative();

function revokePhotoUrl(photo: DraftTreePhoto | null) {
  if (photo?.previewUrl) {
    URL.revokeObjectURL(photo.previewUrl);
  }
}

export const useAppStore = create<AppState>((set, get) => ({
  page: initialRoute.page,
  participateSection: initialRoute.page === 'planting' ? initialRoute.section : 'plant',
  speciesAnchor: initialRoute.page === 'guide' ? initialRoute.speciesAnchor : null,
  mapVisited: initialRoute.page === 'map' || initialRoute.page === 'planting',
  localDataModalOpen: false,

  trees: [],
  treesState: 'loading',
  selectedTreeId: null,
  pendingDeepLinkId: initialRoute.page === 'map' ? initialRoute.treeId : null,
  invalidTreeNotice:
    initialRoute.page === 'map' && initialRoute.invalidDeepLink ? invalidDeepLinkMessage : '',
  filter: 'الكل',
  searchQuery: '',
  pickingMode: null,
  focusLocation: null,
  mobileSheetFolded: false,
  layers: {
    showDemoTrees: true,
    showShadeNeeds: true,
    showPendingTrees: true,
  },

  plantingLocation: null,
  surveyValues: { ...emptySurvey },
  savedDraft: loadDraft(),
  draftNotice: '',
  surveyVersion: 0,

  shadeNeeds: initialShadeLoad.reports,
  selectedShadeNeedId: null,
  shadeDraftOpen: false,
  shadeDraftLocation: null,
  shadeReason: '',
  shadeNotice: initialShadeLoad.storageError
    ? { text: 'تعذّر قراءة بلاغات الظل من تخزين المتصفح على الجهاز ده.', tone: 'alert' }
    : initialShadeLoad.hadInvalidData
      ? { text: 'لقينا بيانات غير صالحة في بلاغات الظل المحفوظة على الجهاز وتم تجاهلها.', tone: 'alert' }
      : null,
  shadeDeleteError: '',

  pendingTrees: [],
  pendingTreesLoading: true,
  addTreeDraftOpen: false,
  addTreeDraftLocation: null,
  addTreeDescription: '',
  addTreePhoto: null,
  addTreeSaving: false,
  addTreeNotice: null,

  treeStories: [],
  treeStoriesLoading: true,
  treeStorySaving: false,
  treeStoryNotice: null,
  storyEditorTreeId:
    initialRoute.page === 'planting' && initialRoute.storyTreeId ? initialRoute.storyTreeId : '',
  invalidStoryLink: initialRoute.page === 'planting' && initialRoute.invalidStoryDeepLink,
  storyDraftText: '',
  storyDraftDate: todayDateString(),
  storyDraftPhoto: null,

  careLogs: [],
  careLogsLoading: true,
  careSaving: false,
  careNotice: null,
  careDraftTreeId: '',
  careDraftDate: todayDateString(),
  careDraftCondition: careConditions[0],
  careDraftObservation: '',
  careDraftPhoto: null,

  initiativeState: initialInitiativeLoad.state,
  initiativePreviewId: null,
  initiativeNotice: initialInitiativeLoad.storageError
    ? { text: 'تعذّر قراءة بيانات مبادرة الشارع من تخزين المتصفح على الجهاز ده.', tone: 'alert' }
    : initialInitiativeLoad.hadInvalidData
      ? { text: 'لقينا بيانات غير صالحة في مبادرة الشارع المحفوظة ورجّعنا النموذج الافتراضي.', tone: 'alert' }
      : null,

  setLocalDataModalOpen: open => set({ localDataModalOpen: open }),
  navigateToHash: hash => {
    const target = hash.startsWith('#') ? hash : `#${hash}`;
    if (location.hash !== target) {
      location.hash = target;
    } else {
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
  },
  setFilter: filter => set({ filter }),
  setSearchQuery: searchQuery => set({ searchQuery }),
  setMobileSheetFolded: mobileSheetFolded => set({ mobileSheetFolded }),
  toggleLayer: layer =>
    set(state => ({
      layers: { ...state.layers, [layer]: !state.layers[layer] },
    })),
  setFocusLocation: focusLocation => set({ focusLocation }),

  initApp: () => {
    const controller = new AbortController();

    async function fetchDemoTrees() {
      try {
        const response = await fetch(treesUrl, { signal: controller.signal });
        if (!response.ok) throw new Error('GeoJSON request failed');
        const data = parseTrees(await response.json());
        if (controller.signal.aborted) return;

        const state = get();
        let nextSelectedId = state.selectedTreeId;
        let nextFocus = state.focusLocation;
        let nextNotice = state.invalidTreeNotice;

        if (state.pendingDeepLinkId !== null) {
          const matched = data.find(tree => String(tree.id) === state.pendingDeepLinkId);
          if (matched) {
            nextSelectedId = matched.id;
            nextFocus = [matched.geometry.coordinates[0], matched.geometry.coordinates[1]];
            nextNotice = '';
          } else {
            nextSelectedId = null;
            nextNotice = invalidDeepLinkMessage;
          }
        }

        set({
          trees: data,
          treesState: 'ready',
          selectedTreeId: nextSelectedId,
          pendingDeepLinkId: null,
          focusLocation: nextFocus,
          invalidTreeNotice: nextNotice,
          filter: state.pendingDeepLinkId && nextSelectedId ? 'الكل' : state.filter,
        });
      } catch {
        if (!controller.signal.aborted) set({ treesState: 'error' });
      }
    }

    async function initIndexedDbStores() {
      const [pendingRes, storiesRes, careRes] = await Promise.all([
        loadPendingTrees(),
        loadTreeStories(),
        loadCareLogs(),
      ]);
      if (controller.signal.aborted) return;

      set({
        pendingTrees: pendingRes.submissions,
        pendingTreesLoading: false,
        addTreeNotice: pendingRes.storageError
          ? { text: 'تعذّر فتح تخزين المتصفح (IndexedDB) لقراءة الأشجار المنتظرة على الجهاز ده.', tone: 'alert' }
          : pendingRes.hadInvalidData
            ? { text: 'لقينا سجلات غير صالحة في قائمة «بانتظار المراجعة» وتم تجاهلها.', tone: 'alert' }
            : null,
        treeStories: storiesRes.entries,
        treeStoriesLoading: false,
        treeStoryNotice: storiesRes.storageError
          ? { text: 'تعذّر فتح تخزين المتصفح (IndexedDB) لقراءة حكايات الأشجار المحفوظة.', tone: 'alert' }
          : storiesRes.hadInvalidData
            ? { text: 'لقينا سجلات غير صالحة في حكايات الأشجار المحفوظة وتم تجاهلها.', tone: 'alert' }
            : null,
        careLogs: careRes.logs,
        careLogsLoading: false,
        careNotice: careRes.storageError
          ? { text: 'تعذّر فتح تخزين المتصفح (IndexedDB) لقراءة سجلات الرعاية المحفوظة.', tone: 'alert' }
          : careRes.hadInvalidData
            ? { text: 'لقينا سجلات غير صالحة في متابعات الرعاية المحفوظة وتم تجاهلها.', tone: 'alert' }
            : null,
      });
    }

    function onHashChange() {
      const route = parseHashRoute();
      get().cancelPicking();

      const commonReset = {
        page: route.page,
        mapVisited: get().mapVisited || route.page === 'map' || route.page === 'planting',
        selectedShadeNeedId: null,
        shadeDeleteError: '',
        initiativePreviewId: null,
        focusLocation: null,
        speciesAnchor: route.page === 'guide' ? route.speciesAnchor : null,
      };

      if (route.page === 'planting') {
        const currentTrees = get().trees;
        const currentStoryId = get().storyEditorTreeId;
        let nextStoryTreeId = currentStoryId;
        let nextInvalidStory = false;

        if (route.section === 'story') {
          if (route.invalidStoryDeepLink) {
            nextInvalidStory = true;
            nextStoryTreeId = '';
          } else if (route.storyTreeId) {
            nextInvalidStory = false;
            nextStoryTreeId = route.storyTreeId;
          } else if (
            currentStoryId &&
            currentTrees.length > 0 &&
            !currentTrees.some(t => String(t.id) === currentStoryId)
          ) {
            nextStoryTreeId = '';
          }
        }

        set({
          ...commonReset,
          participateSection: route.section,
          selectedTreeId: null,
          pendingDeepLinkId: null,
          invalidTreeNotice: '',
          storyEditorTreeId: nextStoryTreeId,
          invalidStoryLink: nextInvalidStory,
        });
      } else if (route.page === 'map') {
        const state = get();
        if (route.invalidDeepLink) {
          set({
            ...commonReset,
            selectedTreeId: null,
            pendingDeepLinkId: null,
            invalidTreeNotice: invalidDeepLinkMessage,
          });
        } else if (route.treeId !== null) {
          if (state.treesState === 'ready') {
            const matched = state.trees.find(t => String(t.id) === route.treeId);
            if (matched) {
              set({
                ...commonReset,
                filter: 'الكل',
                selectedTreeId: matched.id,
                pendingDeepLinkId: null,
                invalidTreeNotice: '',
                focusLocation: [matched.geometry.coordinates[0], matched.geometry.coordinates[1]],
              });
            } else {
              set({
                ...commonReset,
                selectedTreeId: null,
                pendingDeepLinkId: null,
                invalidTreeNotice: invalidDeepLinkMessage,
              });
            }
          } else {
            set({
              ...commonReset,
              pendingDeepLinkId: route.treeId,
              invalidTreeNotice: '',
            });
          }
        } else {
          set({
            ...commonReset,
            selectedTreeId: null,
            pendingDeepLinkId: null,
            invalidTreeNotice: '',
          });
        }
      } else {
        set({
          ...commonReset,
          selectedTreeId: null,
          pendingDeepLinkId: null,
          invalidTreeNotice: '',
        });
      }
    }

    function onStorageSync(event: StorageEvent) {
      if (event.key === draftKey || event.key === null) {
        set({ savedDraft: parseDraft(event.newValue) });
      }
      if (event.key === shadeNeedsKey || event.key === null) {
        const parsed = parseShadeNeeds(event.newValue);
        set(state => ({
          shadeNeeds: parsed.reports,
          selectedShadeNeedId:
            state.selectedShadeNeedId && parsed.reports.some(r => r.id === state.selectedShadeNeedId)
              ? state.selectedShadeNeedId
              : null,
          shadeNotice: parsed.hadInvalidData
            ? { text: 'لقينا بيانات غير صالحة في بلاغات الظل المحفوظة على الجهاز وتم تجاهلها.', tone: 'alert' }
            : state.shadeNotice,
        }));
      }
      if (event.key === streetInitiativeKey || event.key === null) {
        const parsed = parseStreetInitiative(event.newValue);
        set(state => ({
          initiativeState: parsed.state,
          initiativeNotice: parsed.hadInvalidData
            ? {
                text: 'لقينا بيانات غير صالحة في مبادرة الشارع المحفوظة ورجّعنا النموذج الافتراضي.',
                tone: 'alert',
              }
            : state.initiativeNotice,
        }));
      }
    }

    void fetchDemoTrees();
    void initIndexedDbStores();
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('storage', onStorageSync);

    return () => {
      controller.abort();
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('storage', onStorageSync);
      revokePhotoUrl(get().addTreePhoto);
      revokePhotoUrl(get().storyDraftPhoto);
      revokePhotoUrl(get().careDraftPhoto);
    };
  },

  startPickingPlanting: () => {
    get().cancelPicking();
    if (location.hash !== '#planting') history.pushState(null, '', '#planting');
    set({
      page: 'planting',
      participateSection: 'plant',
      mapVisited: true,
      selectedTreeId: null,
      pendingDeepLinkId: null,
      invalidTreeNotice: '',
      selectedShadeNeedId: null,
      shadeDeleteError: '',
      initiativePreviewId: null,
      focusLocation: null,
      pickingMode: 'planting',
    });
  },

  selectTree: tree => {
    const state = get();
    if (state.pickingMode) state.cancelPicking();
    if (state.page === 'map') {
      const targetHash = treeHashForId(tree.id);
      if (location.hash !== targetHash) history.pushState(null, '', targetHash);
    }
    set({
      mobileSheetFolded: false,
      selectedShadeNeedId: null,
      shadeDeleteError: '',
      pendingDeepLinkId: null,
      invalidTreeNotice: '',
      selectedTreeId: tree.id,
      focusLocation: [tree.geometry.coordinates[0], tree.geometry.coordinates[1]],
    });
  },

  dismissTree: () => {
    const state = get();
    if (state.page === 'map' && location.hash.startsWith('#tree-map/')) {
      history.pushState(null, '', '#tree-map');
    }
    set({ selectedTreeId: null, pendingDeepLinkId: null });
  },

  handleMapPick: coords => {
    const mode = get().pickingMode;
    if (mode === 'planting') {
      set(state => ({
        plantingLocation: coords,
        surveyValues: { ...emptySurvey },
        surveyVersion: state.surveyVersion + 1,
        focusLocation: null,
        pickingMode: null,
        draftNotice: '',
      }));
    } else if (mode === 'shade-need') {
      set({
        shadeDraftLocation: coords,
        focusLocation: null,
        pickingMode: null,
        shadeNotice: null,
      });
    } else if (mode === 'add-tree') {
      set({
        addTreeDraftLocation: coords,
        focusLocation: null,
        pickingMode: null,
        addTreeNotice: null,
      });
    }
  },

  cancelPicking: () => {
    const state = get();
    if (state.pickingMode === 'shade-need' && !state.shadeDraftLocation) {
      set({ shadeDraftOpen: false, shadeReason: '', pickingMode: null });
    } else if (state.pickingMode === 'add-tree' && !state.addTreeDraftLocation) {
      revokePhotoUrl(state.addTreePhoto);
      set({ addTreeDraftOpen: false, addTreeDescription: '', addTreePhoto: null, pickingMode: null });
    } else if (state.pickingMode) {
      set({ pickingMode: null });
    }
  },

  clearPlantingPoint: () =>
    set({
      plantingLocation: null,
      surveyValues: { ...emptySurvey },
      focusLocation: null,
      pickingMode: null,
      draftNotice: '',
    }),

  updateSurveyValues: values => set({ surveyValues: values, draftNotice: '' }),

  savePlantingDraft: () => {
    const state = get();
    if (!state.plantingLocation) return;
    const draft: PlantingDraft = {
      version: 1,
      location: state.plantingLocation,
      values: state.surveyValues,
      updatedAt: new Date().toISOString(),
    };
    if (saveDraftToStorage(draft)) {
      set({
        savedDraft: draft,
        draftNotice: 'اتحفظت النقطة وقياساتها على الجهاز. أي تعديل بعدها يحتاج حفظ جديد.',
      });
    } else {
      set({
        draftNotice: 'تعذّر الحفظ على الجهاز. اسمح بتخزين بيانات الموقع في المتصفح وجرّب تاني.',
      });
    }
  },

  restorePlantingDraft: () => {
    const draft = get().savedDraft;
    if (!draft) return;
    set(state => ({
      plantingLocation: draft.location,
      surveyValues: { ...draft.values },
      surveyVersion: state.surveyVersion + 1,
      focusLocation: [...draft.location],
      selectedTreeId: null,
      selectedShadeNeedId: null,
      shadeDeleteError: '',
      pickingMode: null,
      draftNotice: 'رجّعنا المسودة المحفوظة وقياساتها.',
    }));
  },

  removePlantingDraft: () => {
    if (clearDraftFromStorage()) {
      set({ savedDraft: null, draftNotice: 'اتمسحت النسخة المحفوظة على الجهاز.' });
    } else {
      set({ draftNotice: 'تعذّر مسح المسودة من تخزين المتصفح. جرّب تاني.' });
    }
  },

  startShadeNeedReport: () => {
    const state = get();
    if (state.addTreeDraftOpen && !state.addTreeDraftLocation && !state.addTreeDescription.trim() && !state.addTreePhoto) {
      set({ addTreeDraftOpen: false });
    }
    set({
      selectedTreeId: null,
      selectedShadeNeedId: null,
      shadeDeleteError: '',
      focusLocation: null,
      shadeDraftOpen: true,
      shadeDraftLocation: null,
      shadeReason: '',
      shadeNotice: null,
      pickingMode: 'shade-need',
    });
  },

  startMovingShadePoint: () =>
    set({
      selectedTreeId: null,
      selectedShadeNeedId: null,
      shadeDeleteError: '',
      focusLocation: null,
      shadeNotice: null,
      pickingMode: 'shade-need',
    }),

  cancelShadeDraft: () =>
    set(state => ({
      pickingMode: state.pickingMode === 'shade-need' ? null : state.pickingMode,
      shadeDraftOpen: false,
      shadeDraftLocation: null,
      shadeReason: '',
      shadeNotice: null,
    })),

  setShadeReason: shadeReason => set({ shadeReason }),

  saveShadeNeed: () => {
    const state = get();
    if (!state.shadeDraftLocation) return false;
    const trimmed = state.shadeReason.trim();
    if (!trimmed) return false;

    const newReport: ShadeNeedReport = {
      id: createShadeNeedId(),
      location: [...state.shadeDraftLocation],
      reason: trimmed,
      createdAt: new Date().toISOString(),
    };
    const nextReports = [...state.shadeNeeds, newReport];
    if (!saveShadeNeeds(nextReports)) {
      set({
        shadeNotice: {
          text: 'تعذّر حفظ البلاغ على الجهاز. تأكّد إن تخزين المتصفح متاح ومش ممتلئ وجرّب تاني.',
          tone: 'alert',
        },
      });
      return false;
    }

    set({
      shadeNeeds: nextReports,
      pickingMode: null,
      shadeDraftOpen: false,
      shadeDraftLocation: null,
      shadeReason: '',
      shadeNotice: { text: 'اتحفظ البلاغ على المتصفح ده كـ«احتياج للظل».', tone: 'status' },
    });
    return true;
  },

  selectShadeNeed: (report, focus = false) =>
    set({
      mobileSheetFolded: false,
      selectedTreeId: null,
      shadeDeleteError: '',
      selectedShadeNeedId: report.id,
      focusLocation: focus ? [...report.location] : null,
    }),

  dismissShadeNeed: () =>
    set({
      selectedShadeNeedId: null,
      shadeDeleteError: '',
      focusLocation: null,
    }),

  deleteShadeNeed: id => {
    const nextReports = get().shadeNeeds.filter(r => r.id !== id);
    if (!saveShadeNeeds(nextReports)) {
      set({ shadeDeleteError: 'تعذّر مسح البلاغ من تخزين المتصفح. جرّب تاني.' });
      return;
    }
    set({
      shadeNeeds: nextReports,
      selectedShadeNeedId: null,
      shadeDeleteError: '',
      focusLocation: null,
      shadeNotice: { text: 'اتمسح البلاغ من الجهاز.', tone: 'status' },
    });
  },

  startAddTreeReport: () => {
    const state = get();
    if (state.shadeDraftOpen && !state.shadeDraftLocation && !state.shadeReason.trim()) {
      set({ shadeDraftOpen: false });
    }
    revokePhotoUrl(state.addTreePhoto);
    set({
      selectedTreeId: null,
      selectedShadeNeedId: null,
      shadeDeleteError: '',
      focusLocation: null,
      addTreeDraftOpen: true,
      addTreeDraftLocation: null,
      addTreeDescription: '',
      addTreePhoto: null,
      addTreeNotice: null,
      pickingMode: 'add-tree',
    });
  },

  startMovingAddTreePoint: () =>
    set({
      selectedTreeId: null,
      selectedShadeNeedId: null,
      shadeDeleteError: '',
      focusLocation: null,
      addTreeNotice: null,
      pickingMode: 'add-tree',
    }),

  cancelAddTreeDraft: () => {
    const state = get();
    revokePhotoUrl(state.addTreePhoto);
    set({
      pickingMode: state.pickingMode === 'add-tree' ? null : state.pickingMode,
      addTreeDraftOpen: false,
      addTreeDraftLocation: null,
      addTreeDescription: '',
      addTreePhoto: null,
      addTreeNotice: null,
    });
  },

  setAddTreeDescription: addTreeDescription => set({ addTreeDescription }),

  setAddTreePhoto: next => {
    const prev = get().addTreePhoto;
    if (prev && prev.previewUrl !== next?.previewUrl) {
      revokePhotoUrl(prev);
    }
    set({ addTreePhoto: next });
  },

  saveAddTree: async () => {
    const state = get();
    if (!state.addTreeDraftLocation || !state.addTreePhoto) return false;
    const trimmed = state.addTreeDescription.trim();
    if (!trimmed) return false;

    const submission: PendingTreeSubmission = {
      id: createPendingTreeId(),
      location: [...state.addTreeDraftLocation],
      description: trimmed,
      status: pendingTreeStatus,
      photo: state.addTreePhoto.blob,
      photoName: state.addTreePhoto.name,
      photoType: state.addTreePhoto.type,
      photoSize: state.addTreePhoto.size,
      createdAt: new Date().toISOString(),
    };

    set({ addTreeSaving: true });
    const saveResult = await addPendingTree(submission);
    set({ addTreeSaving: false });

    if (!saveResult.ok) {
      set({
        addTreeNotice: {
          text:
            saveResult.reason === 'quota'
              ? 'مساحة تخزين المتصفح ممتلئة ومش قادرة تحفظ الصورة. امسح عنصر قديم أو اختار صورة أصغر وجرّب تاني.'
              : 'تعذّر حفظ الإضافة على تخزين المتصفح (IndexedDB). تأكّد إن التخزين متاح وجرّب تاني.',
          tone: 'alert',
        },
      });
      return false;
    }

    revokePhotoUrl(state.addTreePhoto);
    set(curr => ({
      pendingTrees: [submission, ...curr.pendingTrees],
      pickingMode: null,
      addTreeDraftOpen: false,
      addTreeDraftLocation: null,
      addTreeDescription: '',
      addTreePhoto: null,
      addTreeNotice: {
        text: 'اتحفظت الشجرة وصورتها على المتصفح ده بحالة «بانتظار المراجعة»، ومش هتظهر على الخريطة العامة غير بعد المراجعة مستقبلًا.',
        tone: 'status',
      },
    }));
    return true;
  },

  removePendingTree: async id => {
    const deleted = await deletePendingTree(id);
    if (!deleted) {
      set({
        addTreeNotice: {
          text: 'تعذّر مسح الإضافة من تخزين المتصفح (IndexedDB). جرّب تاني.',
          tone: 'alert',
        },
      });
      return;
    }
    set(state => ({
      pendingTrees: state.pendingTrees.filter(item => item.id !== id),
      addTreeNotice: { text: 'اتمسحت الشجرة المنتظرة من المتصفح ده.', tone: 'status' },
    }));
  },

  selectStoryTreeId: treeId => {
    const state = get();
    if (state.page === 'planting' && state.participateSection === 'story' && location.hash.startsWith('#planting/story/')) {
      const nextHash = participateHash('story', treeId || null);
      if (location.hash !== nextHash) history.replaceState(null, '', nextHash);
    }
    set({ invalidStoryLink: false, storyEditorTreeId: treeId });
  },

  openStoryEditorForTree: treeId => {
    get().cancelPicking();
    const targetHash = participateHash('story', treeId);
    if (location.hash !== targetHash) history.pushState(null, '', targetHash);
    set({
      page: 'planting',
      participateSection: 'story',
      mapVisited: true,
      invalidStoryLink: false,
      storyEditorTreeId: treeId,
      selectedTreeId: null,
      pendingDeepLinkId: null,
      invalidTreeNotice: '',
      selectedShadeNeedId: null,
      shadeDeleteError: '',
      initiativePreviewId: null,
      pickingMode: null,
      focusLocation: null,
    });
  },

  setStoryDraftText: storyDraftText => set({ storyDraftText }),
  setStoryDraftDate: storyDraftDate => set({ storyDraftDate }),
  setStoryDraftPhoto: next => {
    const prev = get().storyDraftPhoto;
    if (prev && prev.previewUrl !== next?.previewUrl) {
      revokePhotoUrl(prev);
    }
    set({ storyDraftPhoto: next });
  },

  saveTreeStory: async input => {
    const state = get();
    const validExistingTree = state.trees.some(tree => String(tree.id) === input.treeId);
    const trimmedStory = input.story.trim();
    if (!validExistingTree || !trimmedStory) return false;

    const entry: TreeStoryEntry = {
      id: createTreeStoryId(),
      treeId: input.treeId,
      story: trimmedStory,
      entryDate: input.entryDate,
      createdAt: new Date().toISOString(),
      photo: input.photo ? input.photo.blob : null,
      photoName: input.photo ? input.photo.name : '',
      photoType: input.photo ? input.photo.type : '',
      photoSize: input.photo ? input.photo.size : 0,
    };

    set({ treeStorySaving: true });
    const result = await addTreeStory(entry);
    set({ treeStorySaving: false });

    if (!result.ok) {
      set({
        treeStoryNotice: {
          text:
            result.reason === 'quota'
              ? 'مساحة تخزين المتصفح ممتلئة ومش قادرة تحفظ المشاركة أو الصورة. امسح عنصر قديم أو اختار صورة أصغر وجرّب تاني.'
              : 'تعذّر حفظ الحكاية على تخزين المتصفح (IndexedDB). تأكّد إن التخزين متاح وجرّب تاني.',
          tone: 'alert',
        },
      });
      return false;
    }

    revokePhotoUrl(state.storyDraftPhoto);
    set(curr => ({
      treeStories: [...curr.treeStories, entry].sort((a, b) => {
        const diff = a.entryDate.localeCompare(b.entryDate);
        return diff !== 0 ? diff : Date.parse(a.createdAt) - Date.parse(b.createdAt);
      }),
      storyDraftText: '',
      storyDraftDate: todayDateString(),
      storyDraftPhoto: null,
      treeStoryNotice: {
        text: 'اتحفظت حكاية الشجرة على المتصفح ده، وتقدر تشوفها في ملف الشجرة أو تفتحها برمز QR.',
        tone: 'status',
      },
    }));
    return true;
  },

  removeTreeStory: async id => {
    const deleted = await deleteTreeStory(id);
    if (!deleted) {
      set({
        treeStoryNotice: {
          text: 'تعذّر مسح الحكاية من تخزين المتصفح (IndexedDB). جرّب تاني.',
          tone: 'alert',
        },
      });
      return;
    }
    set(state => ({
      treeStories: state.treeStories.filter(e => e.id !== id),
      treeStoryNotice: { text: 'اتمسحت الحكاية من المتصفح ده.', tone: 'status' },
    }));
  },

  openCareLoggerForTree: treeId => {
    get().cancelPicking();
    const targetHash = participateHash('care');
    if (location.hash !== targetHash) history.pushState(null, '', targetHash);
    set({
      page: 'planting',
      participateSection: 'care',
      mapVisited: true,
      careDraftTreeId: treeId,
      selectedTreeId: null,
      pendingDeepLinkId: null,
      invalidTreeNotice: '',
      selectedShadeNeedId: null,
      shadeDeleteError: '',
      initiativePreviewId: null,
      pickingMode: null,
      focusLocation: null,
    });
  },

  setCareDraftTreeId: careDraftTreeId => set({ careDraftTreeId }),
  setCareDraftDate: careDraftDate => set({ careDraftDate }),
  setCareDraftCondition: careDraftCondition => set({ careDraftCondition }),
  setCareDraftObservation: careDraftObservation => set({ careDraftObservation }),
  setCareDraftPhoto: next => {
    const prev = get().careDraftPhoto;
    if (prev && prev.previewUrl !== next?.previewUrl) {
      revokePhotoUrl(prev);
    }
    set({ careDraftPhoto: next });
  },

  saveCareLog: async input => {
    const state = get();
    const validExistingTree = state.trees.some(tree => String(tree.id) === input.treeId);
    const trimmedObservation = input.observation.trim();
    if (!validExistingTree || !trimmedObservation) return false;

    const entry: CareFollowUpLog = {
      id: createCareLogId(),
      treeId: input.treeId,
      followUpDate: input.followUpDate,
      condition: input.condition,
      observation: trimmedObservation,
      createdAt: new Date().toISOString(),
      photo: input.photo ? input.photo.blob : null,
      photoName: input.photo ? input.photo.name : '',
      photoType: input.photo ? input.photo.type : '',
      photoSize: input.photo ? input.photo.size : 0,
    };

    set({ careSaving: true });
    const result = await addCareLog(entry);
    set({ careSaving: false });

    if (!result.ok) {
      set({
        careNotice: {
          text:
            result.reason === 'quota'
              ? 'مساحة تخزين المتصفح ممتلئة ومش قادرة تحفظ متابعة الرعاية أو الصورة. امسح عنصر قديم أو اختار صورة أصغر وجرّب تاني.'
              : 'تعذّر حفظ متابعة الرعاية على تخزين المتصفح (IndexedDB). تأكّد إن التخزين متاح وجرّب تاني.',
          tone: 'alert',
        },
      });
      return false;
    }

    revokePhotoUrl(state.careDraftPhoto);
    set(curr => ({
      careLogs: sortCareLogsNewestFirst([entry, ...curr.careLogs]),
      careDraftDate: todayDateString(),
      careDraftCondition: careConditions[0],
      careDraftObservation: '',
      careDraftPhoto: null,
      careNotice: {
        text: 'اتسجّلت متابعة الرعاية على المتصفح ده واتحدّث ملخص الشجرة.',
        tone: 'status',
      },
    }));
    return true;
  },

  removeCareLog: async id => {
    const deleted = await deleteCareLog(id);
    if (!deleted) {
      set({
        careNotice: {
          text: 'تعذّر مسح متابعة الرعاية من تخزين المتصفح (IndexedDB). جرّب تاني.',
          tone: 'alert',
        },
      });
      return;
    }
    set(state => ({
      careLogs: state.careLogs.filter(log => log.id !== id),
      careNotice: { text: 'اتمسحت متابعة الرعاية من المتصفح ده.', tone: 'status' },
    }));
  },

  toggleInitiativePreview: (id, coordinates) => {
    const current = get().initiativePreviewId;
    if (current === id) {
      set({ initiativePreviewId: null, focusLocation: null });
    } else {
      set({ initiativePreviewId: id, focusLocation: [...coordinates] });
    }
  },

  toggleInitiativeRole: roleId => {
    const state = get();
    const hasRole = state.initiativeState.claimedRoles.includes(roleId);
    const nextState: StreetInitiativeState = {
      ...state.initiativeState,
      claimedRoles: hasRole
        ? state.initiativeState.claimedRoles.filter(id => id !== roleId)
        : [...state.initiativeState.claimedRoles, roleId],
    };
    if (!saveStreetInitiative(nextState)) {
      set({
        initiativeNotice: {
          text: 'تعذّر حفظ اختيار الدور على المتصفح. تأكّد من سماح التخزين وجرّب تاني.',
          tone: 'alert',
        },
      });
      return;
    }
    set({
      initiativeState: nextState,
      initiativeNotice: {
        text: hasRole ? 'تم التنازل عن الدور على هذا المتصفح.' : 'اتحفظ اختيارك للدور على هذا المتصفح.',
        tone: 'status',
      },
    });
  },

  updateInitiativeTaskStatus: (taskId, status) => {
    const state = get();
    const nextState: StreetInitiativeState = {
      ...state.initiativeState,
      taskStatuses: { ...state.initiativeState.taskStatuses, [taskId]: status },
    };
    if (!saveStreetInitiative(nextState)) {
      set({
        initiativeNotice: {
          text: 'تعذّر حفظ حالة المهمة على المتصفح. تأكّد من سماح التخزين وجرّب تاني.',
          tone: 'alert',
        },
      });
      return;
    }
    set({
      initiativeState: nextState,
      initiativeNotice: {
        text: 'اتحدّثت حالة المهمة واتحسب التقدّم محليًا على هذا المتصفح.',
        tone: 'status',
      },
    });
  },

  resetInitiativeDemo: () => {
    const defaults = createDefaultInitiativeState();
    if (!saveStreetInitiative(defaults)) {
      set({
        initiativeNotice: {
          text: 'تعذّر إعادة تعيين المبادرة في تخزين المتصفح. جرّب تاني.',
          tone: 'alert',
        },
      });
      return;
    }
    set({
      initiativeState: defaults,
      initiativePreviewId: null,
      focusLocation: null,
      initiativeNotice: {
        text: 'رجّعنا النموذج التجريبي لوضعه الافتراضي على المتصفح ده.',
        tone: 'status',
      },
    });
  },
}));
