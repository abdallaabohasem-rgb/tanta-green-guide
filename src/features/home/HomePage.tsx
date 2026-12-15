import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Building2,
  Droplets,
  MapPinPlus,
  MapPinned,
  ShieldAlert,
  Sprout,
  Sun,
  Trees,
  Users,
} from 'lucide-react';
import { excludedStreetSpecies, species } from '@/data/speciesData';
import { treeFilters } from '@/data/treeData';
import { tantaGeotechnicalFacts } from '@/data/urbanGuideData';
import { formatArNumber } from '@/lib/formatters';
import { useAppStore } from '@/store/useAppStore';

export function HomePage() {
  const trees = useAppStore(s => s.trees);
  const treesState = useAppStore(s => s.treesState);
  const setFilter = useAppStore(s => s.setFilter);
  const navigateToHash = useAppStore(s => s.navigateToHash);
  const startPickingPlanting = useAppStore(s => s.startPickingPlanting);

  const [choice, setChoice] = useState(0);
  const [participateTab, setParticipateTab] = useState(false);

  const statuses = trees.map(t => t.properties.status);
  const counts = treeFilters.map((status, i) =>
    i === 0 ? statuses.length : statuses.filter(s => s === status).length
  );
  const display = (value: number) => (treesState === 'ready' ? formatArNumber(value) : '—');

  function exploreWithFilter(filterName: string) {
    setFilter(filterName);
    navigateToHash('#tree-map');
  }

  return (
    <div className="mx-auto max-w-[1360px] space-y-12 px-3 py-5 sm:px-6 sm:py-8 pb-24 lg:pb-12">
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden rounded-[28px] bg-[var(--color-canopy)] text-white shadow-2xl">
        <img
          src="./images/tanta-street-shade-illustrative.jpg"
          alt="صورة توضيحية لمسار مشاة مظلل في شوارع طنطا"
          className="absolute inset-0 -z-20 h-full w-full object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-l from-[#0B231A]/95 via-[#0F2E22]/85 to-[#0F2E22]/55"
        />

        <div className="grid items-center gap-8 px-5 py-9 sm:px-10 sm:py-12 lg:grid-cols-[1.25fr_0.95fr] lg:gap-12">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold backdrop-blur-xs">
              <span className="h-2 w-2 rounded-full bg-[var(--color-sun)]" />
              <span>إصدار تجريبي · مسابقة دليل طنطا الأخضر — جامعة طنطا</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.18] tracking-tight text-white">
              ظلّ الرصيف يبدأ
              <br />
              <span className="text-[var(--color-sun)]">من شجرة مناسبة</span> لمكانها
            </h1>

            <p className="max-w-xl text-sm sm:text-base leading-relaxed text-[#F5F2E8]/90">
              منصة عربية تفاعلية تساعد سكان طنطا على استكشاف الأشجار، اختيار الشجرة اللي ما تكسّرش البلاط ولا المواسير في تربة الدلتا الطينية، والمشاركة في تشجير الشوارع والأسطح خطوة بخطوة.
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-white/90">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 backdrop-blur-xs">
                <Trees className="h-4 w-4 text-[var(--color-sun)]" />
                <span>{display(counts[0])} نقاط في عينة طنطا</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 backdrop-blur-xs">
                <BookOpen className="h-4 w-4 text-[var(--color-sun)]" />
                <span>{formatArNumber(species.length)} بطاقات أشجار موثقة</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 backdrop-blur-xs">
                <Sprout className="h-4 w-4 text-[var(--color-sun)]" />
                <span>دليل عملي لزراعة الأسطح</span>
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => exploreWithFilter('الكل')}
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--color-sun)] px-6 text-sm font-bold text-[var(--color-ink)] shadow-lg hover:brightness-105 cursor-pointer"
              >
                <MapPinned className="h-4 w-4" />
                <span>استكشف خريطة طنطا</span>
              </button>
              <button
                type="button"
                onClick={startPickingPlanting}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/35 bg-white/15 px-5 text-sm font-bold text-white backdrop-blur-xs hover:bg-white/25 cursor-pointer"
              >
                <MapPinPlus className="h-4 w-4" />
                <span>اقترح مكان زراعة</span>
              </button>
              <button
                type="button"
                onClick={() => navigateToHash('#rooftop-guide')}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 bg-transparent px-5 text-sm font-semibold text-white hover:bg-white/15 cursor-pointer"
              >
                <Sprout className="h-4 w-4" />
                <span>دليل الأسطح</span>
              </button>
            </div>
          </div>

          {/* Interactive Quick Action Card */}
          <div className="rounded-3xl border border-white/15 bg-[var(--color-surface)] p-5 sm:p-6 text-[var(--color-ink)] shadow-2xl space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[var(--color-primary)]">
                ابدأ في دقيقة واحدة
              </h2>
              <span className="rounded-full bg-[var(--color-sun-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-sun-text)]">
                بيانات تجريبية
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[#ECE7DA] p-1">
              {['استكشف الخريطة', 'ازرع في شارعك'].map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={participateTab === Boolean(idx)}
                  onClick={() => setParticipateTab(Boolean(idx))}
                  className={`min-h-11 rounded-full text-xs sm:text-sm font-bold cursor-pointer ${
                    participateTab === Boolean(idx)
                      ? 'bg-[var(--color-surface)] text-[var(--color-primary)] shadow-xs'
                      : 'text-[var(--color-ink-muted)] hover:text-[var(--color-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {participateTab ? (
              <ol className="space-y-2.5 rounded-2xl bg-[var(--color-canvas)] p-4 text-sm text-[var(--color-ink)]">
                <li className="flex items-center gap-2.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--color-primary)] text-xs font-bold text-white">
                    ١
                  </span>
                  <span>اضغط على الرصيف المناسب على خريطة طنطا.</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--color-primary)] text-xs font-bold text-white">
                    ٢
                  </span>
                  <span>اختار وصف جاهز للشارع أو اكتب المقاسات التقريبية.</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--color-primary)] text-xs font-bold text-white">
                    ٣
                  </span>
                  <span>شوف ساعات الشمس والأنواع المناسبة واحفظ مسودتك محليًا.</span>
                </li>
              </ol>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {treeFilters.map((label, i) => (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={choice === i}
                      onClick={() => setChoice(i)}
                      className={`min-h-11 rounded-xl border px-2.5 text-xs font-semibold cursor-pointer ${
                        choice === i
                          ? 'border-[var(--color-primary)] bg-[var(--color-subtle)] text-[var(--color-primary)] font-bold'
                          : 'border-[var(--color-border-subtle)] bg-[var(--color-canvas)] text-[var(--color-ink-muted)] hover:border-[var(--color-primary)]/40'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <p aria-live="polite" className="text-xs font-medium text-[var(--color-ink-muted)]">
                  {treesState === 'error'
                    ? 'تعذّر تحميل عينة الأشجار.'
                    : treesState === 'loading'
                      ? 'جاري تحميل عينة طنطا…'
                      : `يظهر ${display(counts[choice])} من أصل ${display(counts[0])} نقطة في عينة طنطا الحالية`}
                </p>
                <div className="space-y-1.5 border-t border-[var(--color-border-subtle)] pt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--color-ink-muted)]">نطاق الرصد الأولي — وسط طنطا</span>
                    <span className="font-bold text-[var(--color-primary)]">بدون تسجيل دخول</span>
                  </div>
                  <progress
                    aria-label="نسبة النقاط التجريبية"
                    max={counts[0] || 1}
                    value={counts[1] + counts[2]}
                    className="h-2 w-full overflow-hidden rounded-full accent-[var(--color-primary)]"
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => (participateTab ? startPickingPlanting() : exploreWithFilter(treeFilters[choice]))}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--color-primary)] px-4 text-sm font-bold text-white hover:bg-[var(--color-primary-hover)] cursor-pointer"
            >
              <span>{participateTab ? 'افتح الخريطة وحدد موقعًا' : 'افتح الخريطة بالتصفية المختارة'}</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        </div>

        <small className="block bg-black/25 px-6 py-2 text-[11px] text-white/75">
          صورة توضيحية لمسار مشاة مظلل مستوحى من شوارع طنطا · تُحفظ أي مساهمات محلية على جهازك فقط.
        </small>
      </section>

      {/* 4-Card Quick Journey Launcher for Non-Engineers */}
      <section aria-labelledby="journeys-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="journeys-heading" className="font-display text-2xl font-bold text-[var(--color-primary)]">
              عايز تعمل إيه النهارده؟
            </h2>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              اختار المسار المناسب ليك — كل الأدوات مصممة بلغة واضحة وبسيطة بدون تعقيد هندسي.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              title: 'عايز أزرع شجرة قدام بيتي',
              desc: 'حدّد المكان على الخريطة وشوف ساعات الشمس والأشجار اللي جذورها آمنة على الرصيف.',
              cta: 'ابدأ حساب الشمس والمكان',
              onClick: startPickingPlanting,
              Icon: Sun,
              accent: 'bg-[var(--color-sun-soft)] text-[var(--color-sun-text)]',
            },
            {
              title: 'عايز أعرف أنسب شجرة للشارع',
              desc: 'قارن بين ٨ أنواع بالصور والاحتياجات، واعرف الأنواع الممنوعة اللي بتكسر البلاط.',
              cta: 'افتح دليل الأشجار',
              onClick: () => navigateToHash('#species-guide'),
              Icon: BookOpen,
              accent: 'bg-[var(--color-subtle)] text-[var(--color-primary)]',
            },
            {
              title: 'مكان بيمر منه مشاة ومحتاج ظل',
              desc: 'علّم أي رصيف مكشوف أو محطة مواصلات كـ«احتياج للظل» عشان يظهر في الأولويات.',
              cta: 'بلّغ عن احتياج ظل',
              onClick: () => navigateToHash('#planting/shade'),
              Icon: AlertTriangle,
              accent: 'bg-[var(--color-terracotta-soft)] text-[var(--color-terracotta-text)]',
            },
            {
              title: 'عايز أزرع السطح أو البلكونة',
              desc: 'اكتب مساحتك وساعات الشمس وشوف النباتات المناسبة ونصائح الأوعية والصرف والوزن.',
              cta: 'افتح دليل زراعة الأسطح',
              onClick: () => navigateToHash('#rooftop-guide'),
              Icon: Sprout,
              accent: 'bg-[var(--color-civic-soft)] text-[var(--color-civic-text)]',
            },
          ].map(({ title, desc, cta, onClick, Icon, accent }) => (
            <button
              key={title}
              type="button"
              onClick={onClick}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-5 text-start shadow-xs hover:-translate-y-0.5 hover:border-[var(--color-primary)]/40 hover:shadow-md cursor-pointer"
            >
              <div className="space-y-3">
                <div className={`inline-grid h-11 w-11 place-items-center rounded-2xl ${accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-bold text-[var(--color-ink)]">{title}</h3>
                <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">{desc}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)] group-hover:gap-2.5 transition-all">
                <span>{cta}</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Why Tanta Streets Need a Dedicated Guide */}
      <section
        aria-labelledby="tanta-reality-heading"
        className="rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-6 sm:p-8 shadow-xs space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary-mid)]">
              <Droplets className="h-4 w-4" />
              <span>واقع تربة ومناخ طنطا في الدلتا</span>
            </span>
            <h2 id="tanta-reality-heading" className="font-display text-xl sm:text-2xl font-bold text-[var(--color-primary)]">
              ليه شوارع طنطا محتاجة اختيار دقيق للأشجار؟
            </h2>
          </div>
          <a
            href="#urban-guide"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--color-primary)] bg-[var(--color-subtle)] px-4 text-xs sm:text-sm font-bold text-[var(--color-primary)] hover:bg-[#dfeadd]"
          >
            <Building2 className="h-4 w-4" />
            <span>اقرأ مخططات الشوارع وحوض الزراعة</span>
          </a>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tantaGeotechnicalFacts.map(fact => (
            <article
              key={fact.id}
              className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] p-4 space-y-2"
            >
              <span className="inline-block rounded-lg bg-[var(--color-primary)] px-2.5 py-1 text-xs font-bold text-white" dir="ltr">
                {fact.metric}
              </span>
              <h3 className="font-display text-sm font-bold text-[var(--color-ink)]">{fact.title}</h3>
              <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">{fact.plainMeaning}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Excluded Trees Quick Alert */}
      <section aria-labelledby="home-excluded-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="home-excluded-heading" className="font-display text-xl sm:text-2xl font-bold text-[var(--color-terracotta-text)]">
              احذر زراعة هذه الفئات في رصيف الشارع
            </h2>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              وفق الدليل الاسترشادي لوزارة البيئة (٢٠٢٥) وأبحاث جامعة طنطا، بعض الأشجار الشائعة تضر المرافق أو سلامة المشاة.
            </p>
          </div>
          <a
            href="#species-guide"
            className="text-xs font-bold text-[var(--color-primary)] hover:underline underline-offset-4"
          >
            تصفح الدليل الكامل والبدائل الآمنة ←
          </a>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {excludedStreetSpecies.map(item => (
            <article
              key={item.id}
              className="rounded-2xl border border-[var(--color-terracotta)]/25 border-s-4 border-s-[var(--color-terracotta)] bg-[var(--color-surface)] p-5 space-y-2.5"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--color-terracotta-text)]">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>مستبعدة من شوارع المدينة</span>
              </div>
              <h3 className="font-display text-base font-bold text-[var(--color-ink)]">{item.examples}</h3>
              <p className="font-latin text-xs text-[var(--color-ink-muted)]">
                <bdi lang="la">{item.scientificExamples}</bdi>
              </p>
              <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">{item.plainImpact}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Citizen Participation Overview */}
      <section className="rounded-3xl bg-gradient-to-br from-[#144533] to-[#1F6B4E] p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--color-sun)]">
              <Users className="h-4 w-4" />
              <span>مساحة مشاركة موحدة بدون حساب أو تعقيد</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold">
              ٦ أدوات تفاعلية للمشاركة في تشجير ورعاية شوارع طنطا
            </h2>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
              من اقتراح نقطة زراعة وحساب شمس الرصيف، إلى توثيق حكاية الشجرة برمز QR، ومتابعة الري بالصور، وتجربة مبادرات الجيران في الشارع.
            </p>
          </div>
          <a
            href="#planting"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--color-sun)] px-6 text-sm font-bold text-[var(--color-ink)] hover:brightness-105"
          >
            <span>افتح أدوات المشاركة</span>
            <ArrowLeft className="h-4 w-4" />
          </a>
        </div>
      </section>
    </div>
  );
}
