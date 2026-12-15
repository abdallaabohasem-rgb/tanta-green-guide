import { useEffect, useRef, useState } from 'react';
import { LngLatBounds, Map as MapLibreMap, Marker, NavigationControl, ScaleControl, type MapMouseEvent } from 'maplibre-gl';
import { Crosshair, LocateFixed, Layers, X } from 'lucide-react';
import type { Tree } from '@/data/treeData';
import { formatArNumber } from '@/lib/formatters';
import type { PendingTreeSubmission } from '@/lib/storage/pendingTreesStore';
import type { ShadeNeedReport } from '@/lib/storage/shadeNeedsStore';
import type { PickingMode, MapLayerVisibility } from '@/store/useAppStore';
import type { Coordinates } from '@/types/domain';
import { arabicTextReady, basemapUrl, localizeBasemap } from './basemap';

interface Props {
  trees: Tree[];
  selectedTreeId: Tree['id'] | null;
  filter: string;
  pickingMode: PickingMode;
  plantingLocation: Coordinates | null;
  shadeNeeds: ShadeNeedReport[];
  selectedShadeNeedId: string | null;
  shadeDraftLocation: Coordinates | null;
  pendingTrees: PendingTreeSubmission[];
  addTreeDraftLocation: Coordinates | null;
  initiativePreviewLocation: { label: string; coordinates: Coordinates } | null;
  focusLocation: Coordinates | null;
  layers: MapLayerVisibility;
  showLayerControls?: boolean;
  onToggleLayer?: (layer: keyof MapLayerVisibility) => void;
  onPick: (location: Coordinates) => void;
  onSelectTree: (tree: Tree, trigger: HTMLButtonElement) => void;
  onSelectShadeNeed: (report: ShadeNeedReport, trigger: HTMLButtonElement) => void;
  onFocusPendingTree?: (coords: Coordinates) => void;
  onCancelPicking: () => void;
}

const pickingPrompts: Record<Exclude<PickingMode, null>, string> = {
  planting: 'اضغط على الرصيف اللي بتقترحه أو حرّك الخريطة واختار المركز',
  'shade-need': 'اضغط على المكان اللي محتاج ظل على الخريطة',
  'add-tree': 'اضغط على مكان الشجرة الموجودة في شارعك',
};

export function TantaMapCanvas(props: Props) {
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const [error, setError] = useState(false);
  const [legendOpen, setLegendOpen] = useState(false);

  const callbacks = useRef(props);
  const treeButtons = useRef<HTMLButtonElement[]>([]);
  const shadeButtons = useRef<HTMLButtonElement[]>([]);
  const pendingButtons = useRef<HTMLButtonElement[]>([]);
  const resetView = useRef<() => void>(() => {});
  const choosing = props.pickingMode !== null;

  useEffect(() => {
    callbacks.current = props;
  });

  useEffect(() => {
    let instance: MapLibreMap;
    try {
      instance = new MapLibreMap({
        container: container.current!,
        center: [31.0019, 30.7885],
        zoom: 13.2,
        dragRotate: false,
        pitchWithRotate: false,
        renderWorldCopies: false,
      });
    } catch {
      setError(true);
      return;
    }

    setMap(instance);
    let disposed = false;
    void arabicTextReady
      .catch(() => {})
      .then(() => {
        if (!disposed) instance.setStyle(basemapUrl, { transformStyle: localizeBasemap });
      });

    instance.touchZoomRotate.disableRotation();
    instance.addControl(new NavigationControl({ showCompass: false }), 'top-left');
    instance.addControl(new ScaleControl({ unit: 'metric' }), 'bottom-left');

    const zoomIn = instance.getContainer().querySelector('.maplibregl-ctrl-zoom-in');
    const zoomOut = instance.getContainer().querySelector('.maplibregl-ctrl-zoom-out');
    zoomIn?.setAttribute('aria-label', 'تكبير الخريطة');
    zoomOut?.setAttribute('aria-label', 'تصغير الخريطة');

    instance.on('error', () => setError(true));
    instance.on('idle', () => {
      if (instance.isStyleLoaded()) setError(false);
    });

    const observer = new ResizeObserver(() => {
      if (container.current?.clientWidth && container.current.clientHeight) instance.resize();
    });
    observer.observe(instance.getContainer());

    return () => {
      disposed = true;
      observer.disconnect();
      instance.remove();
    };
  }, []);

  // Demo / Observed trees markers
  useEffect(() => {
    if (!map) return;
    const bounds = new LngLatBounds();
    const markers = props.trees.map((tree, index) => {
      const coordinates: Coordinates = [tree.geometry.coordinates[0], tree.geometry.coordinates[1]];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tree-pin';
      button.dataset.status = tree.properties.status;
      button.textContent = formatArNumber(index + 1);
      button.setAttribute('aria-label', `${tree.properties.name}، ${tree.properties.status}`);
      button.addEventListener('click', event => {
        event.stopPropagation();
        const mode = callbacks.current.pickingMode;
        if (!mode || mode === 'planting') callbacks.current.onSelectTree(tree, button);
      });
      bounds.extend(coordinates);
      return new Marker({ element: button }).setLngLat(coordinates).addTo(map);
    });

    treeButtons.current = markers.map(marker => marker.getElement() as HTMLButtonElement);
    resetView.current = () => {
      if (bounds.isEmpty()) map.jumpTo({ center: [31.0019, 30.7885], zoom: 13.2 });
      else map.fitBounds(bounds, { padding: 70, maxZoom: 14.2, duration: 400 });
    };

    if (callbacks.current.focusLocation) {
      map.jumpTo({ center: callbacks.current.focusLocation, zoom: Math.max(map.getZoom(), 15) });
    } else {
      resetView.current();
    }

    return () => {
      treeButtons.current = [];
      markers.forEach(marker => marker.remove());
    };
  }, [map, props.trees]);

  useEffect(() => {
    treeButtons.current.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(props.trees[index]?.id === props.selectedTreeId));
      button.setAttribute('aria-disabled', String(choosing && props.pickingMode !== 'planting'));
      const hiddenByLayer = !props.layers.showDemoTrees;
      const hiddenByFilter = props.filter !== 'الكل' && button.dataset.status !== props.filter;
      button.hidden = hiddenByLayer || hiddenByFilter;
    });
  }, [map, props.trees, props.selectedTreeId, choosing, props.pickingMode, props.filter, props.layers.showDemoTrees]);

  // Shade needs markers
  useEffect(() => {
    if (!map) return;
    const markers = props.shadeNeeds.map((report, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'shade-need-pin';
      button.textContent = `ظل ${formatArNumber(index + 1)}`;
      button.title = `احتياج للظل: ${report.reason}`;
      button.setAttribute('aria-label', `احتياج للظل ${formatArNumber(index + 1)}: ${report.reason}`);
      button.addEventListener('click', event => {
        event.stopPropagation();
        if (!callbacks.current.pickingMode) callbacks.current.onSelectShadeNeed(report, button);
      });
      return new Marker({ element: button }).setLngLat(report.location).addTo(map);
    });
    shadeButtons.current = markers.map(marker => marker.getElement() as HTMLButtonElement);
    return () => {
      shadeButtons.current = [];
      markers.forEach(marker => marker.remove());
    };
  }, [map, props.shadeNeeds]);

  useEffect(() => {
    shadeButtons.current.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(props.shadeNeeds[index]?.id === props.selectedShadeNeedId));
      button.setAttribute('aria-disabled', String(choosing));
      button.hidden = !props.layers.showShadeNeeds;
    });
  }, [map, props.shadeNeeds, props.selectedShadeNeedId, choosing, props.layers.showShadeNeeds]);

  // Pending trees (saved locally on device)
  useEffect(() => {
    if (!map) return;
    const markers = props.pendingTrees.map((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pending-tree-pin';
      button.textContent = `م${formatArNumber(index + 1)}`;
      button.title = `بانتظار المراجعة: ${item.description}`;
      button.setAttribute('aria-label', `شجرة مضافة محليًا: ${item.description}`);
      button.addEventListener('click', event => {
        event.stopPropagation();
        if (!callbacks.current.pickingMode) {
          callbacks.current.onFocusPendingTree?.([...item.location]);
        }
      });
      return new Marker({ element: button }).setLngLat(item.location).addTo(map);
    });
    pendingButtons.current = markers.map(marker => marker.getElement() as HTMLButtonElement);
    return () => {
      pendingButtons.current = [];
      markers.forEach(marker => marker.remove());
    };
  }, [map, props.pendingTrees]);

  useEffect(() => {
    pendingButtons.current.forEach(button => {
      button.setAttribute('aria-disabled', String(choosing));
      button.hidden = !props.layers.showPendingTrees;
    });
  }, [map, props.pendingTrees, choosing, props.layers.showPendingTrees]);

  // Map click picking
  useEffect(() => {
    if (!map || !choosing) return;
    function pick(event: MapMouseEvent) {
      if ((event.originalEvent.target as Element | null)?.closest('.tree-pin, .shade-need-pin, .pending-tree-pin')) {
        return;
      }
      const { lng, lat } = event.lngLat.wrap();
      callbacks.current.onPick([lng, lat]);
    }
    map.getCanvas().style.cursor = 'crosshair';
    map.on('click', pick);
    return () => {
      map.off('click', pick);
      map.getCanvas().style.cursor = '';
    };
  }, [map, choosing]);

  // Draft markers
  useEffect(() => {
    if (!map || !props.plantingLocation) return;
    const pin = document.createElement('span');
    pin.className = 'planting-pin';
    pin.setAttribute('role', 'img');
    pin.setAttribute('aria-label', 'موقع زراعة مؤقت');
    pin.textContent = '+';
    const marker = new Marker({ element: pin }).setLngLat(props.plantingLocation).addTo(map);
    return () => {
      marker.remove();
    };
  }, [map, props.plantingLocation]);

  useEffect(() => {
    if (!map || !props.shadeDraftLocation) return;
    const pin = document.createElement('span');
    pin.className = 'shade-draft-pin';
    pin.setAttribute('role', 'img');
    pin.setAttribute('aria-label', 'نقطة احتياج للظل قيد التحديد');
    pin.textContent = 'ظل؟';
    const marker = new Marker({ element: pin }).setLngLat(props.shadeDraftLocation).addTo(map);
    return () => {
      marker.remove();
    };
  }, [map, props.shadeDraftLocation]);

  useEffect(() => {
    if (!map || !props.addTreeDraftLocation) return;
    const pin = document.createElement('span');
    pin.className = 'add-tree-draft-pin';
    pin.setAttribute('role', 'img');
    pin.setAttribute('aria-label', 'موقع شجرة قيد الإضافة');
    pin.textContent = 'شجرة؟';
    const marker = new Marker({ element: pin }).setLngLat(props.addTreeDraftLocation).addTo(map);
    return () => {
      marker.remove();
    };
  }, [map, props.addTreeDraftLocation]);

  useEffect(() => {
    if (!map || !props.initiativePreviewLocation) return;
    const pin = document.createElement('span');
    pin.className = 'initiative-preview-pin';
    pin.setAttribute('role', 'img');
    pin.setAttribute('aria-label', `معاينة نقطة تجريبية: ${props.initiativePreviewLocation.label}`);
    pin.textContent = 'عينة';
    const marker = new Marker({ element: pin }).setLngLat(props.initiativePreviewLocation.coordinates).addTo(map);
    return () => {
      marker.remove();
    };
  }, [map, props.initiativePreviewLocation]);

  useEffect(() => {
    if (map && props.focusLocation) {
      map.flyTo({ center: props.focusLocation, zoom: Math.max(map.getZoom(), 15.2), duration: 450 });
    }
  }, [map, props.focusLocation]);

  return (
    <section className="relative h-full w-full overflow-hidden bg-[#E5EDE3]" aria-label="خريطة طنطا التفاعلية">
      <div className="h-full w-full" ref={container} dir="ltr" />

      {/* Center Crosshair indicator when picking */}
      {choosing && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="rounded-full bg-white/75 p-1.5 shadow-md ring-2 ring-[var(--color-sun)]">
            <Crosshair className="h-6 w-6 text-[var(--color-primary)]" />
          </div>
        </div>
      )}

      {/* Top-right floating legend & layer toggle */}
      <div className="absolute top-3 end-3 z-10 flex max-w-[calc(100%-74px)] flex-col items-start gap-2">
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/95 px-3 py-2 text-xs shadow-md backdrop-blur-md">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-primary)]">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/30" />
            نقاط العينة
          </span>
          {props.shadeNeeds.length > 0 && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-terracotta-text)]">
              <span className="h-2.5 w-2.5 rounded-sm bg-[var(--color-terracotta)]" />
              احتياج للظل
            </span>
          )}
          {props.pendingTrees.length > 0 && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-primary-mid)]">
              <span className="h-2.5 w-2.5 rounded-full border border-dashed border-[var(--color-sprout)] bg-[var(--color-subtle)]" />
              مضافة محليًا
            </span>
          )}
          {props.plantingLocation && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-sun-text)]">
              <span className="h-2.5 w-2.5 rotate-45 bg-[var(--color-sun)]" />
              مسودة زراعة
            </span>
          )}
          {props.showLayerControls && props.onToggleLayer && (
            <button
              type="button"
              onClick={() => setLegendOpen(prev => !prev)}
              aria-expanded={legendOpen}
              className="ms-1 inline-flex min-h-8 items-center gap-1 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] px-2 py-1 text-[11px] font-semibold text-[var(--color-primary)] hover:bg-[var(--color-subtle)] cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>الطبقات</span>
            </button>
          )}
        </div>

        {legendOpen && props.showLayerControls && props.onToggleLayer && (
          <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)]/95 p-3 text-xs shadow-lg backdrop-blur-md space-y-2">
            <p className="font-bold text-[var(--color-primary)]">إظهار / إخفاء الطبقات</p>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={props.layers.showDemoTrees}
                onChange={() => props.onToggleLayer?.('showDemoTrees')}
                className="h-4 w-4 accent-[var(--color-primary)]"
              />
              <span>عينة أشجار طنطا ({formatArNumber(props.trees.length)})</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={props.layers.showShadeNeeds}
                onChange={() => props.onToggleLayer?.('showShadeNeeds')}
                className="h-4 w-4 accent-[var(--color-terracotta)]"
              />
              <span>بلاغات احتياج الظل ({formatArNumber(props.shadeNeeds.length)})</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={props.layers.showPendingTrees}
                onChange={() => props.onToggleLayer?.('showPendingTrees')}
                className="h-4 w-4 accent-[var(--color-sprout)]"
              />
              <span>أشجار شارعك المنتظرة ({formatArNumber(props.pendingTrees.length)})</span>
            </label>
          </div>
        )}
      </div>

      {/* Reset Map Button below MapLibre zoom controls */}
      <button
        type="button"
        onClick={() => resetView.current()}
        aria-label="رجوع لخريطة طنطا"
        title="رجوع لوسط طنطا"
        className="absolute top-[112px] start-[10px] z-10 grid h-11 w-11 place-items-center rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-[var(--color-primary)] shadow-md hover:bg-[var(--color-subtle)] cursor-pointer"
      >
        <LocateFixed className="h-5 w-5" />
      </button>

      {/* Active Picking Prompt Banner & Pick Center CTA */}
      {choosing && props.pickingMode && (
        <div className="absolute inset-x-3 bottom-6 z-20 mx-auto flex max-w-md flex-col items-center gap-2">
          <div
            role="status"
            className="flex w-full items-center justify-between gap-2 rounded-2xl border border-[var(--color-sun)] bg-[var(--color-canopy)]/95 px-4 py-2.5 text-xs font-semibold text-white shadow-xl backdrop-blur-md"
          >
            <span>{pickingPrompts[props.pickingMode]}</span>
            <button
              type="button"
              onClick={props.onCancelPicking}
              className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-white hover:bg-white/25 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>إلغاء</span>
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              const center = map?.getCenter();
              if (center) props.onPick([center.lng, center.lat]);
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-[var(--color-surface)] bg-[var(--color-sun)] px-5 py-2 text-sm font-bold text-[var(--color-ink)] shadow-lg hover:brightness-105 cursor-pointer"
          >
            <Crosshair className="h-4 w-4" />
            <span>اختار مركز الخريطة كنقطة</span>
          </button>
        </div>
      )}

      {error && (
        <p
          role="status"
          className="absolute bottom-4 end-3 z-10 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-medium text-[var(--color-terracotta-text)] shadow-md"
        >
          تعذّر تحميل خريطة الشوارع الأساسية (تأكد من الاتصال بالإنترنت). تقدر تستعرض البطاقات من القائمة الجانبية.
        </p>
      )}
    </section>
  );
}
