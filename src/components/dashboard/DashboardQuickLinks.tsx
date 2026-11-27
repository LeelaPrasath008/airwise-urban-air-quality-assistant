import { ArrowRight, CalendarCheck, Home, Leaf, MessageSquare } from 'lucide-react';
import type { NavSection } from '../../shared/types.ts';

interface ShortcutConfig {
  section: NavSection;
  title: string;
  getDescription: (locationName: string, aqi: number) => string;
  icon: typeof CalendarCheck;
}

const DASHBOARD_SHORTCUTS: readonly ShortcutConfig[] = [
  {
    section: 'planner',
    title: 'Generate daily routine',
    getDescription: () =>
      'Personalize morning, afternoon, and evening steps for your commute and household.',
    icon: CalendarCheck,
  },
  {
    section: 'indoor',
    title: 'Optimize indoor air',
    getDescription: () =>
      'Check safe window ventilation timing, HEPA CADR sizing, and smoke source control.',
    icon: Home,
  },
  {
    section: 'alternatives',
    title: 'Find sustainable swaps',
    getDescription: () =>
      'Compare lower-emission alternatives with transparent CO2e and cost estimates.',
    icon: Leaf,
  },
  {
    section: 'assistant',
    title: 'Ask AIRWISE AI',
    getDescription: (locationName, aqi) =>
      `Get contextual answers grounded in ${locationName}'s AQI ${aqi}.`,
    icon: MessageSquare,
  },
];

interface DashboardQuickLinksProps {
  locationName: string;
  aqi: number;
  sectionHeadingLevel: 'h2' | 'h3';
  cardHeadingLevel: 'h3' | 'h4';
  onNavigate: (section: NavSection) => void;
}

export function DashboardQuickLinks({
  locationName,
  aqi,
  sectionHeadingLevel: SectionHeading,
  cardHeadingLevel: CardHeading,
  onNavigate,
}: DashboardQuickLinksProps) {
  return (
    <section aria-label="Recommended next actions">
      <SectionHeading className="text-lg font-semibold text-[#111C18] mb-3">
        Act on today&rsquo;s air quality
      </SectionHeading>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {DASHBOARD_SHORTCUTS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.section}
              type="button"
              onClick={() => onNavigate(item.section)}
              className="text-left bg-white border border-[#E2E8E5] rounded-xl p-5 hover:border-[#1F7A5C] hover:bg-[#F2FAF6]/40 transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <Icon className="h-5 w-5 text-[#11382B]" aria-hidden="true" />
                <CardHeading className="text-base font-semibold text-[#111C18]">
                  {item.title}
                </CardHeading>
                <p className="text-xs text-[#4A5B54] leading-relaxed">
                  {item.getDescription(locationName, aqi)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#11382B]">
                Open module
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
