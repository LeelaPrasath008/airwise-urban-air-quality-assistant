import { useMemo } from 'react';
import { computeImpactSummary } from '../../shared/sustainability.ts';
import { ImpactActionForm } from '../impact/ImpactActionForm.tsx';
import { ImpactActionsTable } from '../impact/ImpactActionsTable.tsx';
import { ImpactProgressSidebar } from '../impact/ImpactProgressSidebar.tsx';
import type { TrackedAction } from '../../shared/types.ts';

interface ImpactTrackerViewProps {
  actions: TrackedAction[];
  onAddAction: (action: TrackedAction) => void;
  onDeleteAction: (id: string) => void;
}

export function ImpactTrackerView({
  actions,
  onAddAction,
  onDeleteAction,
}: ImpactTrackerViewProps) {
  const summary = useMemo(() => computeImpactSummary(actions), [actions]);

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-xs text-[#5E7068]">
          Self-reported action log · Stored locally in your browser · Estimates clearly separated
          from sensor measurements
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#111C18]">
          Personal Environmental Impact Tracker
        </h1>
        <p className="text-sm text-[#4A5B54] max-w-3xl">
          Track everyday low-emission commutes, energy reductions, waste diversion, and smoke-free
          indoor habits. Every carbon figure is transparently calculated from your logged inputs.
        </p>
      </header>

      {/* Progress KPI Strip */}
      <section
        aria-label="Personal sustainability progress metrics"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white border border-[#E2E8E5] rounded-xl p-5">
          <span className="text-xs text-[#5E7068]">This week (7 days)</span>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#111C18] mt-1">
            {summary.weeklyActions} actions
          </p>
          <span className="text-xs font-mono tabular-nums text-[#1F7A5C]">
            Est. {summary.weeklyEstimatedCo2Kg} kg CO₂e
          </span>
        </div>
        <div className="bg-white border border-[#E2E8E5] rounded-xl p-5">
          <span className="text-xs text-[#5E7068]">This month (30 days)</span>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#111C18] mt-1">
            {summary.monthlyActions} actions
          </p>
          <span className="text-xs font-mono tabular-nums text-[#1F7A5C]">
            Est. {summary.monthlyEstimatedCo2Kg} kg CO₂e
          </span>
        </div>
        <div className="bg-white border border-[#E2E8E5] rounded-xl p-5">
          <span className="text-xs text-[#5E7068]">Total logged actions</span>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#111C18] mt-1">
            {summary.totalActions}
          </p>
          <span className="text-xs text-[#5E7068]">User-entered records</span>
        </div>
        <div className="bg-white border border-[#E2E8E5] rounded-xl p-5">
          <span className="text-xs text-[#5E7068]">Cumulative estimate</span>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#11382B] mt-1">
            {summary.totalEstimatedCo2Kg} kg CO₂e
          </p>
          <span className="text-xs text-[#5E7068]">Modeled estimate, not metered</span>
        </div>
      </section>

      {/* Log New Action Form + 4-Week Trend Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <ImpactActionForm onAddAction={onAddAction} />
        <ImpactProgressSidebar
          weeklyBuckets={summary.weeklyBuckets}
          milestones={summary.milestones}
        />
      </div>

      <ImpactActionsTable actions={actions} onDeleteAction={onDeleteAction} />

      <p className="text-xs text-[#5E7068]">
        Transparency notice: Impact totals are self-reported user estimates derived from published
        DEFRA, IEA, and CEA India average emission factors. They are not verified environmental
        sensor measurements.
      </p>
    </div>
  );
}
