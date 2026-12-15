import { Eye, EyeOff, RotateCcw, Users } from 'lucide-react';
import { formatArNumber, formatArPercent, formatCoords } from '@/lib/formatters';
import {
  computeInitiativeProgress,
  demoCandidateLocations,
  initiativeRoles,
  initiativeTasks,
  taskStatusLabels,
  type InitiativeTaskStatus,
} from '@/lib/storage/initiativeStore';
import { useAppStore } from '@/store/useAppStore';

const taskStates: readonly InitiativeTaskStatus[] = ['todo', 'in-progress', 'done'];
const roleLabelMap = new Map(initiativeRoles.map(role => [role.id, role.label]));

export function StreetInitiativeTool() {
  const state = useAppStore(s => s.initiativeState);
  const previewCandidateId = useAppStore(s => s.initiativePreviewId);
  const notice = useAppStore(s => s.initiativeNotice);

  const togglePreview = useAppStore(s => s.toggleInitiativePreview);
  const toggleRole = useAppStore(s => s.toggleInitiativeRole);
  const updateTaskStatus = useAppStore(s => s.updateInitiativeTaskStatus);
  const resetDemo = useAppStore(s => s.resetInitiativeDemo);

  const progress = computeInitiativeProgress(state.taskStatuses);
  const claimedSet = new Set(state.claimedRoles);

  return (
    <section className="space-y-4" aria-labelledby="initiative-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="initiative-heading" tabIndex={-1} className="font-display text-lg font-bold text-[var(--color-civic-text)] flex items-center gap-1.5">
          <Users className="h-5 w-5 text-[var(--color-civic)]" />
          <span>شجّروا شارعكم مع بعض</span>
        </h2>
        <span className="rounded-full bg-[var(--color-civic-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-civic-text)]">
          نموذج تجريبي افتراضي
        </span>
      </div>

      <div className="rounded-2xl border border-[var(--color-civic)]/25 bg-[var(--color-civic-soft)] p-3 text-xs leading-relaxed text-[var(--color-civic-text)]">
        <strong>شارع افتراضي تجريبي (عينة عرض — غير معتمد):</strong> الشارع ده ونقاطه أمثلة افتراضية للمعاينة فقط ومش حاصل على موافقة تنفيذية. أي اختيار أدوار أو تحديث مهام بيُحفظ على متصفحك فقط.
      </div>

      {/* Progress Card */}
      <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-[var(--color-ink)]">التقدّم المحلي للمهام</h3>
          <span className="text-base font-bold text-[var(--color-primary)]">{formatArPercent(progress.percent)}</span>
        </div>
        <progress
          max={100}
          value={progress.percent}
          aria-label="نسبة تقدم مهام مبادرة الشارع التجريبية"
          className="h-2.5 w-full overflow-hidden rounded-full accent-[var(--color-civic)]"
        />
        <p className="text-[11px] text-[var(--color-ink-muted)]" aria-live="polite">
          مكتملة: {formatArNumber(progress.done)} · قيد التنفيذ: {formatArNumber(progress.inProgress)} · لسه ما بدأتش:{' '}
          {formatArNumber(progress.todo)} (من {formatArNumber(progress.total)})
        </p>
      </div>

      {/* Candidate Map Previews */}
      <div className="space-y-2 border-t border-[var(--color-border-subtle)] pt-3">
        <h3 className="font-display text-xs font-bold text-[var(--color-ink)]">نقاط افتراضية للمعاينة على الخريطة</h3>
        <ul className="space-y-2">
          {demoCandidateLocations.map(candidate => {
            const isPreviewing = previewCandidateId === candidate.id;
            return (
              <li
                key={candidate.id}
                className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-3"
              >
                <div className="min-w-0">
                  <strong className="block text-xs font-bold text-[var(--color-ink)]">{candidate.label}</strong>
                  <span className="block text-[11px] text-[var(--color-ink-muted)]" dir="ltr">
                    {formatCoords(candidate.coordinates, 4)}
                  </span>
                </div>
                <button
                  type="button"
                  aria-pressed={isPreviewing}
                  onClick={() => togglePreview(candidate.id, candidate.coordinates)}
                  className={`inline-flex min-h-10 shrink-0 items-center gap-1 rounded-xl border px-3 text-xs font-bold cursor-pointer ${
                    isPreviewing
                      ? 'border-[var(--color-civic)] bg-[var(--color-civic)] text-white'
                      : 'border-[var(--color-civic)] bg-[var(--color-surface)] text-[var(--color-civic-text)] hover:bg-[var(--color-civic-soft)]'
                  }`}
                >
                  {isPreviewing ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{isPreviewing ? 'إخفاء' : 'عاين'}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Roles */}
      <div className="space-y-2 border-t border-[var(--color-border-subtle)] pt-3">
        <h3 className="font-display text-xs font-bold text-[var(--color-ink)]">أدوار المشاركة المحلية</h3>
        <ul className="space-y-2">
          {initiativeRoles.map(role => {
            const claimed = claimedSet.has(role.id);
            return (
              <li
                key={role.id}
                className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-xs font-bold text-[var(--color-ink)]">{role.label}</strong>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      claimed
                        ? 'bg-[var(--color-civic)] text-white'
                        : 'bg-[var(--color-subtle)] text-[var(--color-primary)]'
                    }`}
                  >
                    {claimed ? 'دورك على الجهاز' : 'متاح للتجربة'}
                  </span>
                </div>
                <p className="text-xs text-[var(--color-ink-muted)]">{role.summary}</p>
                <button
                  type="button"
                  aria-pressed={claimed}
                  onClick={() => toggleRole(role.id)}
                  className={`min-h-10 w-full rounded-xl border px-3 text-xs font-bold cursor-pointer ${
                    claimed
                      ? 'border-[var(--color-civic)] bg-[var(--color-civic)] text-white'
                      : 'border-[var(--color-civic)] bg-[var(--color-surface)] text-[var(--color-civic-text)] hover:bg-[var(--color-civic-soft)]'
                  }`}
                >
                  {claimed ? 'اتنازل عن الدور' : 'اختر الدور ده'}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Tasks */}
      <div className="space-y-2 border-t border-[var(--color-border-subtle)] pt-3">
        <h3 className="font-display text-xs font-bold text-[var(--color-ink)]">مهام الزراعة والرعاية والتوثيق</h3>
        <ul className="space-y-2">
          {initiativeTasks.map(task => {
            const status = state.taskStatuses[task.id] ?? task.defaultStatus;
            const roleClaimed = claimedSet.has(task.role);
            return (
              <li
                key={task.id}
                className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-3 space-y-2"
              >
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-[var(--color-canvas)] px-2 py-0.5 text-[10px] font-semibold">
                    {roleLabelMap.get(task.role) ?? task.role}
                  </span>
                  {roleClaimed && (
                    <span className="rounded-full bg-[var(--color-civic)] px-2 py-0.5 text-[10px] font-bold text-white">
                      ضمن دورك
                    </span>
                  )}
                </div>
                <strong className="block text-xs font-bold text-[var(--color-ink)] leading-relaxed">{task.title}</strong>
                <div className="grid grid-cols-3 gap-1" role="group" aria-label={`حالة مهمة: ${task.title}`}>
                  {taskStates.map(option => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={status === option}
                      onClick={() => updateTaskStatus(task.id, option)}
                      className={`min-h-10 rounded-xl border px-1.5 text-[11px] font-semibold cursor-pointer ${
                        status === option
                          ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white font-bold'
                          : 'border-[var(--color-border-subtle)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:border-[var(--color-primary)]'
                      }`}
                    >
                      {taskStatusLabels[option]}
                    </button>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <button
        type="button"
        onClick={resetDemo}
        className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-3 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-canvas)] cursor-pointer"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>رجّع النموذج التجريبي لوضعه الأصلي</span>
      </button>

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
    </section>
  );
}
