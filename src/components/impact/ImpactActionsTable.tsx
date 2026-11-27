import { Trash2 } from 'lucide-react';
import type { TrackedAction } from '../../shared/types.ts';

interface ImpactActionsTableProps {
  actions: TrackedAction[];
  onDeleteAction: (id: string) => void;
}

export function ImpactActionsTable({ actions, onDeleteAction }: ImpactActionsTableProps) {
  return (
    <section
      aria-label="Completed sustainable activities"
      className="bg-white border border-[#E2E8E5] rounded-xl overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-[#E2E8E5] flex items-center justify-between">
        <h2 className="text-base font-semibold text-[#111C18]">Completed activities</h2>
        <span className="text-xs font-mono tabular-nums text-[#5E7068]">
          {actions.length} {actions.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      {actions.length === 0 ? (
        <div className="p-8 text-center space-y-2">
          <p className="text-sm font-medium text-[#111C18]">No actions logged yet</p>
          <p className="text-xs text-[#5E7068] max-w-md mx-auto">
            Use the form above—or click &ldquo;Log to My Impact&rdquo; in Daily Planner or
            Sustainable Choices—to begin tracking your household&rsquo;s clean-air habits.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8E5] bg-[#F6F8F7] text-xs text-[#5E7068]">
                <th scope="col" className="py-2.5 px-4 font-medium">
                  Date
                </th>
                <th scope="col" className="py-2.5 px-4 font-medium">
                  Activity
                </th>
                <th scope="col" className="py-2.5 px-4 font-medium text-right">
                  Quantity
                </th>
                <th scope="col" className="py-2.5 px-4 font-medium text-right">
                  Est. CO₂e avoided
                </th>
                <th scope="col" className="py-2.5 px-4 font-medium text-right">
                  Remove
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8E5]">
              {actions.map((act) => (
                <tr key={act.id} className="hover:bg-[#F6F8F7]/60">
                  <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#4A5B54] whitespace-nowrap">
                    {act.dateIso}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-medium text-[#111C18] block">{act.title}</span>
                    {act.notes && <span className="text-xs text-[#5E7068]">{act.notes}</span>}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-[#4A5B54] whitespace-nowrap">
                    {act.quantity} {act.unit}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums font-medium text-[#11382B] whitespace-nowrap">
                    ~{act.estimatedCo2SavedKg} kg
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteAction(act.id)}
                      aria-label={`Remove logged action ${act.title}`}
                      className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-lg text-[#5E7068] hover:text-[#991B1B] hover:bg-[#FEF2F2] transition-colors"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
