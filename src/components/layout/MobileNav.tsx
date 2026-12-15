import { BookOpen, Building2, Home, Map, Sprout, Users } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import type { AppPage } from '@/types/domain';

const mobileItems: ReadonlyArray<{
  id: AppPage;
  href: string;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', href: '#home', label: 'الرئيسية', Icon: Home },
  { id: 'map', href: '#tree-map', label: 'الخريطة', Icon: Map },
  { id: 'planting', href: '#planting', label: 'شارك', Icon: Users },
  { id: 'guide', href: '#species-guide', label: 'الأشجار', Icon: BookOpen },
  { id: 'urban', href: '#urban-guide', label: 'الشوارع', Icon: Building2 },
  { id: 'rooftop', href: '#rooftop-guide', label: 'الأسطح', Icon: Sprout },
];

export function MobileNav() {
  const page = useAppStore(s => s.page);

  return (
    <nav
      aria-label="التنقل السريع على الموبايل"
      className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-border-subtle)] bg-[var(--color-surface)]/95 backdrop-blur-md px-1 py-1 shadow-[0_-4px_20px_rgba(15,46,34,0.08)]"
    >
      <div className="grid grid-cols-6 gap-0.5">
        {mobileItems.map(({ id, href, label, Icon }) => {
          const active = page === id;
          return (
            <a
              key={id}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-semibold ${
                active
                  ? 'bg-[var(--color-subtle)] text-[var(--color-primary)] font-bold'
                  : 'text-[var(--color-ink-muted)] hover:bg-[var(--color-canvas)]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate max-w-full">{label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
