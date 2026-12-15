import { useEffect, useState } from 'react';
import {
  CheckSquare,
  ExternalLink,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { SpeciesMedia } from '@/components/ui/BotanicalArt';
import {
  excludedStreetSpecies,
  matchesSpeciesSearch,
  species,
  sunOptions,
  type Species,
} from '@/data/speciesData';
import { formatArNumber } from '@/lib/formatters';
import { useAppStore } from '@/store/useAppStore';
import { SpeciesCompareMatrix } from './SpeciesCompareTray';

const tierFilterOptions = [
  { id: 'all', label: 'كل الأنواع (٨)' },
  { id: 'audited', label: 'بطاقات مدققة (٤)' },
  { id: 'candidate', label: 'مرشحات قيد التدقيق (٤)' },
] as const;

const sidewalkFilterOptions = [
  { id: 'all', label: 'كل الأرصفة' },
  { id: 'narrow', label: 'رصيف ضيق' },
  { id: 'medium', label: 'رصيف متوسط' },
  { id: 'wide', label: 'محور / جزيرة واسعة' },
] as const;

const rootBadgeStyle: Record<Species['rootSafety'], string> = {
  safe: 'bg-[var(--color-subtle)] text-[var(--color-primary)] border-[var(--color-primary)]/20',
  moderate: 'bg-[var(--color-sun-soft)] text-[var(--color-sun-text)] border-[var(--color-sun)]/30',
  caution: 'bg-[var(--color-terracotta-soft)] text-[var(--color-terracotta-text)] border-[var(--color-terracotta)]/30',
};

export function SpeciesGuidePage() {
  const speciesAnchor = useAppStore(s => s.speciesAnchor);

  const [query, setQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | 'audited' | 'candidate'>('all');
  const [sunFilter, setSunFilter] = useState('الكل');
  const [sidewalkFilter, setSidewalkFilter] = useState<'all' | 'narrow' | 'medium' | 'wide'>('all');
  const [comparisonIds, setComparisonIds] = useState<string[]>([]);

  const selectedSpecies = species.filter(tree => comparisonIds.includes(tree.id));

  function setCompared(id: string, checked: boolean) {
    setComparisonIds(ids =>
      checked ? [...new Set([...ids, id])] : ids.filter(treeId => treeId !== id)
    );
  }

  const filteredSpecies = species.filter(tree => {
    const matchesQ = matchesSpeciesSearch(tree, query);
    const matchesTier = tierFilter === 'all' || tree.tier === tierFilter;
    const matchesS = sunFilter === 'الكل' || tree.sun === sunFilter;
    const matchesSidewalk =
      sidewalkFilter === 'all' || tree.minSidewalkClass === sidewalkFilter;
    return matchesQ && matchesTier && matchesS && matchesSidewalk;
  });

  const isFiltered =
    query.trim() !== '' ||
    tierFilter !== 'all' ||
    sunFilter !== 'الكل' ||
    sidewalkFilter !== 'all';

  function resetFilters() {
    setQuery('');
    setTierFilter('all');
    setSunFilter('الكل');
    setSidewalkFilter('all');
    document.getElementById('species-search-input')?.focus();
  }

  function revealTree(id: string) {
    const tree = species.find(item => item.id === id);
    if (!tree) return;
    if (!matchesSpeciesSearch(tree, query)) setQuery('');
    if (tierFilter !== 'all' && tree.tier !== tierFilter) setTierFilter('all');
    if (sunFilter !== 'الكل' && tree.sun !== sunFilter) setSunFilter('الكل');
    if (sidewalkFilter !== 'all' && tree.minSidewalkClass !== sidewalkFilter) setSidewalkFilter('all');
    requestAnimationFrame(() => {
      document.getElementById(`species-${id}`)?.scrollIntoView({ block: 'start' });
    });
  }

  useEffect(() => {
    if (!speciesAnchor) return;
    if (speciesAnchor === 'species-guide' || speciesAnchor === 'species-comparison') {
      requestAnimationFrame(() => {
        document.getElementById(speciesAnchor)?.scrollIntoView({ block: 'start' });
      });
      return;
    }
    if (speciesAnchor.startsWith('species-')) {
      revealTree(speciesAnchor.slice('species-'.length));
    }
  }, [speciesAnchor]);

  return (
    <section
      id="species-guide"
      className="mx-auto max-w-[1360px] space-y-8 px-3 py-6 sm:px-6 sm:py-8 pb-28 lg:pb-12"
      aria-labelledby="guide-heading"
    >
      {/* Header */}
      <div className="space-y-3 border-s-4 border-s-[var(--color-sun)] ps-4">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-subtle)] px-3 py-1 text-xs font-bold text-[var(--color-primary)]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>دليل علمي مبسط لاختيار أشجار الشوارع في طنطا</span>
        </div>
        <h1 id="guide-heading" className="font-display text-2xl sm:text-4xl font-bold text-[var(--color-primary)]">
          دليل أنواع الأشجار
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--color-ink-muted)]">
          {formatArNumber(species.length)} بطاقات لأنواع شجرية مدروسة لبيئة الدلتا: ٤ بطاقات مدققة بمراجع جامعة فلوريدا وKew وحصر حديقة الأندلس بجامعة طنطا، و٤ مرشحات إضافية قيد التدقيق التكميلي.
        </p>
      </div>

      {/* Scientific Caveat */}
      <div className="rounded-2xl border border-[var(--color-sun)]/40 bg-[var(--color-sun-soft)] p-4 text-xs sm:text-sm leading-relaxed text-[var(--color-sun-text)]">
        <strong>ملاحظة الموثوقية العلمية:</strong> أبعاد النمو بالأمتار محوّلة من مراجع الإرشاد الزراعي بجامعة فلوريدا (١ قدم = ٠٫٣٠٤٨ م) وقد تتغير في شوارع طنطا حسب التربة الطينية والتقليم. كميات الري باللتر ونسب ظل المشاة تحتاج استكمالًا محليًا.
      </div>

      {/* Search & Filters Card */}
      <div
        className="rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 sm:p-5 shadow-xs space-y-4"
        role="search"
        aria-label="بحث وتصفية الأشجار"
      >
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-1.5">
            <label htmlFor="species-search-input" className="block text-xs font-bold text-[var(--color-primary)]">
              البحث بالاسم العربي أو العلمي أو الاستخدام
            </label>
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute start-3 h-4 w-4 text-[var(--color-ink-muted)]" />
              <input
                id="species-search-input"
                type="search"
                dir="auto"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="مثال: خف الجمل، بونسيانا، رصيف ضيق، Delonix..."
                autoComplete="off"
                spellCheck={false}
                className="h-11 w-full rounded-xl border border-[var(--color-border-subtle)] bg-white ps-9 pe-10 text-sm text-[var(--color-ink)]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    document.getElementById('species-search-input')?.focus();
                  }}
                  aria-label="مسح نص البحث"
                  className="absolute end-1 grid h-9 w-9 place-items-center rounded-lg text-[var(--color-ink-muted)] hover:bg-[var(--color-subtle)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="species-sun-select" className="block text-xs font-bold text-[var(--color-primary)]">
              احتياج الشمس الموثق
            </label>
            <select
              id="species-sun-select"
              value={sunFilter}
              onChange={e => setSunFilter(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--color-border-subtle)] bg-white px-3 text-sm text-[var(--color-ink)]"
            >
              {sunOptions.map(option => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Visual Filter Pills */}
        <div className="flex flex-wrap items-center gap-3 border-t border-[var(--color-border-subtle)] pt-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="تصفية حسب التصنيف البحثي">
            {tierFilterOptions.map(opt => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={tierFilter === opt.id}
                onClick={() => setTierFilter(opt.id)}
                className={`min-h-10 rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
                  tierFilter === opt.id
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:border-[var(--color-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="hidden sm:inline h-5 w-px bg-[var(--color-border-subtle)]" />

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="تصفية حسب عرض الرصيف">
            {sidewalkFilterOptions.map(opt => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={sidewalkFilter === opt.id}
                onClick={() => setSidewalkFilter(opt.id)}
                className={`min-h-10 rounded-xl border px-3 text-xs font-semibold cursor-pointer ${
                  sidewalkFilter === opt.id
                    ? 'border-[var(--color-sprout)] bg-[var(--color-sprout)] text-white'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:border-[var(--color-sprout)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border-subtle)] pt-3 text-xs text-[var(--color-ink-muted)]" aria-live="polite">
          <span>
            {filteredSpecies.length === species.length
              ? `عرض جميع الأنواع (${formatArNumber(species.length)})`
              : `يظهر ${formatArNumber(filteredSpecies.length)} من أصل ${formatArNumber(species.length)} أنواع`}
          </span>
          {isFiltered && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-9 items-center gap-1 font-bold text-[var(--color-primary)] underline underline-offset-4 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>إعادة ضبط التصفية</span>
            </button>
          )}
        </div>
      </div>

      {/* Comparison Tray Summary */}
      <section
        className="rounded-2xl border border-[var(--color-border-subtle)] border-s-4 border-s-[var(--color-primary)] bg-[var(--color-surface)] p-4 flex flex-wrap items-center justify-between gap-3"
        aria-labelledby="species-selection"
      >
        <div className="space-y-1">
          <h2 id="species-selection" tabIndex={-1} className="font-display text-sm font-bold text-[var(--color-primary)] flex items-center gap-1.5">
            <CheckSquare className="h-4 w-4" />
            <span>مقارنة الأنواع جنبًا إلى جنب</span>
          </h2>
          <p className="text-xs text-[var(--color-ink-muted)]" role="status">
            {selectedSpecies.length
              ? `عدد الأنواع المختارة للمقارنة: ${formatArNumber(selectedSpecies.length)}`
              : 'علّم على «أضف للمقارنة» في أي بطاقتين أو أكثر عشان تقارنهم في جدول واحد تحت.'}
          </p>
        </div>

        {selectedSpecies.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {selectedSpecies.map(tree => (
              <button
                key={tree.id}
                type="button"
                aria-label={`إزالة ${tree.name} من المقارنة`}
                onClick={() => setCompared(tree.id, false)}
                className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] px-3 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-subtle)] cursor-pointer"
              >
                <span>{tree.name}</span>
                <X className="h-3.5 w-3.5" />
              </button>
            ))}
            <a
              href="#species-comparison"
              className="inline-flex min-h-10 items-center rounded-xl bg-[var(--color-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--color-primary-hover)]"
            >
              افتح جدول المقارنة
            </a>
            <button
              type="button"
              onClick={() => setComparisonIds([])}
              className="min-h-10 rounded-xl border border-[var(--color-border-subtle)] px-3 text-xs font-semibold text-[var(--color-ink-muted)] hover:bg-[var(--color-canvas)] cursor-pointer"
            >
              امسح الكل
            </button>
          </div>
        )}
      </section>

      {/* Species Cards Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {filteredSpecies.length > 0 ? (
          filteredSpecies.map(tree => {
            const compared = comparisonIds.includes(tree.id);
            return (
              <article
                key={tree.id}
                id={`species-${tree.id}`}
                aria-labelledby={`heading-${tree.id}`}
                className="flex flex-col justify-between rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-5 shadow-xs scroll-mt-20 space-y-4"
              >
                <div className="space-y-4">
                  {/* Top Row: Badges & Compare Checkbox */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          tree.tier === 'audited'
                            ? 'bg-[var(--color-subtle)] text-[var(--color-primary)]'
                            : 'bg-[var(--color-civic-soft)] text-[var(--color-civic-text)]'
                        }`}
                      >
                        {tree.tierLabel}
                      </span>
                      <h2 id={`heading-${tree.id}`} className="mt-1.5 font-display text-xl font-bold text-[var(--color-primary)]">
                        {tree.name}
                      </h2>
                      <p className="font-latin text-sm text-[var(--color-ink-muted)]">
                        <bdi lang="la">{tree.scientific}</bdi>
                      </p>
                    </div>

                    <label
                      className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 text-xs font-bold cursor-pointer ${
                        compared
                          ? 'border-[var(--color-primary)] bg-[var(--color-subtle)] text-[var(--color-primary)]'
                          : 'border-[var(--color-border-subtle)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:border-[var(--color-primary)]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={compared}
                        onChange={e => setCompared(tree.id, e.currentTarget.checked)}
                        className="h-4 w-4 accent-[var(--color-primary)]"
                      />
                      <span>أضف للمقارنة</span>
                    </label>
                  </div>

                  {/* Media */}
                  <SpeciesMedia tree={tree} />

                  {/* Plain Arabic Citizen Summary */}
                  <div className="rounded-2xl bg-[var(--color-canvas)] p-3.5 space-y-2 border border-[var(--color-border-subtle)]">
                    <p className="text-sm font-semibold text-[var(--color-ink)] leading-relaxed">
                      {tree.quickTakeaway}
                    </p>
                    <p className="text-xs text-[var(--color-primary)] font-medium">
                      <strong>المكان الأنسب:</strong> {tree.bestForPlain}
                    </p>
                  </div>

                  {/* Visual Quick-Scan Chips */}
                  <div className="flex flex-wrap gap-2 text-xs font-semibold">
                    <span className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 ${rootBadgeStyle[tree.rootSafety]}`}>
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>{tree.rootSafetyLabel}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-2.5 py-1 text-[var(--color-ink)]">
                      <Sun className="h-3.5 w-3.5 text-[var(--color-sun)]" />
                      <span>{tree.sun}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-2.5 py-1 text-[var(--color-ink)]">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: tree.flowerHex }}
                      />
                      <span>{tree.flowerColorLabel}</span>
                    </span>
                  </div>

                  {/* Key Dimensions */}
                  <dl className="grid grid-cols-3 gap-2 rounded-2xl bg-[var(--color-subtle)]/70 p-3 text-xs">
                    <div>
                      <dt className="text-[var(--color-ink-muted)]">الارتفاع</dt>
                      <dd className="mt-0.5 font-bold text-[var(--color-ink)]">{tree.height}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--color-ink-muted)]">عرض التاج</dt>
                      <dd className="mt-0.5 font-bold text-[var(--color-ink)]">{tree.crown}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--color-ink-muted)]">شريط الزراعة</dt>
                      <dd className="mt-0.5 font-bold text-[var(--color-ink)]">{tree.minStripMetersLabel}</dd>
                    </div>
                  </dl>

                  {/* Care & Risk Details */}
                  <div className="space-y-2 text-xs leading-relaxed">
                    <p>
                      <strong className="text-[var(--color-primary)]">الفائدة:</strong>{' '}
                      <span className="text-[var(--color-ink-muted)]">{tree.benefit}</span>
                    </p>
                    <p>
                      <strong className="text-[var(--color-primary)]">التربة والري:</strong>{' '}
                      <span className="text-[var(--color-ink-muted)]">
                        {tree.soil} {tree.water}
                      </span>
                    </p>
                    <p>
                      <strong className="text-[var(--color-terracotta-text)]">المخاطر والصيانة:</strong>{' '}
                      <span className="text-[var(--color-ink-muted)]">{tree.risk}</span>
                    </p>
                  </div>

                  {/* Expandable Scientific Traceability */}
                  <details className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] p-3.5 text-xs">
                    <summary className="cursor-pointer font-bold text-[var(--color-primary)]">
                      الدليل المحلي بجامعة طنطا والبيانات الناقصة والمصادر
                    </summary>
                    <div className="mt-3 space-y-2 leading-relaxed text-[var(--color-ink-muted)]">
                      <p>
                        <strong className="text-[var(--color-ink)]">الدليل المحلي:</strong> {tree.local}
                      </p>
                      <p>
                        <strong className="text-[var(--color-ink)]">أين ندرس زراعتها:</strong> {tree.study}
                      </p>
                      <p>
                        <strong className="text-[var(--color-ink)]">بيانات تحتاج استكمالًا:</strong> {tree.missing}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-2">
                        {tree.sources.map(src => (
                          <a
                            key={src.label}
                            href={src.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--color-primary)] hover:bg-[var(--color-subtle)]"
                          >
                            <span>{src.label}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  </details>
                </div>
              </article>
            );
          })
        ) : (
          <div className="md:col-span-2 rounded-3xl border-2 border-dashed border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-10 text-center space-y-3">
            <h3 className="font-display text-lg font-bold text-[var(--color-primary)]">لا توجد نتائج مطابقة</h3>
            <p className="text-sm text-[var(--color-ink-muted)]">
              لم يتم العثور على أي شجرة تطابق بحثك أو التصفيات المحددة حاليًا.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-bold text-white hover:bg-[var(--color-primary-hover)] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>إعادة ضبط البحث والتصفية</span>
            </button>
          </div>
        )}
      </div>

      {/* Excluded Street Species Section */}
      <section className="space-y-4 pt-4" aria-labelledby="excluded-species-heading">
        <div className="space-y-1">
          <h2 id="excluded-species-heading" className="font-display text-xl sm:text-2xl font-bold text-[var(--color-terracotta-text)] flex items-center gap-2">
            <ShieldAlert className="h-5 w-5" />
            <span>قائمة الاستبعاد: أشجار لا تُزرع في شوارع طنطا</span>
          </h2>
          <p className="text-sm text-[var(--color-ink-muted)]">
            استبعاد مبرر علميًا وفق الدليل الاسترشادي لوزارة البيئة (٢٠٢٥) وأبحاث جامعة طنطا لحماية البنية التحتية وصحة السكان.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {excludedStreetSpecies.map(item => (
            <article
              key={item.id}
              className="rounded-2xl border border-[var(--color-terracotta)]/30 border-s-4 border-s-[var(--color-terracotta)] bg-[var(--color-surface)] p-5 space-y-2.5"
            >
              <h3 className="font-display text-base font-bold text-[var(--color-terracotta-text)]">
                {item.title}
              </h3>
              <p className="text-sm font-bold text-[var(--color-ink)]">{item.examples}</p>
              <p className="font-latin text-xs text-[var(--color-ink-muted)]">
                <bdi lang="la">{item.scientificExamples}</bdi>
              </p>
              <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">{item.whyExcluded}</p>
              <p className="rounded-xl bg-[var(--color-canvas)] p-2.5 text-xs text-[var(--color-primary)]">
                <strong>البديل المسموح:</strong> {item.safeAlternative}
              </p>
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)] underline underline-offset-4"
              >
                <span>{item.sourceLabel}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* Comparison Matrix */}
      <section className="space-y-4 pt-4" aria-labelledby="species-comparison">
        <h2 id="species-comparison" className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]">
          {selectedSpecies.length ? 'جدول مقارنة الأنواع المختارة' : 'نظرة مقارنة سريعة على الأنواع'}
        </h2>

        {selectedSpecies.length > 0 ? (
          <SpeciesCompareMatrix trees={selectedSpecies} onOpen={revealTree} />
        ) : (
          <div
            className="overflow-x-auto rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] shadow-xs"
            role="region"
            aria-label="جدول مقارنة أنواع الأشجار"
            tabIndex={0}
          >
            <table className="w-full min-w-[600px] border-collapse text-start text-xs sm:text-sm">
              <caption className="px-4 py-3 text-start text-xs font-medium text-[var(--color-ink-muted)]">
                مقارنة أولية من البطاقات ومصادرها — علّم على «أضف للمقارنة» في أي بطاقات لمقارنة تفصيلية
              </caption>
              <thead className="bg-[var(--color-subtle)] text-[var(--color-primary)]">
                <tr>
                  <th scope="col" className="p-3.5 text-start font-bold">النوع</th>
                  <th scope="col" className="p-3.5 text-start font-bold">الشمس</th>
                  <th scope="col" className="p-3.5 text-start font-bold">عرض التاج</th>
                  <th scope="col" className="p-3.5 text-start font-bold">الرصيف المناسب</th>
                  <th scope="col" className="p-3.5 text-start font-bold">الدليل المحلي</th>
                </tr>
              </thead>
              <tbody>
                {filteredSpecies.map(tree => (
                  <tr key={tree.id} className="border-t border-[var(--color-border-subtle)]">
                    <th scope="row" className="p-3.5 text-start font-bold">
                      <a
                        href={`#species-${tree.id}`}
                        className="text-[var(--color-primary)] underline underline-offset-4"
                      >
                        {tree.name}
                      </a>
                    </th>
                    <td className="p-3.5 text-[var(--color-ink-muted)]">{tree.sun}</td>
                    <td className="p-3.5 text-[var(--color-ink-muted)]">{tree.crown}</td>
                    <td className="p-3.5 text-[var(--color-ink-muted)]">{tree.minStripMetersLabel}</td>
                    <td className="p-3.5 text-[var(--color-ink-muted)]">{tree.evidence}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  );
}
