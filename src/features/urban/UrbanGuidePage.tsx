import { useState } from 'react';
import { AlertCircle, Building2, CheckCircle2, Droplets, ExternalLink, Ruler, Scissors } from 'lucide-react';
import { StreetCrossSection } from '@/components/map/StreetCrossSection';
import { ClayPitDiagram } from '@/components/ui/BotanicalArt';
import { species } from '@/data/speciesData';
import {
  plantingPitSteps,
  streetTypologies,
  tantaGeotechnicalFacts,
} from '@/data/urbanGuideData';
import { formatArNumber } from '@/lib/formatters';

export function UrbanGuidePage() {
  const [selectedId, setSelectedId] = useState(streetTypologies[1].id);
  const activeTypology =
    streetTypologies.find(t => t.id === selectedId) ?? streetTypologies[0];

  const recommendedSpecies = species.filter(tree =>
    activeTypology.recommendedSpeciesIds.includes(tree.id)
  );

  return (
    <section
      id="urban-guide"
      className="mx-auto max-w-[1360px] space-y-10 px-3 py-6 sm:px-6 sm:py-8 pb-28 lg:pb-12"
      aria-labelledby="urban-heading"
    >
      {/* Page Header */}
      <div className="space-y-3 border-s-4 border-s-[var(--color-civic)] ps-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-civic-soft)] px-3 py-1 text-xs font-bold text-[var(--color-civic-text)]">
          <Building2 className="h-3.5 w-3.5" />
          <span>مخططات شوارع طنطا ودليل الزراعة الميدانية</span>
        </span>
        <h1 id="urban-heading" className="font-display text-2xl sm:text-4xl font-bold text-[var(--color-primary)]">
          مخططات طنطا ودليل الزراعة
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--color-ink-muted)]">
          دليل مبسط يوضح إزاي نختار الشجرة حسب عرض الشارع والرصيف في طنطا، وإزاي نجهز حوض الزراعة في التربة الطينية عشان نحافظ على البلاط والمواسير.
        </p>
      </div>

      {/* Section 1: Interactive Street Typologies Switcher */}
      <section aria-labelledby="typologies-heading" className="space-y-4">
        <div className="space-y-1">
          <h2 id="typologies-heading" className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]">
            اختار شكل الشارع القريب من منطقتك
          </h2>
          <p className="text-xs sm:text-sm text-[var(--color-ink-muted)]">
            اضغط على أي فئة شارع لتشوف الرسم التوضيحي للقطاع والأنواع المناسبة وقواعد المسافات.
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-3" role="tablist" aria-label="فئات شوارع طنطا">
          {streetTypologies.map(typology => {
            const active = typology.id === activeTypology.id;
            return (
              <button
                key={typology.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(typology.id)}
                className={`rounded-2xl border p-4 text-start cursor-pointer ${
                  active
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-md'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:border-[var(--color-primary)]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="font-display text-sm sm:text-base font-bold">{typology.title}</strong>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      active ? 'bg-white/20 text-white' : 'bg-[var(--color-subtle)] text-[var(--color-primary)]'
                    }`}
                  >
                    {typology.streetWidthRange}
                  </span>
                </div>
                <p
                  className={`mt-1.5 text-xs leading-relaxed ${
                    active ? 'text-white/85' : 'text-[var(--color-ink-muted)]'
                  }`}
                >
                  {typology.subtitle}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Typology Detail Panel */}
        <div className="grid gap-6 rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-5 sm:p-6 shadow-xs lg:grid-cols-[1.05fr_1fr]">
          <div className="space-y-4">
            <StreetCrossSection
              streetWidth={activeTypology.visualSpecs.streetMeters}
              sidewalkWidth={activeTypology.visualSpecs.sidewalkMeters}
              nearFloors={activeTypology.visualSpecs.buildingFloors}
              oppositeFloors={activeTypology.visualSpecs.buildingFloors}
              bearing={45}
            />

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl bg-[var(--color-canvas)] p-3 border border-[var(--color-border-subtle)]">
                <span className="flex items-center gap-1 text-[var(--color-ink-muted)]">
                  <Ruler className="h-3.5 w-3.5" />
                  <span>عرض الشارع الكلي</span>
                </span>
                <strong className="mt-1 block text-sm font-bold text-[var(--color-primary)]">
                  {activeTypology.streetWidthRange}
                </strong>
              </div>
              <div className="rounded-2xl bg-[var(--color-canvas)] p-3 border border-[var(--color-border-subtle)]">
                <span className="flex items-center gap-1 text-[var(--color-ink-muted)]">
                  <Ruler className="h-3.5 w-3.5" />
                  <span>شريط الزراعة / الارتداد</span>
                </span>
                <strong className="mt-1 block text-sm font-bold text-[var(--color-primary)]">
                  {activeTypology.stripWidthRange}
                </strong>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <h3 className="font-display text-lg font-bold text-[var(--color-primary)]">
                {activeTypology.title}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-[var(--color-ink-muted)]">
                {activeTypology.clearWalkwayNote}
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--color-subtle)]/70 p-3.5 text-xs leading-relaxed text-[var(--color-primary)]">
              <strong>قاعدة التوزيع والمسافات:</strong> {activeTypology.patternRule}
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[var(--color-ink)]">
                الأنواع المناسبة للدراسة في هذه الفئة:
              </h4>
              <div className="flex flex-wrap gap-2">
                {recommendedSpecies.map(tree => (
                  <a
                    key={tree.id}
                    href={`#species-${tree.id}`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--color-primary)]/25 bg-[var(--color-surface)] px-3 py-1.5 text-xs font-bold text-[var(--color-primary)] hover:bg-[var(--color-subtle)]"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: tree.flowerHex }}
                    />
                    <span>{tree.name}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[var(--color-terracotta-text)] flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4" />
                <span>تنبيهات ميدانية مهمة</span>
              </h4>
              <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                {activeTypology.fieldWarnings.map(w => (
                  <li key={w} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-terracotta)]" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Clay Soil & Planting Pit Guide */}
      <section aria-labelledby="pit-guide-heading" className="grid gap-6 lg:grid-cols-[1fr_1.1fr] items-start">
        <div className="rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-sprout)]">
              <Scissors className="h-4 w-4" />
              <span>دليل التنفيذ والصيانة على الرصيف</span>
            </span>
            <h2 id="pit-guide-heading" className="font-display text-xl font-bold text-[var(--color-primary)]">
              إزاي نجهز حوض الشجرة في تربة طنطا؟
            </h2>
          </div>

          <ClayPitDiagram />

          <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
            تربة طنطا الطينية منخفضة النفاذية؛ عشان كده رفع الحوض قليلًا وتأمين الصرف في الأسفل يحمي الجذور من الاختناق والتعفن، والدعامة الخشبية تحفظ استقامة الجذع.
          </p>
        </div>

        <ol className="space-y-3">
          {plantingPitSteps.map(item => (
            <li
              key={item.step}
              className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 shadow-2xs space-y-1.5"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--color-primary)] text-xs font-bold text-white">
                  {formatArNumber(item.step)}
                </span>
                <h3 className="font-display text-sm sm:text-base font-bold text-[var(--color-primary)]">
                  {item.title}
                </h3>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-[var(--color-ink)]">{item.plainDetail}</p>
              <p className="rounded-xl bg-[var(--color-canvas)] px-3 py-2 text-[11px] text-[var(--color-ink-muted)]">
                <CheckCircle2 className="inline h-3.5 w-3.5 me-1 text-[var(--color-sprout)]" />
                {item.technicalNote}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Section 3: Geotechnical Evidence Cards */}
      <section aria-labelledby="geo-sources-heading" className="space-y-4">
        <h2 id="geo-sources-heading" className="font-display text-xl font-bold text-[var(--color-primary)] flex items-center gap-2">
          <Droplets className="h-5 w-5 text-[var(--color-primary-mid)]" />
          <span>الأساس العلمي لبيئة طنطا والغربية</span>
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tantaGeotechnicalFacts.map(fact => (
            <article
              key={fact.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 space-y-3"
            >
              <div className="space-y-2">
                <span className="inline-block rounded-lg bg-[var(--color-subtle)] px-2.5 py-1 text-xs font-bold text-[var(--color-primary)]" dir="ltr">
                  {fact.metric}
                </span>
                <h3 className="font-display text-sm font-bold text-[var(--color-ink)]">{fact.title}</h3>
                <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">{fact.scientificBasis}</p>
              </div>
              <a
                href={fact.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)] underline underline-offset-4"
              >
                <span>{fact.sourceLabel}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
