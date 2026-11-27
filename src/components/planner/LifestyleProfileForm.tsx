import type { FormEvent } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import type { LifestyleProfile } from '../../shared/types.ts';

interface SelectOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

const COMMUTE_OPTIONS: readonly SelectOption<LifestyleProfile['typicalCommute']>[] = [
  { value: 'car_solo', label: 'Private car (solo)' },
  { value: 'carpool', label: 'Carpool / shared cab' },
  { value: 'public_transit', label: 'Metro / bus public transit' },
  { value: 'two_wheeler', label: 'Two-wheeler / scooter' },
  { value: 'walk_cycle', label: 'Walking or cycling' },
  { value: 'remote', label: 'Work or study from home' },
];

const VENTILATION_OPTIONS: readonly SelectOption<LifestyleProfile['indoorVentilation']>[] = [
  { value: 'natural_windows', label: 'Windows & ceiling fans only' },
  { value: 'exhaust_fans', label: 'Windows + kitchen/bath exhaust fans' },
  { value: 'hvac_filtered', label: 'Central AC / filtered HVAC' },
  { value: 'hepa_purifier', label: 'True HEPA air purifier available' },
];

const TRANSPORT_OPTIONS: readonly SelectOption<LifestyleProfile['preferredTransport']>[] = [
  { value: 'metro_bus', label: 'Metro / electric bus' },
  { value: 'walk_cycle', label: 'Walking / cycling when safe' },
  { value: 'ev_shared', label: 'EV cab / shared carpool' },
  { value: 'flexible', label: 'Open to best option' },
];

function parseOptionValue<T extends string>(
  options: readonly SelectOption<T>[],
  rawValue: string,
  fallback: T
): T {
  const match = options.find((opt) => opt.value === rawValue);
  return match ? match.value : fallback;
}

interface LifestyleProfileFormProps {
  formState: LifestyleProfile;
  onChange: (next: LifestyleProfile) => void;
  onSubmit: (e: FormEvent) => void;
  generating: boolean;
  canSubmit: boolean;
  hasRoutine: boolean;
  error: string | null;
}

export function LifestyleProfileForm({
  formState,
  onChange,
  onSubmit,
  generating,
  canSubmit,
  hasRoutine,
  error,
}: LifestyleProfileFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-5"
      aria-label="Household lifestyle preferences"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="occupation-input"
            className="block text-sm font-medium text-[#111C18] mb-1"
          >
            Occupation or daily activity
          </label>
          <input
            id="occupation-input"
            type="text"
            required
            minLength={2}
            maxLength={120}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'planner-form-error' : undefined}
            value={formState.occupation}
            onChange={(e) => onChange({ ...formState, occupation: e.target.value })}
            placeholder="e.g., Office commuter, University student, Parent at home"
            className="w-full px-3.5 py-2 text-sm border border-[#CBD5D0] rounded-lg bg-white text-[#111C18]"
          />
        </div>

        <div>
          <label htmlFor="commute-select" className="block text-sm font-medium text-[#111C18] mb-1">
            Typical commute
          </label>
          <select
            id="commute-select"
            value={formState.typicalCommute}
            onChange={(e) =>
              onChange({
                ...formState,
                typicalCommute: parseOptionValue(
                  COMMUTE_OPTIONS,
                  e.target.value,
                  formState.typicalCommute
                ),
              })
            }
            className="w-full px-3.5 py-2 text-sm border border-[#CBD5D0] rounded-lg bg-white text-[#111C18]"
          >
            {COMMUTE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="household-size-input"
            className="block text-sm font-medium text-[#111C18] mb-1"
          >
            Household size
          </label>
          <input
            id="household-size-input"
            type="number"
            min={1}
            max={20}
            required
            value={formState.householdSize}
            onChange={(e) =>
              onChange({
                ...formState,
                householdSize: Math.max(1, Math.min(20, Number(e.target.value) || 1)),
              })
            }
            className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-[#CBD5D0] rounded-lg bg-white text-[#111C18]"
          />
        </div>

        <div>
          <label
            htmlFor="ventilation-select"
            className="block text-sm font-medium text-[#111C18] mb-1"
          >
            Indoor ventilation &amp; filtration
          </label>
          <select
            id="ventilation-select"
            value={formState.indoorVentilation}
            onChange={(e) =>
              onChange({
                ...formState,
                indoorVentilation: parseOptionValue(
                  VENTILATION_OPTIONS,
                  e.target.value,
                  formState.indoorVentilation
                ),
              })
            }
            className="w-full px-3.5 py-2 text-sm border border-[#CBD5D0] rounded-lg bg-white text-[#111C18]"
          >
            {VENTILATION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="preferred-transport-select"
            className="block text-sm font-medium text-[#111C18] mb-1"
          >
            Preferred sustainable transport
          </label>
          <select
            id="preferred-transport-select"
            value={formState.preferredTransport}
            onChange={(e) =>
              onChange({
                ...formState,
                preferredTransport: parseOptionValue(
                  TRANSPORT_OPTIONS,
                  e.target.value,
                  formState.preferredTransport
                ),
              })
            }
            className="w-full px-3.5 py-2 text-sm border border-[#CBD5D0] rounded-lg bg-white text-[#111C18]"
          >
            {TRANSPORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end pb-1">
          <label className="flex items-center gap-2.5 text-sm text-[#111C18] cursor-pointer">
            <input
              type="checkbox"
              checked={formState.worksOutdoors}
              onChange={(e) => onChange({ ...formState, worksOutdoors: e.target.checked })}
              className="h-4 w-4 accent-[#11382B]"
            />
            <span>Works or studies outdoors regularly</span>
          </label>
        </div>
      </div>

      <div>
        <label
          htmlFor="household-notes-input"
          className="block text-sm font-medium text-[#111C18] mb-1"
        >
          Household requirements (optional)
        </label>
        <input
          id="household-notes-input"
          type="text"
          maxLength={300}
          value={formState.householdNotes}
          onChange={(e) => onChange({ ...formState, householdNotes: e.target.value })}
          placeholder="e.g., School-going child, older parent at home, early morning commute, apartment facing main road"
          className="w-full px-3.5 py-2 text-sm border border-[#CBD5D0] rounded-lg bg-white text-[#111C18]"
        />
      </div>

      {error && (
        <p id="planner-form-error" role="alert" className="text-sm text-[#991B1B]">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#E2E8E5]">
        <p className="text-xs text-[#5E7068]">
          Preferences stay in your browser and are sent only when generating your plan.
        </p>
        <button
          type="submit"
          disabled={generating || !canSubmit}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#11382B] rounded-lg hover:bg-[#174C3A] transition-colors disabled:opacity-60 whitespace-nowrap"
        >
          {generating ? (
            <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          )}
          {generating
            ? 'Generating routine...'
            : hasRoutine
              ? 'Regenerate routine'
              : 'Generate daily routine'}
        </button>
      </div>
    </form>
  );
}
