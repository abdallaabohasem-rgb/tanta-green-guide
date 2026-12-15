import { useEffect } from 'react';
import { Download, HardDrive, ShieldCheck, X } from 'lucide-react';
import { formatArNumber } from '@/lib/formatters';
import { useAppStore } from '@/store/useAppStore';

export function LocalDataModal() {
  const open = useAppStore(s => s.localDataModalOpen);
  const setOpen = useAppStore(s => s.setLocalDataModalOpen);
  const savedDraft = useAppStore(s => s.savedDraft);
  const shadeNeeds = useAppStore(s => s.shadeNeeds);
  const pendingTrees = useAppStore(s => s.pendingTrees);
  const treeStories = useAppStore(s => s.treeStories);
  const careLogs = useAppStore(s => s.careLogs);
  const initiativeState = useAppStore(s => s.initiativeState);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  if (!open) return null;

  function exportJsonBackup() {
    const payload = {
      exportedAt: new Date().toISOString(),
      source: 'tanta-green-guide (device-local backup)',
      plantingDraft: savedDraft,
      shadeNeeds,
      pendingTrees: pendingTrees.map(({ photo: _photo, ...rest }) => ({
        ...rest,
        note: 'Photo blob stored in browser IndexedDB',
      })),
      treeStories: treeStories.map(({ photo: _photo, ...rest }) => rest),
      careLogs: careLogs.map(({ photo: _photo, ...rest }) => rest),
      streetInitiative: initiativeState,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tanta-green-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  const rows = [
    { label: 'مسودة زراعة محفوظة', count: savedDraft ? 1 : 0, href: '#planting' },
    { label: 'بلاغات احتياج للظل', count: shadeNeeds.length, href: '#planting/shade' },
    { label: 'أشجار مضافة «بانتظار المراجعة»', count: pendingTrees.length, href: '#planting/add-tree' },
    { label: 'حكايات وصور نمو مؤرخة', count: treeStories.length, href: '#planting/story' },
    { label: 'متابعات رعاية مسجلة', count: careLogs.length, href: '#planting/care' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="local-data-modal-title"
      onClick={e => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="w-full max-w-lg rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-6 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[var(--color-subtle)] text-[var(--color-primary)]">
              <HardDrive className="h-5 w-5" />
            </div>
            <div>
              <h2 id="local-data-modal-title" className="font-display text-lg font-bold text-[var(--color-primary)]">
                مساهماتي على هذا الجهاز
              </h2>
              <p className="text-xs text-[var(--color-ink-muted)]">
                كل بياناتك محفوظة محليًا على متصفحك فقط دون خادم خارجي
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="إغلاق النافذة"
            className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--color-border-subtle)] text-[var(--color-ink)] hover:bg-[var(--color-canvas)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--color-primary)]/15 bg-[var(--color-subtle)] p-3.5 text-xs text-[var(--color-primary)] leading-relaxed">
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            لا نطلب تسجيل دخول، ولا نرفع صورك أو قياساتك إلى خادم عام حاليًا. يمكنك تصدير نسخة احتياطية من نصوص وإحداثيات مساهماتك في أي وقت.
          </span>
        </div>

        <ul className="divide-y divide-[var(--color-border-subtle)] rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-canvas)]">
          {rows.map(row => (
            <li key={row.label} className="flex items-center justify-between px-4 py-3 text-sm">
              <a
                href={row.href}
                onClick={() => setOpen(false)}
                className="font-medium text-[var(--color-ink)] hover:text-[var(--color-primary)] hover:underline underline-offset-4"
              >
                {row.label}
              </a>
              <span className="rounded-full bg-[var(--color-surface)] px-2.5 py-0.5 text-xs font-bold text-[var(--color-primary)] ring-1 ring-[var(--color-border-subtle)]">
                {formatArNumber(row.count)}
              </span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={exportJsonBackup}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--color-primary)] px-4 py-2 text-sm font-bold text-white hover:bg-[var(--color-primary-hover)] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>تحميل نسخة احتياطية (JSON)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
