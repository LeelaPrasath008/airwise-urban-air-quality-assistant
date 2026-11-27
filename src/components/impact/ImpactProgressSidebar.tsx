import { Award } from 'lucide-react';
import type { ImpactProgressSummary } from '../../shared/sustainability.ts';

interface ImpactProgressSidebarProps {
  weeklyBuckets: ImpactProgressSummary['weeklyBuckets'];
  milestones: ImpactProgressSummary['milestones'];
}

export function ImpactProgressSidebar({
  weeklyBuckets,
  milestones,
}: ImpactProgressSidebarProps) {
  const maxBucketCo2 = Math.max(5, ...weeklyBuckets.map((b) => b.co2Kg));

  return (
    <div className="lg:col-span-5 space-y-5">
      <section
        aria-label="4-week progress trend"
        className="bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-4"
      >
        <div>
          <h2 className="text-base font-semibold text-[#111C18]">4-week estimated progress</h2>
          <p className="text-xs text-[#5E7068]">Estimated kg CO₂e avoided per week</p>
        </div>

        <div className="space-y-3">
          {weeklyBuckets.map((bucket) => {
            const widthPct = Math.round((bucket.co2Kg / maxBucketCo2) * 100);
            return (
              <div key={bucket.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#4A5B54]">{bucket.label}</span>
                  <span className="font-mono tabular-nums font-medium text-[#111C18]">
                    {bucket.co2Kg} kg · {bucket.count} act.
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#E9EFEC] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1F7A5C] transition-all"
                    style={{ width: `${Math.max(bucket.co2Kg > 0 ? 6 : 0, widthPct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section
        aria-label="Achievement milestones"
        className="bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-3"
      >
        <div className="flex items-center gap-2">
          <Award className="h-4 w-4 text-[#11382B]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-[#111C18]">Milestones</h2>
        </div>

        <ul className="divide-y divide-[#E2E8E5]">
          {milestones.map((m) => (
            <li key={m.id} className="py-2.5 flex items-start justify-between gap-3">
              <div>
                <p
                  className={`text-sm font-medium ${
                    m.achieved ? 'text-[#11382B]' : 'text-[#111C18]'
                  }`}
                >
                  {m.title}
                </p>
                <p className="text-xs text-[#5E7068]">{m.description}</p>
              </div>
              <span className="text-xs font-mono tabular-nums text-[#4A5B54] whitespace-nowrap shrink-0">
                {m.achieved ? 'Completed' : m.progressLabel}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
