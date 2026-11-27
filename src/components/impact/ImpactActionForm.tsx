import { type FormEvent, useState } from 'react';
import { Plus } from 'lucide-react';
import {
  ACTION_ESTIMATE_FACTORS,
  formatLocalDateIso,
  validateTrackedActionForm,
} from '../../shared/sustainability.ts';
import type { ActionCategory, TrackedAction } from '../../shared/types.ts';

const ACTION_CATEGORY_LIST: readonly ActionCategory[] = [
  'public_transit',
  'active_travel',
  'energy_saving',
  'waste_reduction',
  'clean_indoor_air',
  'reusable_swap',
];

function parseActionCategory(rawValue: string, fallback: ActionCategory): ActionCategory {
  const match = ACTION_CATEGORY_LIST.find((cat) => cat === rawValue);
  return match ?? fallback;
}

interface ImpactActionFormProps {
  onAddAction: (action: TrackedAction) => void;
}

export function ImpactActionForm({ onAddAction }: ImpactActionFormProps) {
  const [category, setCategory] = useState<ActionCategory>('public_transit');
  const [title, setTitle] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [dateIso, setDateIso] = useState(() => formatLocalDateIso());
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const factor = ACTION_ESTIMATE_FACTORS[category];
  const previewCo2 = Math.round((Number(quantity) || 0) * factor.co2KgPerUnit * 100) / 100;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validateTrackedActionForm({
      category,
      title,
      quantity,
      dateIso,
      notes,
    });

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    setFormError(null);
    onAddAction(result.action);
    setTitle('');
    setQuantity('1');
    setNotes('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Log a sustainable action"
      className="lg:col-span-7 bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-4"
    >
      <h2 className="text-lg font-semibold text-[#111C18]">Log a sustainable action</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label
            htmlFor="impact-category"
            className="block text-sm font-medium text-[#111C18] mb-1"
          >
            Action category
          </label>
          <select
            id="impact-category"
            value={category}
            onChange={(e) => setCategory(parseActionCategory(e.target.value, category))}
            className="w-full px-3.5 py-2 text-sm border border-[#CBD5D0] rounded-lg bg-white text-[#111C18]"
          >
            {ACTION_CATEGORY_LIST.map((key) => (
              <option key={key} value={key}>
                {ACTION_ESTIMATE_FACTORS[key].label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="impact-title" className="block text-sm font-medium text-[#111C18] mb-1">
            Description (optional custom title)
          </label>
          <input
            id="impact-title"
            type="text"
            maxLength={120}
            aria-invalid={Boolean(formError)}
            aria-describedby={formError ? 'impact-form-error' : undefined}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={factor.label}
            className="w-full px-3.5 py-2 text-sm border border-[#CBD5D0] rounded-lg bg-white text-[#111C18]"
          />
        </div>

        <div>
          <label htmlFor="impact-date" className="block text-sm font-medium text-[#111C18] mb-1">
            Date completed
          </label>
          <input
            id="impact-date"
            type="date"
            required
            aria-invalid={Boolean(formError)}
            aria-describedby={formError ? 'impact-form-error' : undefined}
            value={dateIso}
            onChange={(e) => setDateIso(e.target.value)}
            className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-[#CBD5D0] rounded-lg bg-white text-[#111C18]"
          />
        </div>

        <div>
          <label htmlFor="impact-qty" className="block text-sm font-medium text-[#111C18] mb-1">
            Quantity ({factor.defaultUnit})
          </label>
          <input
            id="impact-qty"
            type="number"
            step="0.5"
            min="0.5"
            max="1000"
            required
            aria-invalid={Boolean(formError)}
            aria-describedby={formError ? 'impact-form-error' : undefined}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-[#CBD5D0] rounded-lg bg-white text-[#111C18]"
          />
        </div>

        <div>
          <label htmlFor="impact-notes" className="block text-sm font-medium text-[#111C18] mb-1">
            Notes (optional)
          </label>
          <input
            id="impact-notes"
            type="text"
            maxLength={240}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., Took metro to office"
            className="w-full px-3.5 py-2 text-sm border border-[#CBD5D0] rounded-lg bg-white text-[#111C18]"
          />
        </div>
      </div>

      <div className="p-3.5 rounded-lg bg-[#F6F8F7] border border-[#E2E8E5] text-xs text-[#4A5B54] space-y-1">
        <p className="font-medium text-[#111C18] font-mono tabular-nums">
          Estimated credit: ~{previewCo2} kg CO₂e avoided
        </p>
        <p>{factor.assumptionSummary}</p>
      </div>

      {formError && (
        <p id="impact-form-error" role="alert" className="text-sm text-[#991B1B]">
          {formError}
        </p>
      )}

      <button
        type="submit"
        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#11382B] rounded-lg hover:bg-[#174C3A] transition-colors"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Log sustainable action
      </button>
    </form>
  );
}
