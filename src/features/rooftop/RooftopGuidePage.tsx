import { useRef, useState, type FormEvent } from 'react';
import { AlertTriangle, ExternalLink, RotateCcw, Sprout, Sun } from 'lucide-react';
import {
  matchRooftopPlants,
  rooftopCarePillars,
  rooftopPlants,
  rooftopPresets,
  rooftopSources,
  validateRooftopInputs,
  type RooftopPlantMatch,
} from '@/data/rooftopData';
import { formatArDecimal, formatArNumber } from '@/lib/formatters';

interface SubmittedQuery {
  areaSqm: number;
  sunHours: number;
  matches: RooftopPlantMatch[];
}

export function RooftopGuidePage() {
  const [areaInput, setAreaInput] = useState('');
  const [sunInput, setSunInput] = useState('');
  const [areaError, setAreaError] = useState('');
  const [sunError, setSunError] = useState('');
  const [submitted, setSubmitted] = useState<SubmittedQuery | null>(null);

  const areaRef = useRef<HTMLInputElement>(null);
  const sunRef = useRef<HTMLInputElement>(null);
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);

  function applyPreset(area: string, sun: string) {
    setAreaInput(area);
    setSunInput(sun);
    setAreaError('');
    setSunError('');
    const result = validateRooftopInputs(area, sun);
    if (result.ok) {
      setSubmitted({
        areaSqm: result.areaSqm,
        sunHours: result.sunHours,
        matches: matchRooftopPlants(result.areaSqm, result.sunHours),
      });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateRooftopInputs(areaInput, sunInput);
    if (!result.ok) {
      setAreaError(result.areaError);
      setSunError(result.sunError);
      setSubmitted(null);
      if (result.areaError) areaRef.current?.focus();
      else if (result.sunError) sunRef.current?.focus();
      return;
    }

    setAreaError('');
    setSunError('');
    const matches = matchRooftopPlants(result.areaSqm, result.sunHours);
    setSubmitted({
      areaSqm: result.areaSqm,
      sunHours: result.sunHours,
      matches,
    });
    requestAnimationFrame(() => {
      resultsHeadingRef.current?.focus({ preventScroll: true });
    });
  }

  function handleReset() {
    setAreaInput('');
    setSunInput('');
    setAreaError('');
    setSunError('');
    setSubmitted(null);
    areaRef.current?.focus();
  }

  return (
    <section
      id="rooftop-guide"
      className="mx-auto max-w-[1360px] space-y-8 px-3 py-6 sm:px-6 sm:py-8 pb-28 lg:pb-12"
      aria-labelledby="rooftop-heading"
    >
      {/* Header */}
      <div className="space-y-3 border-s-4 border-s-[var(--color-sprout)] ps-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-subtle)] px-3 py-1 text-xs font-bold text-[var(--color-primary)]">
          <Sprout className="h-3.5 w-3.5" />
          <span>زراعة الأسطح والشرفات في أوعية خفيفة</span>
        </span>
        <h1 id="rooftop-heading" tabIndex={-1} className="font-display text-2xl sm:text-4xl font-bold text-[var(--color-primary)]">
          دليل زراعة الأسطح
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--color-ink-muted)]">
          دليل مستقل لاختيار نباتات الأوعية على السطح أو البلكونة حسب المساحة المتاحة للزراعة وساعات الشمس المباشرة ({formatArNumber(rooftopPlants.length)} أنواع مرجعية أولية).
        </p>
      </div>

      {/* Prominent Structural Load Safety Warning */}
      <section
        className="rounded-3xl border border-[var(--color-terracotta)]/35 border-s-4 border-s-[var(--color-terracotta)] bg-[var(--color-sun-soft)] p-5 text-[var(--color-sun-text)] space-y-2"
        aria-labelledby="rooftop-load-heading"
      >
        <h2 id="rooftop-load-heading" className="font-display text-base sm:text-lg font-bold flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-[var(--color-terracotta)] shrink-0" />
          <span>تنبيه مهم عن سلامة السطح والأحمال الإنشائية</span>
        </h2>
        <p className="text-xs sm:text-sm leading-relaxed">
          لا يمكن استنتاج الحمل الإنشائي الآمن للسطح من المساحة بالمتر المربع. قبل وضع أي أوعية أو أحواض، لازم التأكد من سلامة السطح الإنشائية وقدرته على تحمّل وزن الأوعية المشبعة بالماء، ومراجعة العزل المائي وتصريف السطح مع مهندس مختص أو الجهة المسؤولة.
        </p>
        <p className="text-xs opacity-90">
          المساحات بالمتر المربع لكل نبتة هنا هي تقديرات أولية لموضع الحوض وحده، وأداء الأصناف ومعدل الري في صيف ورياح طنطا يحتاجان تجربة ومتابعة محلية على السطح نفسه.
        </p>
      </section>

      {/* Interactive Rooftop Planner */}
      <section
        className="rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-xs space-y-5"
        aria-labelledby="rooftop-filter-heading"
      >
        <div className="space-y-1">
          <h2 id="rooftop-filter-heading" className="font-display text-lg sm:text-xl font-bold text-[var(--color-primary)]">
            أدخل معطيات السطح أو اختار مثالًا سريعًا
          </h2>
          <p className="text-xs text-[var(--color-ink-muted)]">
            اختار مساحة قريبة من مساحتك أو اكتب الأرقام مباشرة لترشيح النباتات المناسبة.
          </p>
        </div>

        {/* Presets */}
        <div className="grid gap-2.5 sm:grid-cols-3">
          {rooftopPresets.map(preset => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.area, preset.sun)}
              className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] p-3 text-start hover:border-[var(--color-primary)] hover:bg-[var(--color-subtle)]/50 cursor-pointer"
            >
              <strong className="block text-xs sm:text-sm font-bold text-[var(--color-primary)]">
                {preset.label}
              </strong>
              <span className="mt-0.5 block text-[11px] text-[var(--color-ink-muted)]">{preset.subtitle}</span>
            </button>
          ))}
        </div>

        <form className="space-y-4 border-t border-[var(--color-border-subtle)] pt-4" onSubmit={handleSubmit} noValidate>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="rooftop-area" className="block text-sm font-bold text-[var(--color-primary)]">
                المساحة القابلة للزراعة (م²)
              </label>
              <p id="rooftop-area-help" className="text-xs text-[var(--color-ink-muted)]">
                أدخل مساحة الأوعية المتاحة بالمتر المربع (مثال: ٠٫٥ أو ٢٫٥). هذا الإدخال لا يحدّد الحمولة الآمنة للسطح.
              </p>
              <input
                ref={areaRef}
                id="rooftop-area"
                name="usableArea"
                type="number"
                inputMode="decimal"
                min="0.1"
                max="2000"
                step="0.1"
                value={areaInput}
                onChange={e => {
                  setAreaInput(e.currentTarget.value);
                  setSubmitted(null);
                  if (areaError) setAreaError('');
                }}
                aria-invalid={Boolean(areaError)}
                aria-describedby={areaError ? 'rooftop-area-help rooftop-area-error' : 'rooftop-area-help'}
                className="h-11 w-full rounded-xl border border-[var(--color-border-subtle)] bg-white px-3 text-sm text-[var(--color-ink)]"
              />
              {areaError && (
                <p id="rooftop-area-error" className="text-xs font-bold text-[#9E2A1B]" role="alert">
                  {areaError}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="rooftop-sun" className="block text-sm font-bold text-[var(--color-primary)]">
                ساعات الشمس المباشرة يوميًا
              </label>
              <p id="rooftop-sun-help" className="text-xs text-[var(--color-ink-muted)]">
                عدد ساعات الشمس المباشرة التي تصل لمكان الأوعية (من ٠ إلى ١٤ ساعة).
              </p>
              <input
                ref={sunRef}
                id="rooftop-sun"
                name="sunHours"
                type="number"
                inputMode="decimal"
                min="0"
                max="14"
                step="0.5"
                value={sunInput}
                onChange={e => {
                  setSunInput(e.currentTarget.value);
                  setSubmitted(null);
                  if (sunError) setSunError('');
                }}
                aria-invalid={Boolean(sunError)}
                aria-describedby={sunError ? 'rooftop-sun-help rooftop-sun-error' : 'rooftop-sun-help'}
                className="h-11 w-full rounded-xl border border-[var(--color-border-subtle)] bg-white px-3 text-sm text-[var(--color-ink)]"
              />
              {sunError && (
                <p id="rooftop-sun-error" className="text-xs font-bold text-[#9E2A1B]" role="alert">
                  {sunError}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-bold text-white hover:bg-[var(--color-primary-hover)] cursor-pointer"
            >
              <Sun className="h-4 w-4 text-[var(--color-sun)]" />
              <span>اعرض النباتات المناسبة</span>
            </button>
            {(areaInput || sunInput || submitted) && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] px-4 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-subtle)] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>إعادة ضبط المدخلات</span>
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Results */}
      <section className="space-y-4" aria-live="polite">
        <h2
          id="rooftop-results-heading"
          ref={resultsHeadingRef}
          tabIndex={-1}
          className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]"
        >
          {submitted
            ? `نتائج الترشيح المبدئي (${formatArNumber(submitted.matches.length)} من ${formatArNumber(rooftopPlants.length)})`
            : 'النباتات المرجعية للأسطح'}
        </h2>

        {!submitted ? (
          <p className="text-sm text-[var(--color-ink-muted)]">
            أدخل المساحة وساعات الشمس المباشرة بالأعلى أو اختار أحد الأمثلة السريعة لمعرفة الأنواع المتوافقة وسبب ترشيح كل نوع.
          </p>
        ) : submitted.matches.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-8 text-center space-y-3" role="status">
            <h3 className="font-display text-lg font-bold text-[var(--color-primary)]">
              لا توجد نباتات مناسبة في هذا الدليل للمعطيات المدخلة
            </h3>
            <p className="mx-auto max-w-2xl text-sm text-[var(--color-ink-muted)] leading-relaxed">
              بإضاءة {formatArDecimal(submitted.sunHours, 2)} ساعة شمس ومساحة {formatArDecimal(submitted.areaSqm, 2)} م²، لا يتوافق أي من الأنواع المرجعية الحالية (أقل حد موثق هنا هو ٤ ساعات شمس مباشرة و٠٫٢ م² لوعاء ضحل مستقر).
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-5 text-sm font-bold text-white cursor-pointer"
            >
              جرّب قياسات أخرى
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {submitted.matches.map(({ plant, reason }) => (
              <article
                key={plant.id}
                aria-labelledby={`rooftop-plant-${plant.id}`}
                className="rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-[var(--color-subtle)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-primary)]">
                        {plant.category}
                      </span>
                      <span className="rounded-full bg-[var(--color-sun-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-sun-text)]">
                        مناسب مبدئيًا
                      </span>
                    </div>
                    <h3 id={`rooftop-plant-${plant.id}`} className="mt-1.5 font-display text-lg font-bold text-[var(--color-primary)]">
                      {plant.name}
                    </h3>
                    <p className="font-latin text-xs text-[var(--color-ink-muted)]">
                      <bdi lang="la">{plant.scientific}</bdi>
                    </p>
                  </div>
                  <span className="rounded-xl bg-[var(--color-canvas)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-ink)] border border-[var(--color-border-subtle)]">
                    أنسب وقت بطنطا: {plant.bestSeasonTanta}
                  </span>
                </div>

                <p className="rounded-2xl bg-[var(--color-subtle)] p-3 text-xs font-semibold leading-relaxed text-[var(--color-primary)]">
                  {reason}
                </p>

                <dl className="grid gap-2 rounded-2xl bg-[var(--color-canvas)] p-3 text-xs border border-[var(--color-border-subtle)]">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[var(--color-ink-muted)]">احتياج الشمس</dt>
                    <dd className="font-bold text-end">{plant.sunLabel}</dd>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-[var(--color-border-subtle)] pt-1.5">
                    <dt className="text-[var(--color-ink-muted)]">مساحة الوعاء التقديرية</dt>
                    <dd className="font-bold text-end">{formatArDecimal(plant.minAreaSqm, 2)} م²</dd>
                  </div>
                  <div className="flex justify-between gap-2 border-t border-[var(--color-border-subtle)] pt-1.5">
                    <dt className="text-[var(--color-ink-muted)]">حجم الوعاء المطلوب</dt>
                    <dd className="font-bold text-end">{plant.containerSize}</dd>
                  </div>
                </dl>

                <div className="space-y-1.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                  <p><strong className="text-[var(--color-ink)]">الصرف:</strong> {plant.drainage}</p>
                  <p><strong className="text-[var(--color-ink)]">بيئة الزراعة:</strong> {plant.medium}</p>
                  <p><strong className="text-[var(--color-ink)]">الري:</strong> {plant.watering}</p>
                  <p><strong className="text-[var(--color-ink)]">الرياح:</strong> {plant.wind}</p>
                  <p><strong className="text-[var(--color-ink)]">الرعاية الموسمية:</strong> {plant.seasonal}</p>
                  <p><strong className="text-[var(--color-primary)]">ملاحظة طنطا:</strong> {plant.localNote}</p>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {plant.sourceIds.map(sourceId => {
                    const source = rooftopSources[sourceId];
                    return source ? (
                      <a
                        key={source.id}
                        href={source.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--color-primary)] hover:bg-[var(--color-subtle)]"
                      >
                        <span>{source.label}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ) : null;
                  })}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Care Pillars */}
      <section className="space-y-4 pt-2" aria-labelledby="rooftop-pillars-heading">
        <h2 id="rooftop-pillars-heading" className="font-display text-xl font-bold text-[var(--color-primary)]">
          أساسيات تجهيز أوعية السطح
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooftopCarePillars.map(pillar => (
            <article
              key={pillar.id}
              className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 space-y-1.5"
            >
              <h3 className="font-display text-sm sm:text-base font-bold text-[var(--color-primary)]">
                {pillar.title}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">{pillar.detail}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Sources Footer */}
      <section className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-5 space-y-2.5" aria-labelledby="rooftop-sources-heading">
        <h2 id="rooftop-sources-heading" className="font-display text-base font-bold text-[var(--color-primary)]">
          المصادر البستانية الأولية
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2 text-xs">
          {Object.values(rooftopSources).map(source => (
            <li key={source.id}>
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary)] hover:underline underline-offset-4"
              >
                <span>{source.label}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}
