import { Check, type LucideIcon } from 'lucide-react';
import type { ActionCategory, RoutineRecommendation } from '../../shared/types.ts';

interface RoutinePeriodSectionProps {
  heading: string;
  icon: LucideIcon;
  items: RoutineRecommendation[];
  loggedIds: Record<string, boolean>;
  onLogAction: (id: string, title: string, category: ActionCategory) => void;
}

export function RoutinePeriodSection({
  heading,
  icon: Icon,
  items,
  loggedIds,
  onLogAction,
}: RoutinePeriodSectionProps) {
  return (
    <section aria-label={`${heading} routine`} className="space-y-3">
      <div className="flex items-center gap-2">
        <Icon className="h-5 w-5 text-[#11382B]" aria-hidden="true" />
        <h2 className="text-lg font-semibold text-[#111C18]">{heading}</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {items.map((item) => {
          const isLogged = Boolean(loggedIds[item.id]);
          return (
            <article
              key={item.id}
              className="bg-white border border-[#E2E8E5] rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-semibold text-[#111C18]">{item.title}</h3>
                  <span className="text-xs text-[#5E7068] whitespace-nowrap shrink-0">
                    {item.effortOrCost}
                  </span>
                </div>

                <dl className="space-y-2.5 text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-[#11382B]">What to do</dt>
                    <dd className="text-[#111C18] mt-0.5">{item.whatToDo}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-[#11382B]">Why it is recommended</dt>
                    <dd className="text-[#4A5B54] mt-0.5">{item.whyRecommended}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-[#11382B]">How to implement</dt>
                    <dd className="text-[#4A5B54] mt-0.5">{item.howToImplement}</dd>
                  </div>
                </dl>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E2E8E5] text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-[#1F7A5C]">Environmental benefit</dt>
                    <dd className="text-xs text-[#4A5B54] mt-0.5 leading-relaxed">
                      {item.environmentalBenefit}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-[#111C18]">
                      Exposure &amp; health note
                    </dt>
                    <dd className="text-xs text-[#4A5B54] mt-0.5 leading-relaxed">
                      {item.healthConsideration}
                    </dd>
                  </div>
                </dl>
              </div>

              {item.impactCategory && (
                <div className="pt-3 border-t border-[#E2E8E5] flex items-center justify-between">
                  <span className="text-xs text-[#5E7068]">Completed this step today?</span>
                  <button
                    type="button"
                    disabled={isLogged}
                    onClick={() =>
                      onLogAction(item.id, item.title, item.impactCategory ?? 'clean_indoor_air')
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      isLogged
                        ? 'bg-[#E6F4EE] text-[#11382B]'
                        : 'border border-[#CBD5D0] text-[#11382B] hover:bg-[#F2FAF6]'
                    }`}
                  >
                    {isLogged && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    {isLogged ? 'Logged to My Impact' : 'Log to My Impact'}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
