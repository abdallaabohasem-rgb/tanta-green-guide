import type { Species } from '@/data/speciesData';

const attributes = [
  ['tierLabel', 'تصنيف البطاقة'],
  ['sun', 'الشمس'],
  ['minSidewalkLabel', 'عرض الشارع/الرصيف'],
  ['rootSafetyLabel', 'سلامة الجذور على البلاط'],
  ['height', 'الارتفاع عند النضج'],
  ['crown', 'عرض التاج'],
  ['water', 'الري'],
  ['soil', 'التربة والصرف'],
  ['benefit', 'الفائدة المتوقعة'],
  ['risk', 'المخاطر والصيانة'],
  ['evidence', 'الدليل المحلي'],
] as const;

export function SpeciesCompareMatrix({
  trees,
  onOpen,
}: {
  trees: Species[];
  onOpen: (id: string) => void;
}) {
  return (
    <div
      className="overflow-x-auto rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface)] shadow-xs"
      role="region"
      aria-label="جدول مقارنة الأنواع المختارة"
      tabIndex={0}
    >
      <table className="w-full min-w-[600px] border-collapse text-start text-xs sm:text-sm">
        <caption className="px-4 py-3 text-start text-xs font-medium text-[var(--color-ink-muted)]">
          مقارنة أولية من بطاقات الأنواع ومصادرها العلمية الموثقة
        </caption>
        <thead className="bg-[var(--color-subtle)] text-[var(--color-primary)]">
          <tr>
            <th scope="col" className="p-3.5 text-start font-bold">
              الخاصية
            </th>
            {trees.map(tree => (
              <th scope="col" key={tree.id} className="min-w-[160px] p-3.5 text-start font-bold">
                <a
                  href={`#species-${tree.id}`}
                  onClick={() => onOpen(tree.id)}
                  className="underline underline-offset-4 hover:text-[var(--color-primary-hover)]"
                >
                  {tree.name}
                </a>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {attributes.map(([key, label]) => (
            <tr key={key} className="border-t border-[var(--color-border-subtle)] align-top">
              <th
                scope="row"
                className="sticky start-0 bg-[#F2F4EA] p-3 text-start font-bold text-[var(--color-ink)]"
              >
                {label}
              </th>
              {trees.map(tree => (
                <td key={tree.id} className="p-3 leading-relaxed text-[var(--color-ink-muted)]">
                  {tree[key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
