import { useRef } from 'react';
import { ChevronDown, ChevronUp, MapPinPlus, Search, Trees } from 'lucide-react';
import { getTreeDisplayMeta, treeFilters, type Tree } from '@/data/treeData';
import { formatArNumber, normalizeArabicText } from '@/lib/formatters';
import { useAppStore } from '@/store/useAppStore';
import { TreeProfileCard } from './TreeProfileCard';

interface Props {
  sidebarRef: React.RefObject<HTMLElement | null>;
}

export function TreeMapWorkspace({ sidebarRef }: Props) {
  const trees = useAppStore(s => s.trees);
  const treesState = useAppStore(s => s.treesState);
  const selectedTreeId = useAppStore(s => s.selectedTreeId);
  const pendingDeepLinkId = useAppStore(s => s.pendingDeepLinkId);
  const invalidTreeNotice = useAppStore(s => s.invalidTreeNotice);
  const filter = useAppStore(s => s.filter);
  const searchQuery = useAppStore(s => s.searchQuery);
  const setFilter = useAppStore(s => s.setFilter);
  const setSearchQuery = useAppStore(s => s.setSearchQuery);
  const selectTree = useAppStore(s => s.selectTree);
  const dismissTree = useAppStore(s => s.dismissTree);
  const startPickingPlanting = useAppStore(s => s.startPickingPlanting);

  const treeStories = useAppStore(s => s.treeStories);
  const treeStoriesLoading = useAppStore(s => s.treeStoriesLoading);
  const careLogs = useAppStore(s => s.careLogs);
  const openStoryEditorForTree = useAppStore(s => s.openStoryEditorForTree);
  const openCareLoggerForTree = useAppStore(s => s.openCareLoggerForTree);

  const mobileSheetFolded = useAppStore(s => s.mobileSheetFolded);
  const setMobileSheetFolded = useAppStore(s => s.setMobileSheetFolded);

  const dismissBtnRef = useRef<HTMLButtonElement>(null);
  const openerBtnRef = useRef<HTMLButtonElement | null>(null);

  const activeTree = trees.find(t => t.id === selectedTreeId);
  const statusChips = [...new Set([...treeFilters, ...trees.map(t => t.properties.status)])];

  const normQuery = normalizeArabicText(searchQuery);
  const filteredTrees = trees.filter(tree => {
    const matchesStatus = filter === 'الكل' || tree.properties.status === filter;
    const matchesText =
      !normQuery ||
      normalizeArabicText(tree.properties.name).includes(normQuery) ||
      normalizeArabicText(getTreeDisplayMeta(tree).areaLabel).includes(normQuery) ||
      String(tree.id).toLowerCase().includes(normQuery);
    return matchesStatus && matchesText;
  });

  function handleSelectTree(tree: Tree, trigger: HTMLButtonElement) {
    openerBtnRef.current = trigger;
    selectTree(tree);
    requestAnimationFrame(() => {
      sidebarRef.current?.scrollTo({ top: 0 });
      dismissBtnRef.current?.focus({ preventScroll: true });
    });
  }

  function handleDismiss() {
    dismissTree();
    requestAnimationFrame(() => {
      if (openerBtnRef.current?.isConnected) {
        openerBtnRef.current.focus({ preventScroll: true });
      } else {
        document.getElementById('tree-map-heading')?.focus({ preventScroll: true });
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* Mobile sheet handle */}
      <div className="flex items-center justify-between lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSheetFolded(!mobileSheetFolded)}
          aria-expanded={!mobileSheetFolded}
          className="mx-auto inline-flex min-h-8 items-center gap-1.5 rounded-full bg-[var(--color-border-subtle)]/70 px-4 py-1 text-[11px] font-bold text-[var(--color-ink-muted)] cursor-pointer"
        >
          {mobileSheetFolded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          <span>{mobileSheetFolded ? 'توسيع اللوحة' : 'تصغير اللوحة لرؤية الخريطة'}</span>
        </button>
      </div>

      {activeTree ? (
        <TreeProfileCard
          tree={activeTree}
          trees={trees}
          stories={treeStories}
          storiesLoading={treeStoriesLoading}
          careLogs={careLogs}
          dismissRef={dismissBtnRef}
          onDismiss={handleDismiss}
          onOpenStoryEditor={openStoryEditorForTree}
          onOpenCareLogger={openCareLoggerForTree}
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 id="tree-map-heading" tabIndex={-1} className="font-display text-xl font-bold text-[var(--color-primary)]">
                خريطة الأشجار
              </h1>
              <p className="text-xs text-[var(--color-ink-muted)]">
                اختار أي علامة على الخريطة أو شجرة من القائمة لفتح ملفها ورمز QR.
              </p>
            </div>
            <span className="rounded-full bg-[var(--color-sun-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-sun-text)]">
              بيانات تجريبية
            </span>
          </div>

          {invalidTreeNotice && (
            <p className="rounded-xl bg-[#FDECEA] p-3 text-xs font-semibold text-[#8C2316]" role="alert">
              {invalidTreeNotice}
            </p>
          )}
          {pendingDeepLinkId !== null && treesState === 'loading' && (
            <p className="text-xs text-[var(--color-ink-muted)]" role="status">
              جاري فتح ملف الشجرة…
            </p>
          )}

          {/* Search input */}
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={e => setSearchQuery(e.currentTarget.value)}
              placeholder="ابحث بالاسم أو الشارع (مثال: فيكوس، الاستاد)..."
              aria-label="ابحث في أشجار الخريطة"
              className="h-11 w-full rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] ps-9 pe-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/70"
            />
          </div>

          {/* Filter Chips */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="تصفية حالة الأشجار">
            {statusChips.map(status => (
              <button
                key={status}
                type="button"
                aria-pressed={filter === status}
                onClick={() => setFilter(status)}
                className={`min-h-10 rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
                  filter === status
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-[var(--color-primary)] hover:bg-[var(--color-subtle)]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {treesState === 'loading' && (
            <p className="text-xs text-[var(--color-ink-muted)]" role="status">
              جاري تحميل نقاط العينة…
            </p>
          )}
          {treesState === 'error' && (
            <p className="rounded-xl bg-[#FDECEA] p-3 text-xs font-semibold text-[#8C2316]" role="alert">
              تعذّر تحميل بيانات الأشجار. جرّب تحديث الصفحة.
            </p>
          )}

          {treesState === 'ready' && filteredTrees.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 text-center space-y-2">
              <p className="text-xs font-medium text-[var(--color-ink-muted)]">
                لا توجد نقاط مطابقة للتصفية أو البحث الحالي في العينة.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('الكل');
                  setSearchQuery('');
                }}
                className="text-xs font-bold text-[var(--color-primary)] underline underline-offset-4 cursor-pointer"
              >
                إظهار كل النقاط
              </button>
            </div>
          )}

          {/* Tree list */}
          <ul className="space-y-2">
            {filteredTrees.map(tree => {
              const originalIndex = trees.findIndex(t => t.id === tree.id);
              const meta = getTreeDisplayMeta(tree);
              return (
                <li key={tree.id}>
                  <button
                    type="button"
                    aria-pressed={tree.id === selectedTreeId}
                    onClick={e => handleSelectTree(tree, e.currentTarget)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-3 text-start hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-subtle)]/50 cursor-pointer"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--color-subtle)] text-sm font-bold text-[var(--color-primary)]">
                      {formatArNumber(originalIndex + 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <strong className="block truncate text-sm font-bold text-[var(--color-ink)]">
                        {tree.properties.name}
                      </strong>
                      <span className="block truncate text-[11px] text-[var(--color-ink-muted)]">
                        {meta.areaLabel}
                      </span>
                    </div>
                    <Trees className="h-4 w-4 shrink-0 text-[var(--color-sprout)]" />
                  </button>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={startPickingPlanting}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--color-primary)] bg-[var(--color-subtle)]/60 px-4 text-xs font-bold text-[var(--color-primary)] hover:bg-[var(--color-subtle)] cursor-pointer"
          >
            <MapPinPlus className="h-4 w-4" />
            <span>عايز تقترح شجرة جديدة على الرصيف؟ اضغط هنا</span>
          </button>
        </div>
      )}
    </div>
  );
}
