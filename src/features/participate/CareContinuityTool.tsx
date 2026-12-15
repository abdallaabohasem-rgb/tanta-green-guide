import { useRef, useState, type FormEvent } from 'react';
import { Award, Trash2 } from 'lucide-react';
import { PhotoPicker } from '@/components/ui/PhotoPicker';
import { formatArDate, formatArNumber, isValidEntryDate } from '@/lib/formatters';
import { useBlobUrls } from '@/lib/imageValidation';
import {
  careConditions,
  provisionalPhotoDatesTarget,
  summarizeCareByTree,
  type CareCondition,
} from '@/lib/storage/careLogsStore';
import { useAppStore } from '@/store/useAppStore';

export function CareContinuityTool() {
  const trees = useAppStore(s => s.trees);
  const treesState = useAppStore(s => s.treesState);
  const selectedTreeId = useAppStore(s => s.careDraftTreeId);
  const followUpDate = useAppStore(s => s.careDraftDate);
  const condition = useAppStore(s => s.careDraftCondition);
  const observation = useAppStore(s => s.careDraftObservation);
  const photo = useAppStore(s => s.careDraftPhoto);
  const logs = useAppStore(s => s.careLogs);
  const loading = useAppStore(s => s.careLogsLoading);
  const saving = useAppStore(s => s.careSaving);
  const notice = useAppStore(s => s.careNotice);

  const setTreeId = useAppStore(s => s.setCareDraftTreeId);
  const setDate = useAppStore(s => s.setCareDraftDate);
  const setCondition = useAppStore(s => s.setCareDraftCondition);
  const setObservation = useAppStore(s => s.setCareDraftObservation);
  const setPhoto = useAppStore(s => s.setCareDraftPhoto);
  const saveCareLog = useAppStore(s => s.saveCareLog);
  const removeCareLog = useAppStore(s => s.removeCareLog);

  const [treeError, setTreeError] = useState('');
  const [dateError, setDateError] = useState('');
  const [conditionError, setConditionError] = useState('');
  const [observationError, setObservationError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const treeRef = useRef<HTMLSelectElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const observationRef = useRef<HTMLTextAreaElement>(null);

  const { urls: thumbUrls, broken: brokenThumbs, markBroken } = useBlobUrls(logs);

  const effectiveTreeId =
    selectedTreeId && trees.some(tree => String(tree.id) === selectedTreeId)
      ? selectedTreeId
      : trees[0]
        ? String(trees[0].id)
        : '';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    let firstInvalid: HTMLElement | null = null;
    if (!effectiveTreeId) {
      setTreeError('اختار شجرة قائمة من العينة الأول.');
      firstInvalid = treeRef.current;
    } else {
      setTreeError('');
    }

    if (!isValidEntryDate(followUpDate)) {
      setDateError('اختار تاريخ صحيح لمتابعة الرعاية.');
      if (!firstInvalid) firstInvalid = dateRef.current;
    } else {
      setDateError('');
    }

    if (!careConditions.some(option => option === condition)) {
      setConditionError('اختار الحالة الحالية للشجرة قبل التسجيل.');
    } else {
      setConditionError('');
    }

    if (!observation.trim()) {
      setObservationError('اكتب ملاحظة قصيرة عن الرعاية أو حالة الشجرة (ما ينفعش تبقى فاضية).');
      if (!firstInvalid) firstInvalid = observationRef.current;
    } else {
      setObservationError('');
    }

    if (firstInvalid || !careConditions.some(option => option === condition)) {
      firstInvalid?.focus();
      return;
    }

    await saveCareLog({
      treeId: effectiveTreeId,
      followUpDate,
      condition: condition as CareCondition,
      observation,
      photo,
    });
  }

  async function handleDelete(id: string) {
    if (deletingId) return;
    setDeletingId(id);
    try {
      await removeCareLog(id);
    } finally {
      setDeletingId(null);
    }
  }

  const treeMap = new Map(trees.map(tree => [String(tree.id), tree]));
  const trackedTrees = summarizeCareByTree(logs, trees);
  const visibleLogs = logs.filter(log => treeMap.has(log.treeId));

  return (
    <section className="space-y-4" aria-labelledby="care-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="care-heading" tabIndex={-1} className="font-display text-lg font-bold text-[var(--color-primary)]">
          تقدير الاستمرار في الرعاية
        </h2>
        <span className="rounded-full bg-[var(--color-sun-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-sun-text)]">
          معيار تجريبي محلي
        </span>
      </div>

      <p className="rounded-xl bg-[var(--color-subtle)]/65 p-3 text-xs leading-relaxed text-[var(--color-ink)]">
        سجّل متابعات الرعاية المؤرخة لأي شجرة. تحصل الشجرة على شارة «استمرار في الرعاية» محليًا عند توثيقها بالصورة في{' '}
        <strong>{formatArNumber(provisionalPhotoDatesTarget)} تواريخ مختلفة على الأقل</strong> (المتابعات المتعددة في نفس اليوم تُحسب مرة واحدة).
      </p>

      {treesState === 'ready' && (
        <form onSubmit={handleSubmit} noValidate className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 space-y-3">
          <div className="space-y-1">
            <label htmlFor="care-tree-id" className="block text-xs font-bold text-[var(--color-ink)]">
              الشجرة القائمة
            </label>
            <select
              ref={treeRef}
              id="care-tree-id"
              value={effectiveTreeId}
              onChange={e => {
                setTreeId(e.currentTarget.value);
                if (treeError) setTreeError('');
              }}
              className="h-11 w-full rounded-xl border border-[var(--color-border-subtle)] bg-white px-2.5 text-sm text-[var(--color-ink)]"
            >
              {trees.map(tree => (
                <option key={tree.id} value={String(tree.id)}>
                  {tree.properties.name} ({tree.id})
                </option>
              ))}
            </select>
            {treeError && <p className="text-xs font-bold text-[#9E2A1B]" role="alert">{treeError}</p>}
          </div>

          <div className="space-y-1">
            <label htmlFor="care-date" className="block text-xs font-bold text-[var(--color-ink)]">
              تاريخ المتابعة
            </label>
            <input
              ref={dateRef}
              id="care-date"
              type="date"
              value={followUpDate}
              onChange={e => {
                setDate(e.currentTarget.value);
                if (dateError && isValidEntryDate(e.currentTarget.value)) setDateError('');
              }}
              className="h-11 w-full rounded-xl border border-[var(--color-border-subtle)] bg-white px-3 text-sm text-[var(--color-ink)]"
            />
            {dateError && <p className="text-xs font-bold text-[#9E2A1B]" role="alert">{dateError}</p>}
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-bold text-[var(--color-ink)]">الحالة الحالية للشجرة</span>
            <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="الحالة الحالية للشجرة">
              {careConditions.map(option => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={condition === option}
                  onClick={() => {
                    setCondition(option);
                    setConditionError('');
                  }}
                  className={`min-h-10 rounded-xl border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    condition === option
                      ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white'
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:border-[var(--color-primary)]'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
            {conditionError && <p className="text-xs font-bold text-[#9E2A1B]" role="alert">{conditionError}</p>}
          </div>

          <div className="space-y-1">
            <label htmlFor="care-note" className="block text-xs font-bold text-[var(--color-ink)]">
              ملاحظة قصيرة عن الرعاية
            </label>
            <textarea
              ref={observationRef}
              id="care-note"
              rows={2}
              maxLength={240}
              value={observation}
              placeholder="مثال: اتروت بمياه كافية وتم تنظيف الحوض من المخلفات..."
              onChange={e => {
                setObservation(e.currentTarget.value);
                if (observationError && e.currentTarget.value.trim()) setObservationError('');
              }}
              className="w-full rounded-xl border border-[var(--color-border-subtle)] bg-white p-2.5 text-sm text-[var(--color-ink)]"
            />
            {observationError && <p className="text-xs font-bold text-[#9E2A1B]" role="alert">{observationError}</p>}
          </div>

          <PhotoPicker
            id="care-photo"
            label="صورة توثيق للمتابعة (اختياري)"
            helpText="وجود صورة بيحتسب التاريخ ضمن الـ ٣ تواريخ المطلوبة للشارة."
            photo={photo}
            disabled={saving}
            onChange={setPhoto}
          />

          <button
            type="submit"
            disabled={saving || !effectiveTreeId}
            className="min-h-11 w-full rounded-xl bg-[var(--color-sprout)] px-4 text-xs font-bold text-white hover:bg-[var(--color-primary)] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'جاري الحفظ على الجهاز…' : 'سجّل متابعة الرعاية على الجهاز'}
          </button>
        </form>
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

      {/* Tracked Trees Progress */}
      <div className="space-y-2 border-t border-[var(--color-border-subtle)] pt-3">
        <h3 className="font-display text-xs font-bold text-[var(--color-ink)]">
          الأشجار المتابَعة ({formatArNumber(trackedTrees.length)})
        </h3>
        {loading ? (
          <p className="text-xs text-[var(--color-ink-muted)]" role="status">جاري تحميل المتابعات…</p>
        ) : trackedTrees.length === 0 ? (
          <p className="text-xs text-[var(--color-ink-muted)]">لسه مفيش أشجار متسجل لها متابعة رعاية على المتصفح ده.</p>
        ) : (
          <ul className="space-y-2.5">
            {trackedTrees.map(item => (
              <li
                key={item.treeId}
                className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-3 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <strong className="text-xs font-bold text-[var(--color-primary)]">
                    {item.tree.properties.name}
                  </strong>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      item.hasTrialBadge
                        ? 'bg-[var(--color-primary)] text-white'
                        : 'bg-[var(--color-sun-soft)] text-[var(--color-sun-text)]'
                    }`}
                  >
                    <Award className="h-3 w-3" />
                    <span>
                      {item.hasTrialBadge
                        ? 'استمرار في الرعاية'
                        : `${formatArNumber(item.documentedPhotoDateCount)} / ${formatArNumber(provisionalPhotoDatesTarget)} تواريخ بصورة`}
                    </span>
                  </span>
                </div>

                {/* 3-step visual dots */}
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: provisionalPhotoDatesTarget }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-2 flex-1 rounded-full ${
                        idx < item.documentedPhotoDateCount
                          ? 'bg-[var(--color-sprout)]'
                          : 'bg-[var(--color-border-subtle)]'
                      }`}
                    />
                  ))}
                </div>

                <p className="text-[11px] text-[var(--color-ink-muted)]">
                  آخر متابعة: {formatArDate(item.latestDate)} · {item.latestCondition}
                </p>
                <p className="text-xs text-[var(--color-ink)] break-words">{item.latestObservation}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Full Log History */}
      {visibleLogs.length > 0 && (
        <div className="space-y-2 border-t border-[var(--color-border-subtle)] pt-3">
          <h3 className="font-display text-xs font-bold text-[var(--color-ink)]">
            سجل المتابعات المحفوظ ({formatArNumber(visibleLogs.length)})
          </h3>
          <ul className="space-y-2">
            {visibleLogs.map(log => {
              const tree = treeMap.get(log.treeId);
              return (
                <li
                  key={log.id}
                  className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-3 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                    <span className="font-bold text-[var(--color-primary)]">{tree?.properties.name ?? log.treeId}</span>
                    <time className="text-[var(--color-ink-muted)]" dateTime={log.followUpDate}>
                      {formatArDate(log.followUpDate)}
                    </time>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-[var(--color-canvas)] px-2 py-0.5 text-[10px] font-semibold">
                      {log.condition}
                    </span>
                    {log.photo && (
                      <span className="rounded-full bg-[var(--color-subtle)] px-2 py-0.5 text-[10px] font-bold text-[var(--color-primary)]">
                        موثّقة بصورة
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--color-ink)] break-words">{log.observation}</p>
                  {log.photo && thumbUrls[log.id] && !brokenThumbs[log.id] && (
                    <img
                      src={thumbUrls[log.id]}
                      alt={`صورة متابعة رعاية بتاريخ ${formatArDate(log.followUpDate)}`}
                      onError={() => markBroken(log.id)}
                      className="max-h-32 w-full rounded-xl object-cover bg-[var(--color-subtle)]"
                    />
                  )}
                  <button
                    type="button"
                    disabled={deletingId === log.id}
                    onClick={() => handleDelete(log.id)}
                    className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#9E2A1B]/40 bg-[#FDECEA]/60 px-2.5 text-[11px] font-semibold text-[#8C2316] hover:bg-[#FDECEA] cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>{deletingId === log.id ? 'جاري المسح…' : 'امسح المتابعة'}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
