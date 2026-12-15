import { Database, MapPinPlus, Sparkles } from 'lucide-react';
import { formatArNumber } from '@/lib/formatters';
import { useAppStore } from '@/store/useAppStore';
import type { AppPage } from '@/types/domain';

const navLinks: ReadonlyArray<{ id: AppPage; href: string; label: string }> = [
  { id: 'home', href: '#home', label: 'الرئيسية' },
  { id: 'map', href: '#tree-map', label: 'خريطة الأشجار' },
  { id: 'planting', href: '#planting', label: 'شارك في التشجير' },
  { id: 'guide', href: '#species-guide', label: 'دليل الأشجار' },
  { id: 'urban', href: '#urban-guide', label: 'مخططات الشوارع' },
  { id: 'rooftop', href: '#rooftop-guide', label: 'زراعة الأسطح' },
];

export function SiteHeader() {
  const page = useAppStore(s => s.page);
  const pickingMode = useAppStore(s => s.pickingMode);
  const startPickingPlanting = useAppStore(s => s.startPickingPlanting);
  const cancelPicking = useAppStore(s => s.cancelPicking);
  const setLocalDataModalOpen = useAppStore(s => s.setLocalDataModalOpen);

  const savedDraft = useAppStore(s => s.savedDraft);
  const shadeCount = useAppStore(s => s.shadeNeeds.length);
  const pendingCount = useAppStore(s => s.pendingTrees.length);
  const storiesCount = useAppStore(s => s.treeStories.length);
  const careCount = useAppStore(s => s.careLogs.length);
  const totalSaved = (savedDraft ? 1 : 0) + shadeCount + pendingCount + storiesCount + careCount;

  const choosingPlanting = pickingMode === 'planting';
  const isHome = page === 'home';

  return (
    <header
      className={`sticky top-0 z-30 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface)]/95 backdrop-blur-md ${
        isHome ? 'shadow-xs' : ''
      }`}
    >
      <div className="mx-auto flex h-14 md:h-16 max-w-[1360px] items-center justify-between gap-3 px-3 sm:px-6">
        <a href="#home" className="flex items-center gap-2.5 text-decoration-none shrink-0 group">
          <img
            src="./brand/logo-mark.svg"
            width="34"
            height="34"
            alt=""
            className="h-8 w-8 sm:h-9 sm:w-9 transition-transform group-hover:scale-105"
          />
          <div className="leading-tight">
            <strong className="font-display block text-sm sm:text-base font-bold text-[var(--color-primary)]">
              دليل طنطا الأخضر
            </strong>
            <span className="hidden xl:block text-[11px] font-medium text-[var(--color-ink-muted)]">
              للتشجير المستدام للشوارع
            </span>
          </div>
        </a>

        <nav className="hidden lg:flex items-center gap-1" aria-label="التنقل الرئيسي">
          {navLinks.map(link => {
            const active = page === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold whitespace-nowrap ${
                  active
                    ? 'bg-[var(--color-subtle)] text-[var(--color-primary)] shadow-2xs ring-1 ring-[var(--color-primary)]/15'
                    : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-canvas)] hover:text-[var(--color-primary)]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLocalDataModalOpen(true)}
            aria-label={`مساهماتي المحفوظة على الجهاز (${formatArNumber(totalSaved)})`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] px-2.5 sm:px-3 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-subtle)] cursor-pointer"
          >
            <Database className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">مساهماتي</span>
            <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-[var(--color-primary)] px-1.5 text-[11px] font-bold text-white">
              {formatArNumber(totalSaved)}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={choosingPlanting}
            onClick={() => (choosingPlanting ? cancelPicking() : startPickingPlanting())}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 sm:px-4 text-xs sm:text-sm font-bold shadow-xs cursor-pointer ${
              choosingPlanting
                ? 'bg-[var(--color-terracotta)] text-white hover:brightness-95'
                : isHome
                  ? 'bg-[var(--color-sun)] text-[var(--color-ink)] hover:brightness-95'
                  : 'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)]'
            }`}
          >
            {choosingPlanting ? (
              <>
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>إلغاء التحديد</span>
              </>
            ) : (
              <>
                <MapPinPlus className="h-4 w-4 shrink-0" />
                <span>اقترح موقع زراعة</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
