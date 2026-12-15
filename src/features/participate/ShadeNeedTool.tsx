import { useRef, useState, type FormEvent } from 'react';
import { MapPin, SunMedium, Trash2, X } from 'lucide-react';
import { formatArDateTime, formatArNumber, formatCoords } from '@/lib/formatters';
import type { ShadeNeedReport } from '@/lib/storage/shadeNeedsStore';
import { useAppStore } from '@/store/useAppStore';

const quickReasons = [
  'محطة مواصلات مكشوفة وقت الظهر',
  'رصيف مدرسة أو جامعة مزدحم بالطلبة',
  'ممر مشاة تجاري بدون أي ظل',
  'منطقة انتظار أمام عيادة أو مصلحة حكومية',
];

export function ShadeNeedTool() {
  const reports = useAppStore(s => s.shadeNeeds);
  const activeId = useAppStore(s => s.selectedShadeNeedId);
  const pickingMode = useAppStore(s => s.pickingMode);
  const draftOpen = useAppStore(s => s.shadeDraftOpen);
  const draftLocation = useAppStore(s => s.shadeDraftLocation);
  const reason = useAppStore(s => s.shadeReason);
  const notice = useAppStore(s => s.shadeNotice);
  const shadeDeleteError = useAppStore(s => s.shadeDeleteError);

  const startReport = useAppStore(s => s.startShadeNeedReport);
  const startMovingPoint = useAppStore(s => s.startMovingShadePoint);
  const cancelPicking = useAppStore(s => s.cancelPicking);
  const cancelDraft = useAppStore(s => s.cancelShadeDraft);
  const setReason = useAppStore(s => s.setShadeReason);
  const saveShadeNeed = useAppStore(s => s.saveShadeNeed);
  const selectShadeNeed = useAppStore(s => s.selectShadeNeed);
  const dismissShadeNeed = useAppStore(s => s.dismissShadeNeed);
  const deleteShadeNeed = useAppStore(s => s.deleteShadeNeed);

  const [reasonError, setReasonError] = useState('');
  const reasonRef = useRef<HTMLTextAreaElement>(null);

  const picking = pickingMode === 'shade-need';
  const activeReport = reports.find(r => r.id === activeId);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draftLocation) return;
    if (!reason.trim()) {
      setReasonError('اكتب سبب الاحتياج للظل قبل الحفظ (ما ينفعش يبقى فاضي).');
      reasonRef.current?.focus();
      return;
    }
    setReasonError('');
    saveShadeNeed();
  }

  if (activeReport) {
    return (
      <section className="space-y-4" aria-labelledby="selected-shade-need">
        <button
          type="button"
          onClick={dismissShadeNeed}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-3 text-xs font-bold text-[var(--color-primary)] hover:bg-[var(--color-subtle)] cursor-pointer"
        >
          <X className="h-4 w-4" />
          <span>رجوع لقائمة البلاغات</span>
        </button>

        <div className="rounded-2xl border border-[var(--color-border-subtle)] border-s-4 border-s-[var(--color-terracotta)] bg-[var(--color-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="selected-shade-need" className="font-display text-base font-bold text-[var(--color-terracotta-text)]">
              بلاغ احتياج للظل
            </h2>
            <span className="rounded-full bg-[var(--color-terracotta)] px-2.5 py-0.5 text-[11px] font-bold text-white">
              احتياج للظل
            </span>
          </div>

          <dl className="space-y-2 rounded-xl bg-[var(--color-canvas)] p-3 text-xs">
            <div>
              <dt className="text-[var(--color-ink-muted)]">سبب الاحتياج</dt>
              <dd className="mt-0.5 font-bold text-[var(--color-ink)]">{activeReport.reason}</dd>
            </div>
            <div>
              <dt className="text-[var(--color-ink-muted)]">تاريخ الحفظ</dt>
              <dd className="mt-0.5 font-semibold text-[var(--color-ink)]">
                <time dateTime={activeReport.createdAt}>{formatArDateTime(activeReport.createdAt)}</time>
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-ink-muted)]">الإحداثيات</dt>
              <dd className="mt-0.5 font-semibold text-[var(--color-ink)]" dir="ltr">
                {formatCoords(activeReport.location)}
              </dd>
            </div>
          </dl>

          <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
            النقطة دي مسجلة على المتصفح ده فقط كـ«احتياج للظل»، وبتفضل منفصلة عن الأشجار ومقترحات الزراعة لحد مراجعتها مستقبلًا.
          </p>

          <button
            type="button"
            onClick={() => deleteShadeNeed(activeReport.id)}
            className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--color-terracotta)] bg-[var(--color-terracotta-soft)] px-3 text-xs font-bold text-[var(--color-terracotta-text)] hover:brightness-95 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            <span>امسح البلاغ من الجهاز</span>
          </button>

          {shadeDeleteError && (
            <p className="text-xs font-bold text-[#9E2A1B]" role="alert">
              {shadeDeleteError}
            </p>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-4" aria-labelledby="shade-need-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="shade-need-heading" tabIndex={-1} className="font-display text-lg font-bold text-[var(--color-terracotta-text)]">
          محتاجين ظل هنا
        </h2>
        {!draftOpen && (
          <button
            type="button"
            onClick={() => {
              setReasonError('');
              startReport();
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--color-terracotta)] px-3.5 text-xs font-bold text-white hover:brightness-95 cursor-pointer"
          >
            <SunMedium className="h-4 w-4" />
            <span>بلّغ عن احتياج للظل</span>
          </button>
        )}
      </div>

      <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
        حدّد مكان مشمس ومحتاج ظل واكتب السبب. البلاغات بتتحفظ على المتصفح ده فقط كـ«احتياج للظل» ومش بتتحول لموقع زراعة مقترح إلا بعد المراجعة.
      </p>

      {draftOpen && (
        <div className="rounded-2xl border border-[var(--color-terracotta)]/30 bg-[var(--color-surface)] p-4 space-y-3">
          {picking && !draftLocation && (
            <div className="space-y-2.5">
              <p className="rounded-xl bg-[var(--color-terracotta-soft)] p-3 text-xs font-semibold text-[var(--color-terracotta-text)]" role="status">
                اضغط على المكان اللي محتاج ظل على الخريطة، أو حرّك الخريطة واختار مركزها.
              </p>
              <button
                type="button"
                onClick={() => {
                  setReasonError('');
                  cancelDraft();
                }}
                className="min-h-10 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] px-3 text-xs font-semibold cursor-pointer"
              >
                إلغاء البلاغ
              </button>
            </div>
          )}

          {draftLocation && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-ink)]">
                  <MapPin className="h-3.5 w-3.5 text-[var(--color-terracotta)]" />
                  <bdi dir="ltr">{formatCoords(draftLocation)}</bdi>
                </span>
                <div className="flex gap-1.5">
                  {picking ? (
                    <button
                      type="button"
                      onClick={cancelPicking}
                      className="min-h-9 rounded-lg border border-[var(--color-border-subtle)] px-2.5 text-xs font-semibold cursor-pointer"
                    >
                      إلغاء التحريك
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={startMovingPoint}
                      className="min-h-9 rounded-lg border border-[var(--color-border-subtle)] px-2.5 text-xs font-semibold cursor-pointer"
                    >
                      حرّك النقطة
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setReasonError('');
                      cancelDraft();
                    }}
                    className="min-h-9 rounded-lg border border-[var(--color-border-subtle)] px-2.5 text-xs font-semibold text-[var(--color-terracotta-text)] cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-[var(--color-ink-muted)]">اختيارات سريعة:</span>
                <div className="flex flex-wrap gap-1.5">
                  {quickReasons.map(q => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => {
                        setReason(q);
                        setReasonError('');
                      }}
                      className="min-h-9 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-ink)] hover:border-[var(--color-terracotta)] cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
                <label htmlFor="shade-need-reason" className="block text-xs font-bold text-[var(--color-ink)]">
                  سبب الاحتياج للظل
                </label>
                <textarea
                  ref={reasonRef}
                  id="shade-need-reason"
                  rows={3}
                  maxLength={400}
                  value={reason}
                  onChange={e => {
                    setReason(e.currentTarget.value);
                    if (reasonError && e.currentTarget.value.trim()) setReasonError('');
                  }}
                  aria-invalid={Boolean(reasonError)}
                  className="w-full rounded-xl border border-[var(--color-border-subtle)] bg-white p-2.5 text-sm text-[var(--color-ink)]"
                />
                {reasonError && (
                  <p className="text-xs font-bold text-[#9E2A1B]" role="alert">
                    {reasonError}
                  </p>
                )}
                <button
                  type="submit"
                  className="min-h-11 w-full rounded-xl bg-[var(--color-terracotta)] px-4 text-xs font-bold text-white hover:brightness-95 cursor-pointer"
                >
                  احفظ البلاغ على الجهاز
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {notice && (
        <p
          role={notice.tone}
          className={`rounded-xl p-3 text-xs font-semibold ${
            notice.tone === 'alert'
              ? 'bg-[#FDECEA] text-[#8C2316]'
              : 'bg-[var(--color-subtle)] text-[var(--color-primary)]'
          }`}
        >
          {notice.text}
        </p>
      )}

      <div className="space-y-2 border-t border-[var(--color-border-subtle)] pt-3">
        <h3 className="font-display text-xs font-bold text-[var(--color-ink)]">
          بلاغات «احتياج للظل» على هذا الجهاز ({formatArNumber(reports.length)})
        </h3>
        {reports.length === 0 ? (
          <p className="text-xs text-[var(--color-ink-muted)]">لسه مفيش بلاغات محفوظة على المتصفح ده.</p>
        ) : (
          <ul className="space-y-2">
            {reports.map((report: ShadeNeedReport, index: number) => (
              <li key={report.id}>
                <button
                  type="button"
                  onClick={() => selectShadeNeed(report, true)}
                  className="flex w-full items-start gap-2.5 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-3 text-start hover:border-[var(--color-terracotta)] cursor-pointer"
                >
                  <span className="shrink-0 rounded-lg bg-[var(--color-terracotta)] px-2 py-1 text-[11px] font-bold text-white">
                    ظل {formatArNumber(index + 1)}
                  </span>
                  <div className="min-w-0">
                    <strong className="block text-xs font-bold text-[var(--color-terracotta-text)]">احتياج للظل</strong>
                    <span className="block text-xs text-[var(--color-ink)] break-words">{report.reason}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
