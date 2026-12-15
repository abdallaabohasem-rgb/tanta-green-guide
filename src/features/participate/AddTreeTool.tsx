import { useRef, useState, type FormEvent } from 'react';
import { MapPin, PlusCircle, Trash2 } from 'lucide-react';
import { PhotoPicker } from '@/components/ui/PhotoPicker';
import { formatArDateTime, formatArNumber, formatCoords } from '@/lib/formatters';
import { useBlobUrls } from '@/lib/imageValidation';
import { useAppStore } from '@/store/useAppStore';

export function AddTreeTool() {
  const submissions = useAppStore(s => s.pendingTrees);
  const loading = useAppStore(s => s.pendingTreesLoading);
  const pickingMode = useAppStore(s => s.pickingMode);
  const draftOpen = useAppStore(s => s.addTreeDraftOpen);
  const draftLocation = useAppStore(s => s.addTreeDraftLocation);
  const description = useAppStore(s => s.addTreeDescription);
  const photo = useAppStore(s => s.addTreePhoto);
  const saving = useAppStore(s => s.addTreeSaving);
  const notice = useAppStore(s => s.addTreeNotice);

  const startReport = useAppStore(s => s.startAddTreeReport);
  const startMovingPoint = useAppStore(s => s.startMovingAddTreePoint);
  const cancelPicking = useAppStore(s => s.cancelPicking);
  const cancelDraft = useAppStore(s => s.cancelAddTreeDraft);
  const setDescription = useAppStore(s => s.setAddTreeDescription);
  const setPhoto = useAppStore(s => s.setAddTreePhoto);
  const saveAddTree = useAppStore(s => s.saveAddTree);
  const removePendingTree = useAppStore(s => s.removePendingTree);
  const setFocusLocation = useAppStore(s => s.setFocusLocation);

  const [descriptionError, setDescriptionError] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const descriptionRef = useRef<HTMLInputElement>(null);
  const photoButtonRef = useRef<HTMLButtonElement>(null);
  const { urls: thumbUrls, broken: brokenThumbs, markBroken } = useBlobUrls(submissions);

  const picking = pickingMode === 'add-tree';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draftLocation || saving) return;

    let hasError = false;
    if (!description.trim()) {
      setDescriptionError('اكتب اسم قصير أو وصف للشجرة قبل الحفظ.');
      descriptionRef.current?.focus();
      hasError = true;
    } else {
      setDescriptionError('');
    }

    if (!photo) {
      setPhotoError('أرفق صورة واحدة للشجرة من الكاميرا أو المعرض قبل الحفظ.');
      if (!hasError) photoButtonRef.current?.focus();
      hasError = true;
    } else {
      setPhotoError('');
    }

    if (hasError) return;
    await saveAddTree();
  }

  async function handleDelete(id: string) {
    if (deletingId) return;
    setDeletingId(id);
    try {
      await removePendingTree(id);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="space-y-4" aria-labelledby="add-tree-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="add-tree-heading" tabIndex={-1} className="font-display text-lg font-bold text-[var(--color-primary)]">
          أضف شجرة من شارعك
        </h2>
        {!draftOpen && (
          <button
            type="button"
            onClick={() => {
              setDescriptionError('');
              setPhotoError('');
              startReport();
            }}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--color-sprout)] px-3.5 text-xs font-bold text-white hover:bg-[var(--color-primary)] cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            <span>أضف شجرة جديدة</span>
          </button>
        )}
      </div>

      <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
        صوّر شجرة موجودة وحدد مكانها على الخريطة. الإضافات بتتحفظ محليًا بحالة «بانتظار المراجعة»، ومش بتظهر على الخريطة العامة غير بعد المراجعة مستقبلًا.
      </p>

      {draftOpen && (
        <div className="rounded-2xl border border-[var(--color-sprout)]/35 bg-[var(--color-surface)] p-4 space-y-3">
          {picking && !draftLocation && (
            <div className="space-y-2.5">
              <p className="rounded-xl bg-[var(--color-subtle)] p-3 text-xs font-semibold text-[var(--color-primary)]" role="status">
                اضغط على مكان الشجرة على الخريطة، أو حرّك الخريطة واضغط «اختار مركز الخريطة».
              </p>
              <button
                type="button"
                onClick={() => {
                  setDescriptionError('');
                  setPhotoError('');
                  cancelDraft();
                }}
                className="min-h-10 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] px-3 text-xs font-semibold cursor-pointer"
              >
                إلغاء الإضافة
              </button>
            </div>
          )}

          {draftLocation && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-ink)]">
                  <MapPin className="h-3.5 w-3.5 text-[var(--color-sprout)]" />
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
                      disabled={saving}
                      onClick={startMovingPoint}
                      className="min-h-9 rounded-lg border border-[var(--color-border-subtle)] px-2.5 text-xs font-semibold cursor-pointer"
                    >
                      حرّك النقطة
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setDescriptionError('');
                      setPhotoError('');
                      cancelDraft();
                    }}
                    className="min-h-9 rounded-lg border border-[var(--color-border-subtle)] px-2.5 text-xs font-semibold text-[var(--color-terracotta-text)] cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} noValidate className="space-y-3">
                <div className="space-y-1">
                  <label htmlFor="add-tree-name" className="block text-xs font-bold text-[var(--color-ink)]">
                    اسم الشجرة أو وصف قصير
                  </label>
                  <p id="add-tree-name-help" className="text-[11px] text-[var(--color-ink-muted)]">
                    مثال: شجرة فيكوس عند مدخل المدرسة، أو شجرة ظل بجانب موقف السيارات.
                  </p>
                  <input
                    ref={descriptionRef}
                    id="add-tree-name"
                    type="text"
                    maxLength={120}
                    value={description}
                    onChange={e => {
                      setDescription(e.currentTarget.value);
                      if (descriptionError && e.currentTarget.value.trim()) setDescriptionError('');
                    }}
                    aria-invalid={Boolean(descriptionError)}
                    className="h-11 w-full rounded-xl border border-[var(--color-border-subtle)] bg-white px-3 text-sm text-[var(--color-ink)]"
                  />
                  {descriptionError && (
                    <p className="text-xs font-bold text-[#9E2A1B]" role="alert">
                      {descriptionError}
                    </p>
                  )}
                </div>

                <PhotoPicker
                  id="add-tree-photo"
                  label="صورة الشجرة (صورة واحدة)"
                  helpText="اختار صورة من الكاميرا أو المعرض (JPG أو PNG أو WebP أو GIF أو AVIF، بحد أقصى ٥ ميجابايت)."
                  photo={photo}
                  disabled={saving}
                  requiredError={photoError}
                  buttonRef={photoButtonRef}
                  onChange={next => {
                    setPhoto(next);
                    if (next) setPhotoError('');
                  }}
                />

                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-11 w-full rounded-xl bg-[var(--color-primary)] px-4 text-xs font-bold text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'جاري الحفظ على الجهاز…' : 'احفظ الشجرة «بانتظار المراجعة»'}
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
          شجر شارعك «بانتظار المراجعة» ({formatArNumber(submissions.length)})
        </h3>
        {loading ? (
          <p className="text-xs text-[var(--color-ink-muted)]" role="status">
            جاري تحميل الإضافات المحفوظة…
          </p>
        ) : submissions.length === 0 ? (
          <p className="text-xs text-[var(--color-ink-muted)]">لسه مفيش أشجار مضافة من شارعك محفوظة على المتصفح ده.</p>
        ) : (
          <ul className="space-y-2.5">
            {submissions.map(item => (
              <li
                key={item.id}
                className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-3 space-y-2.5"
              >
                {brokenThumbs[item.id] ? (
                  <span className="grid h-24 place-items-center rounded-xl bg-[var(--color-subtle)] text-xs text-[var(--color-ink-muted)]">
                    تعذّر عرض الصورة
                  </span>
                ) : thumbUrls[item.id] ? (
                  <img
                    src={thumbUrls[item.id]}
                    alt={`صورة الشجرة: ${item.description}`}
                    onError={() => markBroken(item.id)}
                    className="max-h-36 w-full rounded-xl object-cover bg-[var(--color-subtle)]"
                  />
                ) : null}

                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-[var(--color-sun-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--color-sun-text)]">
                    {item.status}
                  </span>
                  <span className="rounded-full bg-[var(--color-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]">
                    محفوظة على الجهاز
                  </span>
                </div>

                <strong className="block text-sm font-bold text-[var(--color-ink)] break-words">
                  {item.description}
                </strong>

                <p className="text-[11px] text-[var(--color-ink-muted)]">
                  الموقع: <bdi dir="ltr">{formatCoords(item.location)}</bdi> ·{' '}
                  <time dateTime={item.createdAt}>{formatArDateTime(item.createdAt)}</time>
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setFocusLocation([...item.location])}
                    className="min-h-10 flex-1 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] px-3 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-subtle)] cursor-pointer"
                  >
                    اعرض على الخريطة
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === item.id}
                    onClick={() => handleDelete(item.id)}
                    className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl border border-[#9E2A1B]/40 bg-[#FDECEA]/60 px-3 text-xs font-semibold text-[#8C2316] hover:bg-[#FDECEA] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{deletingId === item.id ? 'جاري المسح…' : 'امسح'}</span>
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
