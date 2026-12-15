import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle2, Compass, MapPin, RotateCcw, Save, Sun, Trash2, AlertTriangle } from 'lucide-react';
import { StreetCrossSection } from '@/components/map/StreetCrossSection';
import {
  compassPresets,
  conditions,
  evaluateSpeciesForSite,
  fields,
  measurement,
  metersPerFloor,
  sidewalkMessage,
  streetPresets,
  type SurveyKey,
  type SurveyValues,
} from '@/data/plantingData';
import { species } from '@/data/speciesData';
import { formatArDateTime, formatArDecimal, formatCoords } from '@/lib/formatters';
import { computeCanyonMetrics, estimateSolarAccess } from '@/lib/solarAccess';
import { useAppStore } from '@/store/useAppStore';

export function PlantTreeWizard() {
  const plantingLocation = useAppStore(s => s.plantingLocation);
  const values = useAppStore(s => s.surveyValues);
  const savedDraft = useAppStore(s => s.savedDraft);
  const draftNotice = useAppStore(s => s.draftNotice);
  const surveyVersion = useAppStore(s => s.surveyVersion);
  const pickingMode = useAppStore(s => s.pickingMode);

  const startPickingPlanting = useAppStore(s => s.startPickingPlanting);
  const cancelPicking = useAppStore(s => s.cancelPicking);
  const clearPlantingPoint = useAppStore(s => s.clearPlantingPoint);
  const updateSurveyValues = useAppStore(s => s.updateSurveyValues);
  const savePlantingDraft = useAppStore(s => s.savePlantingDraft);
  const restorePlantingDraft = useAppStore(s => s.restorePlantingDraft);
  const removePlantingDraft = useAppStore(s => s.removePlantingDraft);

  const [review, setReview] = useState<SurveyValues | null>(null);
  const sidewalkInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setReview(null);
  }, [surveyVersion]);

  const error = sidewalkMessage(values);
  useEffect(() => {
    sidewalkInput.current?.setCustomValidity(error);
  }, [error]);

  const choosing = pickingMode === 'planting';

  function updateField(key: SurveyKey, value: string) {
    updateSurveyValues({ ...values, [key]: value });
    setReview(null);
  }

  function applyPreset(presetValues: Partial<SurveyValues>) {
    updateSurveyValues({ ...values, ...presetValues });
    setReview(null);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (button?.value === 'save') savePlantingDraft();
    else setReview(values);
  }

  const streetNum = measurement(values.street);
  const sidewalkNum = measurement(values.sidewalk);
  const nearNum = measurement(values.nearBuilding);
  const oppositeNum = measurement(values.oppositeBuilding);
  const directionNum = measurement(values.direction);

  // Live or reviewed assessment calculation
  const assessmentData = review ?? values;
  const aStreet = measurement(assessmentData.street);
  const aSidewalk = measurement(assessmentData.sidewalk);
  const aNear = measurement(assessmentData.nearBuilding);
  const aOpposite = measurement(assessmentData.oppositeBuilding);
  const aDirection = measurement(assessmentData.direction);

  const canyon =
    aStreet !== null && aNear !== null && aOpposite !== null
      ? computeCanyonMetrics(aStreet, aNear, aOpposite, metersPerFloor)
      : null;

  const sun =
    plantingLocation &&
    aStreet !== null &&
    aSidewalk !== null &&
    aSidewalk > 0 &&
    aSidewalk < aStreet &&
    aNear !== null &&
    aOpposite !== null &&
    aDirection !== null
      ? estimateSolarAccess(
          plantingLocation[1],
          plantingLocation[0],
          aStreet,
          aSidewalk / 2,
          aNear * metersPerFloor,
          aOpposite * metersPerFloor,
          aDirection
        )
      : null;

  function formatRange([min, max]: [number, number]) {
    const low = formatArDecimal(min, 1);
    const high = formatArDecimal(max, 1);
    return low === high ? low : `${low}–${high}`;
  }

  const siteIssue =
    assessmentData.irrigation === 'غير متاح' ||
    assessmentData.clearance === 'فيه عوائق معروفة' ||
    assessmentData.drainage === 'بطيء' ||
    assessmentData.drainage === 'المياه بتتجمع';

  const siteMatches =
    sun && aSidewalk !== null ? evaluateSpeciesForSite(species, sun, aSidewalk, assessmentData) : [];

  return (
    <section className="space-y-4" aria-labelledby="plant-child-heading">
      <div className="space-y-1">
        <h2 id="plant-child-heading" tabIndex={-1} className="font-display text-lg font-bold text-[var(--color-primary)]">
          ازرع شجرة
        </h2>
        <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
          حدّد مكان الزراعة على الرصيف، واختار وصف الشارع أو اكتب القياسات التقريبية عشان نحسب الشمس ونشوف أنسب الأنواع.
        </p>
      </div>

      {/* Saved Draft Box */}
      <section
        className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-3.5 space-y-2"
        aria-labelledby="draft-heading"
      >
        <h3 id="draft-heading" className="font-display text-sm font-bold text-[var(--color-primary)]">
          مسودة الزراعة على الجهاز
        </h3>
        <p className="text-xs text-[var(--color-ink-muted)]">
          تقدر تحفظ مسودة واحدة بإحداثياتها وقياساتها على المتصفح ده وترجع لها بعدين.
        </p>
        {savedDraft && (
          <div className="space-y-2 pt-1">
            <p className="text-xs font-medium text-[var(--color-ink)]">
              آخر حفظ: <time dateTime={savedDraft.updatedAt}>{formatArDateTime(savedDraft.updatedAt)}</time>
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={restorePlantingDraft}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[var(--color-subtle)] px-3 text-xs font-bold text-[var(--color-primary)] hover:bg-[#dce8dc] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>استرجع المسودة</span>
              </button>
              <button
                type="button"
                onClick={removePlantingDraft}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--color-border-subtle)] px-3 text-xs font-semibold text-[var(--color-terracotta-text)] hover:bg-[var(--color-terracotta-soft)] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>امسح المسودة المحفوظة</span>
              </button>
            </div>
          </div>
        )}
        {draftNotice && (
          <p className="rounded-xl bg-[var(--color-subtle)] px-3 py-2 text-xs font-semibold text-[var(--color-primary)]" role="status">
            {draftNotice}
          </p>
        )}
      </section>

      {/* Step 1: Pick Point on Map */}
      <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[var(--color-primary)]">١. تحديد النقطة على خريطة طنطا</span>
          {plantingLocation && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-subtle)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-primary)]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>تم اختيار النقطة</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={choosing}
            onClick={startPickingPlanting}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-3 text-xs font-bold text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-60 cursor-pointer"
          >
            <MapPin className="h-4 w-4" />
            <span>{plantingLocation ? 'غيّر الموقع على الخريطة' : 'اقترح موقع زراعة على الخريطة'}</span>
          </button>

          {(choosing || plantingLocation) && (
            <button
              type="button"
              onClick={() => (choosing ? cancelPicking() : clearPlantingPoint())}
              className="inline-flex min-h-11 items-center rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] px-3 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-subtle)] cursor-pointer"
            >
              {choosing ? 'إلغاء الاختيار' : 'إلغاء النقطة'}
            </button>
          )}
        </div>

        <div aria-live="polite" className="text-xs">
          {choosing && (
            <p className="rounded-xl bg-[var(--color-sun-soft)] px-3 py-2 font-medium text-[var(--color-sun-text)]">
              اضغط على المكان اللي تقترحه على الخريطة أو حرّك الخريطة واختار مركزها.
            </p>
          )}
          {!choosing && plantingLocation && (
            <p className="text-[var(--color-ink-muted)]">
              نقطة قيد الدراسة: <bdi dir="ltr" className="font-bold text-[var(--color-ink)]">{formatCoords(plantingLocation)}</bdi>
            </p>
          )}
        </div>
      </div>

      {/* Step 2: Survey & Live Diagram */}
      {plantingLocation && (
        <div className="space-y-4">
          <StreetCrossSection
            streetWidth={streetNum}
            sidewalkWidth={sidewalkNum}
            nearFloors={nearNum}
            oppositeFloors={oppositeNum}
            bearing={directionNum}
          />

          <form onSubmit={submit} className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 space-y-4">
            <div className="space-y-2">
              <h3 className="font-display text-sm font-bold text-[var(--color-primary)]">
                ٢. بيانات مكان الزراعة (تقديرية تكفي)
              </h3>
              <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
                مش لازم شريط قياس دقيق في البداية — تقدر تبدأ بنموذج جاهز يشبه شارعك وتعدّل عليه براحتك.
              </p>

              {/* Non-Engineer Quick Presets */}
              <div className="space-y-1.5 pt-1">
                <span className="block text-[11px] font-bold text-[var(--color-ink-muted)]">
                  نماذج سريعة لشوارع طنطا (للتجربة الفورية):
                </span>
                <div className="grid gap-1.5">
                  {streetPresets.map(preset => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset.values)}
                      className="flex flex-col rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] px-3 py-2 text-start hover:border-[var(--color-primary)] hover:bg-[var(--color-subtle)]/60 cursor-pointer"
                    >
                      <span className="text-xs font-bold text-[var(--color-primary)]">{preset.label}</span>
                      <span className="text-[11px] text-[var(--color-ink-muted)]">{preset.subtitle}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <fieldset className="space-y-3 border-t border-[var(--color-border-subtle)] pt-3">
              <legend className="sr-only">قياسات الشارع والأدوار</legend>
              <p id="building-height-help" className="text-[11px] text-[var(--color-ink-muted)]">
                احسب الدور الأرضي ضمن الأدوار (الارتفاع يُقدّر على أساس ٣ أمتار للدور، ولو مفيش مبنى اكتب ٠).
              </p>

              <div className="grid gap-3">
                {fields.map(field => {
                  const isDirection = field.key === 'direction';
                  const isSidewalk = field.key === 'sidewalk';
                  return (
                    <div key={field.key} className="space-y-1.5">
                      <label htmlFor={`survey-${field.key}`} className="flex items-center justify-between text-xs font-semibold text-[var(--color-ink)]">
                        <span>{field.label}</span>
                        <span className="text-[var(--color-ink-muted)]">({field.unit})</span>
                      </label>

                      {isDirection && (
                        <div className="grid grid-cols-2 gap-1.5 pb-1">
                          {compassPresets.map(preset => (
                            <button
                              key={preset.angle}
                              type="button"
                              aria-pressed={values.direction === preset.angle}
                              onClick={() => updateField('direction', preset.angle)}
                              className={`inline-flex min-h-9 items-center justify-center gap-1 rounded-lg border px-2 text-[11px] font-semibold cursor-pointer ${
                                values.direction === preset.angle
                                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                                  : 'border-[var(--color-border-subtle)] bg-[var(--color-canvas)] text-[var(--color-ink-muted)] hover:border-[var(--color-primary)]'
                              }`}
                            >
                              <Compass className="h-3 w-3 shrink-0" />
                              <span>{preset.label}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      <input
                        ref={isSidewalk ? sidewalkInput : undefined}
                        id={`survey-${field.key}`}
                        name={field.key}
                        type="number"
                        inputMode={'floors' in field ? 'numeric' : 'decimal'}
                        min={field.min}
                        max={'max' in field ? field.max : undefined}
                        step={'floors' in field ? 1 : 0.1}
                        value={values[field.key]}
                        onChange={e => updateField(field.key, e.currentTarget.value)}
                        aria-invalid={isSidewalk && Boolean(error)}
                        aria-describedby={
                          'floors' in field
                            ? 'building-height-help'
                            : isDirection
                              ? 'street-direction-help'
                              : isSidewalk && error
                                ? 'sidewalk-error'
                                : undefined
                        }
                        className="h-11 w-full rounded-xl border border-[var(--color-border-subtle)] bg-white px-3 text-sm text-[var(--color-ink)]"
                      />
                    </div>
                  );
                })}
              </div>

              <p id="street-direction-help" className="text-[11px] text-[var(--color-ink-muted)]">
                ٠° لمحور شمال–جنوب و٩٠° لمحور شرق–غرب.
              </p>

              {error && (
                <p id="sidewalk-error" role="alert" className="text-xs font-bold text-[#9E2A1B]">
                  {error}
                </p>
              )}

              <details className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] p-3">
                <summary className="cursor-pointer text-xs font-bold text-[var(--color-primary)]">
                  تفاصيل اختيارية عن التربة والصرف والري والعوائق
                </summary>
                <div className="mt-3 space-y-2.5">
                  {conditions.map(condition => (
                    <label key={condition.key} className="block space-y-1 text-xs font-semibold text-[var(--color-ink)]">
                      <span>{condition.label}</span>
                      <select
                        name={condition.key}
                        value={values[condition.key]}
                        onChange={e => updateField(condition.key, e.currentTarget.value)}
                        className="h-11 w-full rounded-xl border border-[var(--color-border-subtle)] bg-white px-2.5 text-xs text-[var(--color-ink)]"
                      >
                        <option value="">مش متأكد</option>
                        {condition.options.map(option => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              </details>
            </fieldset>

            <div className="grid gap-2 sm:grid-cols-2">
              <button
                type="submit"
                value="review"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--color-primary)] bg-[var(--color-subtle)] px-3 text-xs font-bold text-[var(--color-primary)] hover:bg-[#dce8dc] cursor-pointer"
              >
                <Sun className="h-4 w-4" />
                <span>راجع بيانات الموقع</span>
              </button>
              <button
                type="submit"
                value="save"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-3 text-xs font-bold text-white hover:bg-[var(--color-primary-hover)] cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>احفظ المسودة على الجهاز</span>
              </button>
            </div>
          </form>

          {/* Live / Reviewed Solar & Species Assessment */}
          <div aria-live="polite">
            <section
              className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 space-y-4"
              aria-label="مؤشرات الشمس والترشيح"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-[var(--color-primary)] flex items-center gap-1.5">
                  <Sun className="h-4 w-4 text-[var(--color-sun)]" />
                  <span>{review ? 'ملخص المراجعة ومؤشرات الشمس' : 'المعاينة المباشرة للشمس والأنواع'}</span>
                </h3>
              </div>

              {sun ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-[var(--color-sun-soft)] p-3">
                      <span className="block text-[11px] font-semibold text-[var(--color-sun-text)]">شمس ٢١ يونيو</span>
                      <strong className="mt-0.5 block text-base font-bold text-[var(--color-ink)]">
                        <bdi>{formatRange(sun.summer)}</bdi> ساعة
                      </strong>
                    </div>
                    <div className="rounded-xl bg-[var(--color-canvas)] p-3 border border-[var(--color-border-subtle)]">
                      <span className="block text-[11px] font-semibold text-[var(--color-ink-muted)]">شمس ٢١ ديسمبر</span>
                      <strong className="mt-0.5 block text-base font-bold text-[var(--color-ink)]">
                        <bdi>{formatRange(sun.winter)}</bdi> ساعة
                      </strong>
                    </div>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[var(--color-ink-muted)]">
                    تقدير لمنتصف الرصيف بين واجهتين مستقيمتين في يوم صافي (باستخدام معادلات موقع الشمس من NOAA). النطاق يغطي الاحتمالين لجهة الرصيف.
                  </p>
                </div>
              ) : (
                <p className="rounded-xl bg-[var(--color-canvas)] p-3 text-xs text-[var(--color-ink-muted)]">
                  عشان نحسب ساعات الشمس، كمل عرض الشارع والرصيف والأدوار وزاوية الشارع (أو اختار نموذج سريع بالأعلى). عرض الرصيف لازم يكون أكبر من صفر وأقل من عرض الشارع.
                </p>
              )}

              {canyon && (
                <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] p-3 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--color-primary)]">{canyon.label}</span>
                    <span className="font-semibold text-[var(--color-ink-muted)]">
                      نسبة الارتفاع/العرض: <bdi>{formatArDecimal(canyon.hwRatio, 2)}</bdi>
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[var(--color-ink-muted)]">{canyon.plainSummary}</p>
                </div>
              )}

              <div className="space-y-2 border-t border-[var(--color-border-subtle)] pt-3">
                <h4 className="text-xs font-bold text-[var(--color-primary)]">أنواع تستحق المعاينة لهذا الموقع</h4>
                {siteIssue ? (
                  <div className="flex items-start gap-2 rounded-xl bg-[var(--color-terracotta-soft)] p-3 text-xs font-medium text-[var(--color-terracotta-text)]">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>راجع الصرف وإمكانية ري الشتلة وأي عوائق سجّلتها قبل اختيار النوع.</span>
                  </div>
                ) : !sun ? (
                  <p className="text-xs text-[var(--color-ink-muted)]">
                    بعد استكمال قياسات الشارع هتظهر الأنواع المتوافقة مع تقدير الشمس وعرض الرصيف.
                  </p>
                ) : siteMatches.length === 0 ? (
                  <p className="text-xs text-[var(--color-ink-muted)]">
                    مفيش نوع من الأنواع المسجلة حقق حد الشمس المطلوب على الرصيفين. راقب الشمس الفعلية عند النقطة نفسها.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {siteMatches.map(({ species: tree, fit, reason }) => (
                      <li
                        key={tree.id}
                        className={`rounded-xl border p-2.5 text-xs ${
                          fit === 'recommended'
                            ? 'border-[var(--color-primary)]/25 bg-[var(--color-subtle)]/60'
                            : 'border-[var(--color-sun)]/40 bg-[var(--color-sun-soft)]/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <a
                            href={`#species-${tree.id}`}
                            className="font-bold text-[var(--color-primary)] underline underline-offset-4"
                          >
                            {tree.name}
                          </a>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              fit === 'recommended'
                                ? 'bg-[var(--color-primary)] text-white'
                                : 'bg-[var(--color-sun-soft)] text-[var(--color-sun-text)]'
                            }`}
                          >
                            {fit === 'recommended' ? 'مناسب مبدئيًا' : 'بشروط مساحة/صرف'}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-[var(--color-ink-muted)]">{reason}</p>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="text-[11px] text-[var(--color-ink-muted)]">
                  نسبة ظل المشاة تتطلب أبعاد التاج ومسار المشاة وتوقيت الدراسة. قبل الزراعة، راجع التربة والمرافق وممر المشاة الصافي.
                </p>
              </div>
            </section>
          </div>
        </div>
      )}
    </section>
  );
}
