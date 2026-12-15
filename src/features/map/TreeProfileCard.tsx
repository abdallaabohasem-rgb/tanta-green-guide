import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Award, BookHeart, Copy, Download, HeartHandshake, MapPin, QrCode, X } from 'lucide-react';
import { getTreeDisplayMeta, type Tree } from '@/data/treeData';
import { formatArDate, formatCoords, formatArNumber } from '@/lib/formatters';
import { useBlobUrls } from '@/lib/imageValidation';
import { buildCanonicalTreeUrl } from '@/lib/router';
import { provisionalPhotoDatesTarget, summarizeCareByTree, type CareFollowUpLog } from '@/lib/storage/careLogsStore';
import type { TreeStoryEntry } from '@/lib/storage/treeStoriesStore';

interface Props {
  tree: Tree;
  trees: Tree[];
  stories: TreeStoryEntry[];
  storiesLoading: boolean;
  careLogs: CareFollowUpLog[];
  dismissRef: React.RefObject<HTMLButtonElement | null>;
  onDismiss: () => void;
  onOpenStoryEditor: (treeId: string) => void;
  onOpenCareLogger: (treeId: string) => void;
}

type QrState =
  | { status: 'loading'; url: string; isLocalOnly: boolean }
  | { status: 'ready'; url: string; isLocalOnly: boolean; dataUrl: string }
  | { status: 'error'; url: string; isLocalOnly: boolean };

export function TreeProfileCard({
  tree,
  trees,
  stories,
  storiesLoading,
  careLogs,
  dismissRef,
  onDismiss,
  onOpenStoryEditor,
  onOpenCareLogger,
}: Props) {
  const treeId = String(tree.id);
  const meta = getTreeDisplayMeta(tree);
  const treeEntries = stories.filter(entry => entry.treeId === treeId);
  const careSummary = summarizeCareByTree(careLogs, trees).find(item => item.treeId === treeId);

  const { urls: thumbUrls, broken: brokenThumbs, markBroken } = useBlobUrls(treeEntries);
  const [qrState, setQrState] = useState<QrState>(() => {
    const { url, isLocalOnly } = buildCanonicalTreeUrl(tree.id);
    return { status: 'loading', url, isLocalOnly };
  });
  const [copyNotice, setCopyNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    const { url, isLocalOnly } = buildCanonicalTreeUrl(tree.id);
    setQrState({ status: 'loading', url, isLocalOnly });
    setCopyNotice('');

    QRCode.toDataURL(url, {
      width: 200,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#0F2E22', light: '#FFFFFF' },
    })
      .then(dataUrl => {
        if (!cancelled) setQrState({ status: 'ready', url, isLocalOnly, dataUrl });
      })
      .catch(() => {
        if (!cancelled) setQrState({ status: 'error', url, isLocalOnly });
      });

    return () => {
      cancelled = true;
    };
  }, [tree.id]);

  async function copyCanonicalUrl() {
    if (!navigator.clipboard?.writeText) {
      setCopyNotice('النسخ التلقائي غير متاح هنا. انسخ الرابط الظاهر يدويًا.');
      return;
    }
    try {
      await navigator.clipboard.writeText(qrState.url);
      setCopyNotice('اتنسخ رابط ملف الشجرة.');
    } catch {
      setCopyNotice('تعذّر النسخ التلقائي. انسخ الرابط الظاهر يدويًا.');
    }
  }

  function downloadQrPng() {
    if (qrState.status !== 'ready') return;
    const link = document.createElement('a');
    link.href = qrState.dataUrl;
    link.download = `tanta-tree-${treeId}-qr.png`;
    link.click();
  }

  return (
    <section className="space-y-4" aria-labelledby="selected-tree">
      <div className="flex items-center justify-between gap-2">
        <button
          ref={dismissRef}
          type="button"
          onClick={onDismiss}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-3 text-xs font-bold text-[var(--color-primary)] hover:bg-[var(--color-subtle)] cursor-pointer"
        >
          <X className="h-4 w-4" />
          <span>رجوع لقائمة الخريطة</span>
        </button>

        <span className="rounded-full bg-[var(--color-sun-soft)] px-3 py-1 text-xs font-bold text-[var(--color-sun-text)]">
          {tree.properties.status === 'تجريبية' ? 'بيانات تجريبية' : tree.properties.status}
        </span>
      </div>

      {/* Main Profile Header Card */}
      <div className="rounded-2xl border border-[var(--color-border-subtle)] border-s-4 border-s-[var(--color-primary)] bg-[var(--color-surface)] p-4 shadow-xs space-y-3">
        <div>
          <h2 id="selected-tree" className="font-display text-lg font-bold text-[var(--color-primary)]">
            {tree.properties.name}
          </h2>
          <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-[var(--color-ink-muted)]">
            <MapPin className="h-3.5 w-3.5 text-[var(--color-sprout)] shrink-0" />
            <span>{meta.areaLabel}</span>
          </p>
        </div>

        <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">{meta.plainNote}</p>

        <dl className="grid grid-cols-2 gap-2 rounded-xl bg-[var(--color-canvas)] p-3 text-xs">
          <div>
            <dt className="text-[var(--color-ink-muted)]">معرّف الشجرة</dt>
            <dd className="mt-0.5 font-bold text-[var(--color-ink)]" dir="ltr">
              {tree.id}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--color-ink-muted)]">الإحداثيات</dt>
            <dd className="mt-0.5 font-bold text-[var(--color-ink)]" dir="ltr">
              {formatCoords([tree.geometry.coordinates[0], tree.geometry.coordinates[1]])}
            </dd>
          </div>
        </dl>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => onOpenStoryEditor(treeId)}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-3 text-xs font-bold text-white hover:bg-[var(--color-primary-hover)] cursor-pointer"
          >
            <BookHeart className="h-4 w-4 shrink-0" />
            <span>أضف حكاية</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenCareLogger(treeId)}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--color-primary-mid)] bg-[var(--color-subtle)] px-3 text-xs font-bold text-[var(--color-primary)] hover:bg-[#dfeadd] cursor-pointer"
          >
            <HeartHandshake className="h-4 w-4 shrink-0" />
            <span>سجّل متابعة رعاية</span>
          </button>
        </div>
      </div>

      {/* Care Continuity Summary */}
      <section className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-[var(--color-primary)] flex items-center gap-1.5">
            <Award className="h-4 w-4 text-[var(--color-sprout)]" />
            <span>متابعة الرعاية على الجهاز</span>
          </h3>
          {careSummary?.hasTrialBadge && (
            <span className="rounded-full bg-[var(--color-primary)] px-2.5 py-0.5 text-[11px] font-bold text-white">
              شارة استمرار في الرعاية
            </span>
          )}
        </div>
        {careSummary ? (
          <div className="space-y-1.5 text-xs">
            <p className="text-[var(--color-ink)]">
              آخر حالة: <strong>{careSummary.latestCondition}</strong> ({formatArDate(careSummary.latestDate)})
            </p>
            <p className="text-[var(--color-ink-muted)]">
              التوثيق بالصور: {formatArNumber(careSummary.documentedPhotoDateCount)} من{' '}
              {formatArNumber(provisionalPhotoDatesTarget)} تواريخ مختلفة · إجمالي السجلات:{' '}
              {formatArNumber(careSummary.totalLogs)}
            </p>
          </div>
        ) : (
          <p className="text-xs text-[var(--color-ink-muted)]">
            لسه مفيش متابعات رعاية مسجلة للشجرة دي على المتصفح ده.
          </p>
        )}
      </section>

      {/* Tree Story & Dated Photos Timeline */}
      <section className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 space-y-3" aria-labelledby="tree-timeline-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="tree-timeline-heading" className="font-display text-sm font-bold text-[var(--color-primary)]">
            حكاية الشجرة والصور المؤرخة
          </h3>
          <span className="rounded-full bg-[var(--color-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]">
            محفوظة على الجهاز فقط
          </span>
        </div>

        {storiesLoading ? (
          <p className="text-xs text-[var(--color-ink-muted)]" role="status">
            جاري تحميل حكايات الشجرة…
          </p>
        ) : treeEntries.length === 0 ? (
          <p className="text-xs text-[var(--color-ink-muted)]">
            لسه مفيش حكايات أو صور نمو محفوظة على الجهاز ده للشجرة دي.
          </p>
        ) : (
          <ol className="space-y-3 border-s-2 border-[var(--color-sprout)] ps-3">
            {treeEntries.map(entry => (
              <li key={entry.id} className="space-y-1.5">
                <time className="block text-xs font-bold text-[var(--color-primary)]" dateTime={entry.entryDate}>
                  {formatArDate(entry.entryDate)}
                </time>
                <p className="text-xs leading-relaxed text-[var(--color-ink)] break-words">{entry.story}</p>
                {entry.photo && (
                  <div>
                    {brokenThumbs[entry.id] ? (
                      <span className="inline-block rounded-lg bg-[var(--color-subtle)] px-3 py-2 text-xs text-[var(--color-ink-muted)]">
                        تعذّر عرض الصورة
                      </span>
                    ) : thumbUrls[entry.id] ? (
                      <img
                        src={thumbUrls[entry.id]}
                        alt={`صورة مؤرخة لـ ${tree.properties.name} بتاريخ ${formatArDate(entry.entryDate)}`}
                        onError={() => markBroken(entry.id)}
                        className="max-h-40 w-full rounded-xl object-cover bg-[var(--color-subtle)]"
                      />
                    ) : (
                      <span className="inline-block text-xs text-[var(--color-ink-muted)]">جاري تجهيز الصورة…</span>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* QR Code Box */}
      <section className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 space-y-3" aria-labelledby="tree-qr-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="tree-qr-heading" className="font-display text-sm font-bold text-[var(--color-primary)] flex items-center gap-1.5">
            <QrCode className="h-4 w-4" />
            <span>رمز QR لملف الشجرة</span>
          </h3>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              qrState.isLocalOnly
                ? 'bg-[var(--color-sun-soft)] text-[var(--color-sun-text)]'
                : 'bg-[var(--color-subtle)] text-[var(--color-primary)]'
            }`}
          >
            {qrState.isLocalOnly ? 'معاينة محلية (localhost)' : 'رابط مباشر للشجرة'}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
          {qrState.isLocalOnly
            ? 'الرمز ده مولّد محليًا لرابط المعاينة على الجهاز ده فقط (localhost)، ومش هيفتح على جهاز أو موبايل تاني غير لما الموقع يتنشر أو يتضبط له رابط عام.'
            : 'الرمز ده مولّد محليًا على المتصفح لفتح ملف الشجرة دي مباشرة على الرابط العام المحدّد.'}
        </p>

        {qrState.status === 'loading' && (
          <p className="text-xs text-[var(--color-ink-muted)]" role="status">
            جاري تجهيز رمز QR محليًا…
          </p>
        )}
        {qrState.status === 'error' && (
          <p className="text-xs font-semibold text-[#9E2A1B]" role="alert">
            تعذّر توليد رمز QR محليًا. تقدر تستخدم الرابط الظاهر تحت.
          </p>
        )}
        {qrState.status === 'ready' && (
          <div className="mx-auto w-fit rounded-2xl border border-[var(--color-border-subtle)] bg-white p-2.5 shadow-2xs">
            <img
              src={qrState.dataUrl}
              width={184}
              height={184}
              alt={`رمز QR يفتح ملف ${tree.properties.name}`}
              className="block max-w-full h-auto"
            />
          </div>
        )}

        <p className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)] px-3 py-2 text-[11px] break-all">
          <code dir="ltr">{qrState.url}</code>
        </p>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copyCanonicalUrl}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--color-primary)] bg-[var(--color-surface)] px-3 text-xs font-bold text-[var(--color-primary)] hover:bg-[var(--color-subtle)] cursor-pointer"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>انسخ الرابط</span>
          </button>
          {qrState.status === 'ready' && (
            <button
              type="button"
              onClick={downloadQrPng}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--color-primary)] px-3 text-xs font-bold text-white hover:bg-[var(--color-primary-hover)] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>تحميل الرمز PNG</span>
            </button>
          )}
        </div>
        {copyNotice && (
          <p className="text-xs font-medium text-[var(--color-primary)]" role="status">
            {copyNotice}
          </p>
        )}
      </section>
    </section>
  );
}
