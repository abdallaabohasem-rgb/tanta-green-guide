import { useEffect, useRef } from 'react';
import { BookHeart, Camera, HeartHandshake, MapPinPlus, SunMedium, Users } from 'lucide-react';
import { participateHash } from '@/lib/router';
import { useAppStore } from '@/store/useAppStore';
import type { ParticipateSection } from '@/types/domain';
import { AddTreeTool } from './AddTreeTool';
import { CareContinuityTool } from './CareContinuityTool';
import { PlantTreeWizard } from './PlantTreeWizard';
import { ShadeNeedTool } from './ShadeNeedTool';
import { StreetInitiativeTool } from './StreetInitiativeTool';
import { TreeStoryTool } from './TreeStoryTool';

export const participateTabs: ReadonlyArray<{
  id: ParticipateSection;
  label: string;
  href: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'plant', label: 'ازرع شجرة', href: participateHash('plant'), Icon: MapPinPlus },
  { id: 'shade', label: 'محتاجين ظل هنا', href: participateHash('shade'), Icon: SunMedium },
  { id: 'add-tree', label: 'أضف شجرة من شارعك', href: participateHash('add-tree'), Icon: Camera },
  { id: 'story', label: 'حكاية الشجرة وQR', href: participateHash('story'), Icon: BookHeart },
  { id: 'care', label: 'الاستمرار في الرعاية', href: participateHash('care'), Icon: HeartHandshake },
  { id: 'initiative', label: 'شجّروا شارعكم', href: participateHash('initiative'), Icon: Users },
];

export function ParticipateTabsBar() {
  const section = useAppStore(s => s.participateSection);
  const activeTabRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      activeTabRef.current?.scrollIntoView({
        behavior: 'auto',
        block: 'nearest',
        inline: 'nearest',
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [section]);

  return (
    <section
      className="border-b border-[var(--color-border-subtle)] bg-[var(--color-surface)] px-3 py-2 sm:px-6"
      aria-labelledby="planting-heading"
    >
      <div className="mx-auto flex max-w-[1360px] flex-col gap-2 md:flex-row md:items-center md:gap-4">
        <h1
          id="planting-heading"
          tabIndex={-1}
          className="font-display shrink-0 text-sm sm:text-base font-bold text-[var(--color-primary)]"
        >
          شارك في تشجير طنطا
        </h1>
        <nav
          className="custom-scroll flex flex-nowrap gap-1.5 overflow-x-auto pb-1 md:pb-0"
          aria-label="أقسام شارك في تشجير طنطا"
        >
          {participateTabs.map(({ id, label, href, Icon }) => {
            const active = section === id;
            return (
              <a
                key={id}
                href={href}
                ref={active ? activeTabRef : undefined}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold whitespace-nowrap ${
                  active
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-2xs'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-canvas)] text-[var(--color-primary)] hover:bg-[var(--color-subtle)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </a>
            );
          })}
        </nav>
      </div>
    </section>
  );
}

export function ParticipateWorkspace() {
  const section = useAppStore(s => s.participateSection);

  return (
    <div className="space-y-4">
      {section === 'plant' && <PlantTreeWizard />}
      {section === 'shade' && <ShadeNeedTool />}
      {section === 'add-tree' && <AddTreeTool />}
      {section === 'story' && <TreeStoryTool />}
      {section === 'care' && <CareContinuityTool />}
      {section === 'initiative' && <StreetInitiativeTool />}
    </div>
  );
}
