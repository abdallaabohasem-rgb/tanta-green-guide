import { useRef, useState, type FormEvent } from 'react';
import { QrCode, Trash2 } from 'lucide-react';
import { PhotoPicker } from '@/components/ui/PhotoPicker';
import { formatArDate, formatArNumber, isValidEntryDate } from '@/lib/formatters';
import { useBlobUrls } from '@/lib/imageValidation';
import { treeHashForId } from '@/lib/router';
import { useAppStore } from '@/store/useAppStore';

export function TreeStoryTool() {
  const trees = useAppStore(s => s.trees);
  const treesState = useAppStore(s => s.treesState);
  const selectedTreeId = useAppStore(s => s.storyEditorTreeId);
  const invalidStoryLink = useAppStore(s => s.invalidStoryLink);
  const story = useAppStore(s => s.storyDraftText);
  const entryDate = useAppStore(s => s.storyDraftDate);
  const photo = useAppStore(s => s.storyDraftPhoto);
  const entries = useAppStore(s => s.treeStories);
  const loading = useAppStore(s => s.treeStoriesLoading);
  const saving = useAppStore(s => s.treeStorySaving);
  const notice = useAppStore(s => s.treeStoryNotice);

  const selectStoryTreeId = useAppStore(s => s.selectStoryTreeId);
  const setStory = useAppStore(s => s.setStoryDraftText);
  const setDate = useAppStore(s => s.setStoryDraftDate);
  const setPhoto = useAppStore(s => s.setStoryDraftPhoto);
  const saveTreeStory = useAppStore(s => s.saveTreeStory);
  const removeTreeStory = useAppStore(s => s.removeTreeStory);

  const [treeError, setTreeError] = useState('');
  const [dateError, setDateError] = useState('');
  const [storyError, setStoryError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const selectRef = useRef<HTMLSelectElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const storyRef = useRef<HTMLTextAreaElement>(null);

  const { urls: thumbUrls, broken: brokenThumbs, markBroken } = useBlobUrls(entries);

  const hasInvalidLink =
    invalidStoryLink ||
    (Boolean(selectedTreeId) && treesState === 'ready' && !trees.some(tree => String(tree.id) === selectedTreeId));

  const matchedSelectedTree = Boolean(
    selectedTreeId && trees.some(tree => String(tree.id) === selectedTreeId)
  );
  const effectiveTreeId = hasInvalidLink
    ? ''
    : matchedSelectedTree
      ? selectedTreeId
      : trees[0]
        ? String(trees[0].id)
        : '';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    let firstInvalid: HTMLElement | null = null;
    if (!effectiveTreeId) {
      setTreeError('اختار شجرة موجودة من القائمة الأول.');
      firstInvalid = selectRef.current;
    } else {
      setTreeError('');
    }

    if (!isValidEntryDate(entryDate)) {
      setDateError('اختار تاريخ صحيح للحكاية أو صورة النمو.');
      if (!firstInvalid) firstInvalid = dateRef.current;
    } else {
      setDateError('');
    }

    if (!story.trim()) {
      setStoryError('اكتب حكاية الشجرة أو وصفًا للنمو قبل الحفظ (ما ينفعش يبقى فاضي).');
      if (!firstInvalid) firstInvalid = storyRef.current;
    } else {
      setStoryError('');
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    await saveTreeStory({
      treeId: effectiveTreeId,
      story,
      entryDate,
      photo,
    });
  }

  async function handleDelete(id: string) {
    if (deletingId) return;
    setDeletingId(id);
    try {
      await removeTreeStory(id);
    } finally {
      setDeletingId(null);
    }
  }

  const treeNames = new Map(trees.map(tree => [String(tree.id), tree.properties.name]));

  return (
    <section className="space-y-4" aria-labelledby="tree-story-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="tree-story-heading" tabIndex={-1} className="font-display text-lg font-bold text-[var(--color-primary)]">
          حكاية الشجرة ورمز QR
        </h2>
        <span className="rounded-full bg-[var(--color-subtle)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-primary)]">
          حفظ على الجهاز فقط
        </span>
      </div>

      <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
        أضف قصة زراعة أو ذكرى أو صورة نمو مؤرخة لأي شجرة موجودة من العينة. المشاركات بتتربط بمعرّف الشجرة الثابت وتظهر فورًا في ملفها ورمز QR.
      </p>

      {hasInvalidLink && (
        <p id="story-invalid-link-error" className="rounded-xl bg-[#FDECEA] p-3 text-xs font-semibold text-[#8C2316]" role="alert">
          رابط الشجرة المطلوب غير صالح أو الشجرة مش موجودة في خريطة الأشجار الحالية. اختار شجرة موجودة من القائمة قبل الحفظ.
        </p>
      )}
      {treesState === 'loading' && (
        <p className="text-xs text-[var(--color-ink-muted)]" role="status">
          جاري تحميل قائمة الأشجار…
        </p>
      )}
      {treesState === 'error' && (
        <p className="rounded-xl bg-[#FDECEA] p-3 text-xs font-semibold text-[#8C2316]" role="alert">
          تعذّر تحميل قائمة الأشجار الحالية لإضافة حكاية.
        </p>
      )}

      {treesState === 'ready' && (
        <form onSubmit={handleSubmit} noValidate className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 space-y-3">
          <div className="space-y-1">
            <label htmlFor="story-tree-id" className="block text-xs font-bold text-[var(--color-ink)]">
              الشجرة الموجودة
            </label>
            <select
              ref={selectRef}
              id="story-tree-id"
              value={effectiveTreeId}
              onChange={e => {
                selectStoryTreeId(e.currentTarget.value);
                if (treeError) setTreeError('');
              }}
              aria-invalid={Boolean(treeError || hasInvalidLink)}
              className="h-11 w-full rounded-xl border border-[var(--color-border-subtle)] bg-white px-2.5 text-sm text-[var(--color-ink)]"
            >
              {!effectiveTreeId && (
                <option value="" disabled>
                  -- اختار شجرة موجودة من القائمة --
                </option>
              )}
              {trees.map(tree => (
                <option key={tree.id} value={String(tree.id)}>
                  {tree.properties.name} ({tree.id})
                </option>
              ))}
            </select>
            {treeError && (
              <p className="text-xs font-bold text-[#9E2A1B]" role="alert">
                {treeError}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="story-date" className="block text-xs font-bold text-[var(--color-ink)]">
              تاريخ الحكاية أو الصورة
            </label>
            <input
              ref={dateRef}
              id="story-date"
              type="date"
              value={entryDate}
              onChange={e => {
                setDate(e.currentTarget.value);
                if (dateError && isValidEntryDate(e.currentTarget.value)) setDateError('');
              }}
              aria-invalid={Boolean(dateError)}
              className="h-11 w-full rounded-xl border border-[var(--color-border-subtle)] bg-white px-3 text-sm text-[var(--color-ink)]"
            />
            {dateError && (
              <p className="text-xs font-bold text-[#9E2A1B]" role="alert">
                {dateError}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="story-text" className="block text-xs font-bold text-[var(--color-ink)]">
              حكاية الشجرة أو ملاحظة النمو
            </label>
            <p className="text-[11px] text-[var(--color-ink-muted)]">
              مثال: اتزرعت قدام البيت سنة ٢٠١٩ وبقت تظلل ممر المشاة وقت الظهر.
            </p>
            <textarea
              ref={storyRef}
              id="story-text"
              rows={3}
              maxLength={500}
              value={story}
              onChange={e => {
                setStory(e.currentTarget.value);
                if (storyError && e.currentTarget.value.trim()) setStoryError('');
              }}
              aria-invalid={Boolean(storyError)}
              className="w-full rounded-xl border border-[var(--color-border-subtle)] bg-white p-2.5 text-sm text-[var(--color-ink)]"
            />
            {storyError && (
              <p className="text-xs font-bold text-[#9E2A1B]" role="alert">
                {storyError}
              </p>
            )}
          </div>

          <PhotoPicker
            id="story-photo"
            label="صورة مؤرخة للنمو (اختياري)"
            helpText="صورة JPG أو PNG أو WebP أو GIF أو AVIF بحد أقصى ٥ ميجابايت."
            photo={photo}
            disabled={saving}
            onChange={setPhoto}
          />

          <button
            type="submit"
            disabled={saving || !effectiveTreeId}
            className="min-h-11 w-full rounded-xl bg-[var(--color-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'جاري الحفظ على الجهاز…' : 'احفظ الحكاية على الجهاز'}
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

      <div className="space-y-2 border-t border-[var(--color-border-subtle)] pt-3">
        <h3 className="font-display text-xs font-bold text-[var(--color-ink)]">
          الحكايات المحفوظة على هذا المتصفح ({formatArNumber(entries.length)})
        </h3>
        {loading ? (
          <p className="text-xs text-[var(--color-ink-muted)]" role="status">
            جاري تحميل الحكايات…
          </p>
        ) : entries.length === 0 ? (
          <p className="text-xs text-[var(--color-ink-muted)]">لسه مفيش حكايات أو صور نمو محفوظة على المتصفح ده.</p>
        ) : (
          <ul className="space-y-2.5">
            {entries.map(entry => (
              <li
                key={entry.id}
                className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-3 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="rounded-full bg-[var(--color-subtle)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-primary)]">
                    {treeNames.get(entry.treeId) ?? entry.treeId}
                  </span>
                  <time className="text-[11px] font-semibold text-[var(--color-ink-muted)]" dateTime={entry.entryDate}>
                    {formatArDate(entry.entryDate)}
                  </time>
                </div>

                <p className="text-xs leading-relaxed text-[var(--color-ink)] break-words">{entry.story}</p>

                {entry.photo && (
                  <div>
                    {brokenThumbs[entry.id] ? (
                      <span className="inline-block rounded-lg bg-[var(--color-subtle)] px-3 py-1.5 text-xs text-[var(--color-ink-muted)]">
                        تعذّر عرض الصورة
                      </span>
                    ) : thumbUrls[entry.id] ? (
                      <img
                        src={thumbUrls[entry.id]}
                        alt={`صورة مؤرخة لـ ${treeNames.get(entry.treeId) ?? entry.treeId}`}
                        onError={() => markBroken(entry.id)}
                        className="max-h-36 w-full rounded-xl object-cover bg-[var(--color-subtle)]"
                      />
                    ) : null}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={treeHashForId(entry.treeId)}
                    className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--color-primary)] bg-[var(--color-subtle)] px-3 text-xs font-bold text-[var(--color-primary)] hover:bg-[#dce8dc]"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    <span>افتح ملف الشجرة وQR</span>
                  </a>
                  <button
                    type="button"
                    disabled={deletingId === entry.id}
                    onClick={() => handleDelete(entry.id)}
                    className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-[#9E2A1B]/40 bg-[#FDECEA]/60 px-3 text-xs font-semibold text-[#8C2316] hover:bg-[#FDECEA] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{deletingId === entry.id ? 'جاري المسح…' : 'امسح'}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
