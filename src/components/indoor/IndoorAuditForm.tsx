import type { IndoorAuditInput } from '../../shared/types.ts';

interface SelectOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

const ROOM_TYPE_OPTIONS: readonly SelectOption<IndoorAuditInput['roomType']>[] = [
  { value: 'living_room', label: 'Living room' },
  { value: 'bedroom', label: 'Bedroom' },
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'home_office', label: 'Home office / study' },
  { value: 'whole_home', label: 'Whole apartment / home' },
];

const COOKING_FUEL_OPTIONS: readonly SelectOption<IndoorAuditInput['cookingFuel']>[] = [
  { value: 'lpg_gas', label: 'LPG / Piped natural gas' },
  { value: 'induction_electric', label: 'Induction / electric stove' },
  { value: 'biomass_solid', label: 'Wood, coal, or solid fuel' },
];

type BooleanAuditKey =
  | 'hasHepaPurifier'
  | 'hasKitchenExhaust'
  | 'usesIncenseOrCandles'
  | 'dustyEnvironment';

const AUDIT_TOGGLE_OPTIONS: readonly { readonly key: BooleanAuditKey; readonly label: string }[] = [
  { key: 'hasHepaPurifier', label: 'True HEPA purifier available' },
  { key: 'hasKitchenExhaust', label: 'Ducted kitchen exhaust / chimney' },
  { key: 'usesIncenseOrCandles', label: 'Uses incense, dhoop, or candles' },
  { key: 'dustyEnvironment', label: 'High roadside dust / construction nearby' },
];

function parseOptionValue<T extends string>(
  options: readonly SelectOption<T>[],
  rawValue: string,
  fallback: T
): T {
  const match = options.find((opt) => opt.value === rawValue);
  return match ? match.value : fallback;
}

interface IndoorAuditFormProps {
  audit: IndoorAuditInput;
  onChange: (next: IndoorAuditInput) => void;
}

export function IndoorAuditForm({ audit, onChange }: IndoorAuditFormProps) {
  return (
    <section
      aria-label="Home environment setup"
      className="bg-white border border-[#E2E8E5] rounded-xl p-6 space-y-5"
    >
      <div>
        <h2 className="text-lg font-semibold text-[#111C18]">Customize for your home</h2>
        <p className="text-xs text-[#5E7068]">
          Adjust room size, cooking fuel, and indoor sources to update CADR targets and prioritized
          guidance immediately.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label
            htmlFor="room-type-select"
            className="block text-sm font-medium text-[#111C18] mb-1"
          >
            Primary room focus
          </label>
          <select
            id="room-type-select"
            value={audit.roomType}
            onChange={(e) =>
              onChange({
                ...audit,
                roomType: parseOptionValue(ROOM_TYPE_OPTIONS, e.target.value, audit.roomType),
              })
            }
            className="w-full px-3 py-2 text-sm border border-[#CBD5D0] rounded-lg bg-white text-[#111C18]"
          >
            {ROOM_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="cooking-fuel-select"
            className="block text-sm font-medium text-[#111C18] mb-1"
          >
            Primary cooking fuel
          </label>
          <select
            id="cooking-fuel-select"
            value={audit.cookingFuel}
            onChange={(e) =>
              onChange({
                ...audit,
                cookingFuel: parseOptionValue(
                  COOKING_FUEL_OPTIONS,
                  e.target.value,
                  audit.cookingFuel
                ),
              })
            }
            className="w-full px-3 py-2 text-sm border border-[#CBD5D0] rounded-lg bg-white text-[#111C18]"
          >
            {COOKING_FUEL_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="room-area-range"
            className="flex items-center justify-between text-sm font-medium text-[#111C18] mb-1"
          >
            <span>Room floor area</span>
            <span className="font-mono tabular-nums text-[#11382B]">{audit.roomAreaSqFt} sq ft</span>
          </label>
          <input
            id="room-area-range"
            type="range"
            min={80}
            max={600}
            step={10}
            value={audit.roomAreaSqFt}
            onChange={(e) => onChange({ ...audit, roomAreaSqFt: Number(e.target.value) })}
            className="w-full accent-[#11382B]"
          />
          <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#5E7068]">
            <span>80 sq ft</span>
            <span>300 sq ft</span>
            <span>600 sq ft</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#E2E8E5]">
        {AUDIT_TOGGLE_OPTIONS.map((item) => (
          <label
            key={item.key}
            className="flex items-center gap-2.5 text-sm text-[#111C18] cursor-pointer"
          >
            <input
              type="checkbox"
              checked={audit[item.key]}
              onChange={(e) => onChange({ ...audit, [item.key]: e.target.checked })}
              className="h-4 w-4 accent-[#11382B]"
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>
    </section>
  );
}
