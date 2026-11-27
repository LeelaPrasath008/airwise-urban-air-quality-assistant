import { getAQIScaleLegend } from '../../shared/aqi.ts';
import type { AirQualitySnapshot, AQIStandard } from '../../shared/types.ts';

interface BestVentilationSummary {
  windowLabel: string;
  minAqi: number;
  safeToVentilate: boolean;
}

interface AqiHeroCardProps {
  snapshot: AirQualitySnapshot;
  standard: AQIStandard;
  bestVent: BestVentilationSummary;
  headingLevel: 'h2' | 'h3';
}

export function AqiHeroCard({
  snapshot,
  standard,
  bestVent,
  headingLevel: SectionHeading,
}: AqiHeroCardProps) {
  const scaleLegend = getAQIScaleLegend(standard);

  return (
    <section
      aria-label="Current Air Quality Index"
      className="lg:col-span-7 bg-white border border-[#E2E8E5] rounded-xl p-6 flex flex-col justify-between gap-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-[#5E7068]">
            {standard === 'INDIA_CPCB' ? 'Indian National AQI (CPCB)' : 'US EPA Air Quality Index'}{' '}
            · Dominant pollutant: {snapshot.dominantPollutant}
          </p>
          <div className="flex items-baseline gap-4 mt-2">
            <span className="text-5xl sm:text-6xl font-bold font-mono tabular-nums tracking-tight text-[#111C18]">
              {snapshot.aqi}
            </span>
            <div>
              <span className={`text-xl font-semibold block ${snapshot.category.textColorClass}`}>
                {snapshot.category.label}
              </span>
              <span className="text-xs font-mono tabular-nums text-[#5E7068]">
                Band {snapshot.category.rangeLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="sm:text-right space-y-1 text-sm text-[#4A5B54]">
          <p className="font-medium text-[#111C18]">Window ventilation guidance</p>
          <p className="text-xs max-w-xs sm:ml-auto">
            {bestVent.safeToVentilate
              ? `Cleanest forecast window around ${bestVent.windowLabel} (AQI ~${bestVent.minAqi}).`
              : 'High particulate levels expected; keep exterior windows closed and filter indoor air.'}
          </p>
        </div>
      </div>

      {/* AQI Scale Spectrum Bar (visual + text labels, WCAG accessible) */}
      <div className="space-y-2">
        <div
          className="relative h-2.5 w-full rounded-full overflow-hidden flex"
          aria-hidden="true"
        >
          {scaleLegend.map((band) => (
            <div
              key={band.label}
              className="flex-1 h-full"
              style={{ backgroundColor: band.color }}
            />
          ))}
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-[11px] text-[#5E7068]">
          {scaleLegend.map((band) => (
            <div key={band.label} className="leading-tight">
              <span className="font-medium text-[#111C18] block truncate">{band.label}</span>
              <span className="font-mono tabular-nums">{band.range}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Health & Outdoor Summary */}
      <div className="pt-4 border-t border-[#E2E8E5] grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <div>
          <SectionHeading className="font-semibold text-[#111C18] mb-1">
            Health impact summary
          </SectionHeading>
          <p className="text-[#4A5B54] leading-relaxed">{snapshot.category.healthSummary}</p>
        </div>
        <div>
          <SectionHeading className="font-semibold text-[#111C18] mb-1">
            Outdoor activity guidance
          </SectionHeading>
          <p className="text-[#4A5B54] leading-relaxed">{snapshot.category.outdoorGuidance}</p>
        </div>
      </div>
    </section>
  );
}
