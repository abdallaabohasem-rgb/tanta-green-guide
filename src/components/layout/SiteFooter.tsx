export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-4 py-8 pb-24 lg:pb-10">
      <div className="mx-auto flex max-w-[1320px] flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <img src="./brand/logo-mark.svg" width="26" height="26" alt="" />
            <strong className="font-display text-sm font-bold text-[var(--color-primary)]">
              دليل طنطا الأخضر للتشجير المستدام للشوارع
            </strong>
          </div>
          <p className="max-w-xl text-xs text-[var(--color-ink-muted)] leading-relaxed">
            منصة مجتمعية وبحثية قيد التطوير ضمن مسابقة كلية الهندسة بجامعة طنطا. الخريطة تعتمد على بيانات OpenStreetMap / OpenFreeMap وبعض النقاط والقياسات التجريبية المحفوظة على متصفحك.
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-[var(--color-primary)]" aria-label="روابط التذييل">
          <a href="#tree-map" className="hover:underline underline-offset-4">خريطة طنطا</a>
          <a href="#planting" className="hover:underline underline-offset-4">شارك في التشجير</a>
          <a href="#species-guide" className="hover:underline underline-offset-4">دليل الأنواع</a>
          <a href="#urban-guide" className="hover:underline underline-offset-4">مخططات الشوارع</a>
          <a href="#rooftop-guide" className="hover:underline underline-offset-4">زراعة الأسطح</a>
        </nav>
      </div>
    </footer>
  );
}
