import { lazy, Suspense, useEffect, useRef } from 'react';
import { LocalDataModal } from '@/components/layout/LocalDataModal';
import { MobileNav } from '@/components/layout/MobileNav';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { HomePage } from '@/features/home/HomePage';
import { TreeMapWorkspace } from '@/features/map/TreeMapWorkspace';
import {
  ParticipateTabsBar,
  participateTabs,
  ParticipateWorkspace,
} from '@/features/participate/ParticipateWorkspace';
import { RooftopGuidePage } from '@/features/rooftop/RooftopGuidePage';
import { SpeciesGuidePage } from '@/features/species/SpeciesGuidePage';
import { UrbanGuidePage } from '@/features/urban/UrbanGuidePage';
import { useAppStore } from '@/store/useAppStore';

const TantaMapCanvas = lazy(() =>
  import('@/components/map/TantaMapCanvas').then(module => ({ default: module.TantaMapCanvas }))
);

const participateTabLabels = Object.fromEntries(
  participateTabs.map(tab => [tab.id, tab.label])
) as Record<string, string>;

export function App() {
  const initApp = useAppStore(s => s.initApp);
  const page = useAppStore(s => s.page);
  const participateSection = useAppStore(s => s.participateSection);
  const mapVisited = useAppStore(s => s.mapVisited);

  const trees = useAppStore(s => s.trees);
  const selectedTreeId = useAppStore(s => s.selectedTreeId);
  const filter = useAppStore(s => s.filter);
  const pickingMode = useAppStore(s => s.pickingMode);
  const plantingLocation = useAppStore(s => s.plantingLocation);
  const shadeNeeds = useAppStore(s => s.shadeNeeds);
  const selectedShadeNeedId = useAppStore(s => s.selectedShadeNeedId);
  const shadeDraftLocation = useAppStore(s => s.shadeDraftLocation);
  const pendingTrees = useAppStore(s => s.pendingTrees);
  const addTreeDraftLocation = useAppStore(s => s.addTreeDraftLocation);
  const initiativePreviewId = useAppStore(s => s.initiativePreviewId);
  const focusLocation = useAppStore(s => s.focusLocation);
  const layers = useAppStore(s => s.layers);
  const mobileSheetFolded = useAppStore(s => s.mobileSheetFolded);

  const toggleLayer = useAppStore(s => s.toggleLayer);
  const handleMapPick = useAppStore(s => s.handleMapPick);
  const selectTree = useAppStore(s => s.selectTree);
  const selectShadeNeed = useAppStore(s => s.selectShadeNeed);
  const setFocusLocation = useAppStore(s => s.setFocusLocation);
  const cancelPicking = useAppStore(s => s.cancelPicking);
  const dismissTree = useAppStore(s => s.dismissTree);
  const dismissShadeNeed = useAppStore(s => s.dismissShadeNeed);

  const sidebarRef = useRef<HTMLElement>(null);

  useEffect(() => {
    return initApp();
  }, [initApp]);

  useEffect(() => {
    const titles: Record<string, string> = {
      home: 'الرئيسية',
      map: 'خريطة الأشجار',
      planting: `${participateTabLabels[participateSection] ?? 'شارك'} | شارك في تشجير طنطا`,
      guide: 'دليل أنواع الأشجار',
      urban: 'مخططات طنطا ودليل الزراعة',
      rooftop: 'دليل زراعة الأسطح',
    };
    document.title = `${titles[page] ?? 'الرئيسية'} | دليل طنطا الأخضر`;
  }, [page, participateSection]);

  const isMapView = page === 'map' || page === 'planting';
  const onPlantingRoute = page === 'planting';
  const onPlantingSection = onPlantingRoute && participateSection === 'plant';
  const onShadeSection = onPlantingRoute && participateSection === 'shade';
  const onAddTreeSection = onPlantingRoute && participateSection === 'add-tree';
  const onInitiativeSection = onPlantingRoute && participateSection === 'initiative';

  const visibleShadeNeeds =
    page === 'map' || onShadeSection ? shadeNeeds : [];
  const visiblePendingTrees =
    page === 'map' || onAddTreeSection ? pendingTrees : [];

  const initiativePreviewLocation =
    onInitiativeSection && initiativePreviewId
      ? (() => {
          const found = [
            { id: 'demo-spot-a', label: 'نقطة تجريبية أ', coordinates: [31.0004, 30.7898] as [number, number] },
            { id: 'demo-spot-b', label: 'نقطة تجريبية ب', coordinates: [31.0029, 30.7879] as [number, number] },
            { id: 'demo-spot-c', label: 'نقطة تجريبية ج', coordinates: [30.9986, 30.7912] as [number, number] },
          ].find(c => c.id === initiativePreviewId);
          return found ? { label: found.label, coordinates: found.coordinates } : null;
        })()
      : null;

  return (
    <div
      className="flex min-h-dvh flex-col bg-[var(--color-canvas)] text-[var(--color-ink)]"
      onKeyDown={event => {
        if (event.key !== 'Escape') return;
        if (selectedTreeId !== null) dismissTree();
        else if (selectedShadeNeedId !== null) dismissShadeNeed();
        else cancelPicking();
      }}
    >
      <SiteHeader />

      <main className={isMapView ? 'flex flex-1 flex-col min-h-0' : 'flex-1'}>
        {page === 'home' && <HomePage />}
        {page === 'guide' && <SpeciesGuidePage />}
        {page === 'urban' && <UrbanGuidePage />}
        {page === 'rooftop' && <RooftopGuidePage />}

        {/* Keep Map instance mounted once visited to preserve MapLibre state across #tree-map and #planting */}
        <div
          hidden={!isMapView}
          className="flex flex-1 flex-col min-h-0 h-[calc(100dvh-56px)] lg:h-[calc(100dvh-64px)] pb-14 lg:pb-0"
        >
          {onPlantingRoute && <ParticipateTabsBar />}

          <div
            className={`grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-[390px_minmax(0,1fr)] xl:grid-cols-[420px_minmax(0,1fr)] ${
              mobileSheetFolded && page === 'map'
                ? 'grid-rows-[minmax(0,1fr)_120px] lg:grid-rows-[minmax(0,1fr)]'
                : 'grid-rows-[minmax(220px,46dvh)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]'
            }`}
          >
            {/* Interactive Map Panel (second column on desktop RTL = left side of screen) */}
            <div className="relative min-h-0 lg:order-2">
              {mapVisited && (
                <Suspense
                  fallback={
                    <section className="grid h-full place-items-center bg-[var(--color-subtle)] text-sm font-bold text-[var(--color-primary)]" role="status">
                      جاري فتح خريطة طنطا التفاعلية…
                    </section>
                  }
                >
                  <TantaMapCanvas
                    trees={trees}
                    selectedTreeId={selectedTreeId}
                    filter={page === 'map' ? filter : 'الكل'}
                    pickingMode={pickingMode}
                    plantingLocation={onPlantingSection ? plantingLocation : null}
                    shadeNeeds={visibleShadeNeeds}
                    selectedShadeNeedId={onShadeSection || page === 'map' ? selectedShadeNeedId : null}
                    shadeDraftLocation={onShadeSection ? shadeDraftLocation : null}
                    pendingTrees={visiblePendingTrees}
                    addTreeDraftLocation={onAddTreeSection ? addTreeDraftLocation : null}
                    initiativePreviewLocation={initiativePreviewLocation}
                    focusLocation={focusLocation}
                    layers={layers}
                    showLayerControls={page === 'map'}
                    onToggleLayer={toggleLayer}
                    onPick={handleMapPick}
                    onSelectTree={tree => selectTree(tree)}
                    onSelectShadeNeed={report => {
                      if (page === 'map') {
                        useAppStore.getState().navigateToHash('#planting/shade');
                      }
                      selectShadeNeed(report, true);
                    }}
                    onFocusPendingTree={coords => setFocusLocation(coords)}
                    onCancelPicking={cancelPicking}
                  />
                </Suspense>
              )}
            </div>

            {/* Sidebar Workspace (first column on desktop RTL = right side of screen) */}
            <aside
              ref={sidebarRef}
              aria-label={
                onPlantingRoute
                  ? `أداة ${participateTabLabels[participateSection] ?? 'المشاركة'}`
                  : 'بطاقات وقائمة الأشجار'
              }
              className="custom-scroll min-h-0 overflow-y-auto border-t lg:border-t-0 lg:border-e border-[var(--color-border-subtle)] bg-[var(--color-canvas)] p-4 sm:p-5 lg:order-1"
            >
              {page === 'map' && <TreeMapWorkspace sidebarRef={sidebarRef} />}
              {onPlantingRoute && <ParticipateWorkspace />}
            </aside>
          </div>
        </div>
      </main>

      {!isMapView && <SiteFooter />}
      <MobileNav />
      <LocalDataModal />
    </div>
  );
}
