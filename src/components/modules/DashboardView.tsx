import { useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { AQIChart } from '../AQIChart.tsx';
import { OnboardingHero } from '../OnboardingHero.tsx';
import { PollutantTelemetryCard } from '../PollutantTelemetryCard.tsx';
import { AqiHeroCard } from '../dashboard/AqiHeroCard.tsx';
import { DashboardQuickLinks } from '../dashboard/DashboardQuickLinks.tsx';
import {
  DashboardBlockingError,
  DashboardDemoBanner,
  DashboardLoadingSkeleton,
  DashboardRefreshErrorBanner,
} from '../dashboard/DashboardStatusStates.tsx';
import { findBestVentilationWindow } from '../../shared/aqi.ts';
import type { AirQualitySnapshot, AQIStandard, NavSection } from '../../shared/types.ts';

interface DashboardViewProps {
  snapshot: AirQualitySnapshot | null;
  loading: boolean;
  error: string | null;
  standard: AQIStandard;
  onChangeStandard: (std: AQIStandard) => void;
  onOpenLocationModal: () => void;
  onRefresh: () => void;
  onNavigate: (section: NavSection) => void;
  showOnboarding: boolean;
  onDismissOnboarding: () => void;
}

export function DashboardView({
  snapshot,
  loading,
  error,
  standard,
  onChangeStandard,
  onOpenLocationModal,
  onRefresh,
  onNavigate,
  showOnboarding,
  onDismissOnboarding,
}: DashboardViewProps) {
  const bestVent = useMemo(
    () => (snapshot ? findBestVentilationWindow(snapshot.hourlyTrend) : null),
    [snapshot]
  );

  const formattedUpdated = useMemo(
    () =>
      snapshot
        ? new Date(snapshot.lastUpdatedIso).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })
        : '',
    [snapshot]
  );

  if (loading && !snapshot) {
    return <DashboardLoadingSkeleton />;
  }

  if (error && !snapshot) {
    return (
      <DashboardBlockingError
        error={error}
        onRefresh={onRefresh}
        onOpenLocationModal={onOpenLocationModal}
      />
    );
  }

  if (!snapshot || !bestVent) return null;

  const LocationHeading = showOnboarding ? 'h2' : 'h1';
  const SectionHeading = showOnboarding ? 'h3' : 'h2';
  const CardHeading = showOnboarding ? 'h4' : 'h3';

  return (
    <div className="space-y-6">
      {showOnboarding && (
        <OnboardingHero
          onNavigate={onNavigate}
          onOpenLocationModal={onOpenLocationModal}
          onDismiss={onDismissOnboarding}
        />
      )}

      {snapshot.isDemonstrationData && <DashboardDemoBanner disclaimer={snapshot.disclaimer} />}

      {error && (
        <DashboardRefreshErrorBanner
          locationName={snapshot.location.name}
          error={error}
          loading={loading}
          onRefresh={onRefresh}
        />
      )}

      {/* Top Controls Row: Location Context + Standard Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E7068]">
            <span>
              {snapshot.isDemonstrationData ? 'Demonstration dataset' : 'Live air monitoring'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Updated {formattedUpdated}
              {snapshot.cacheHit ? ' (cached)' : ''}
            </span>
            <span aria-hidden="true">·</span>
            <span>{snapshot.dataSource}</span>
          </div>
          <LocationHeading className="text-2xl sm:text-3xl font-bold text-[#111C18] mt-1">
            {snapshot.location.name}
            {snapshot.location.region ? `, ${snapshot.location.region}` : ''}
          </LocationHeading>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="AQI calculation standard"
            className="inline-flex items-center p-1 bg-[#E9EFEC] rounded-lg"
          >
            <button
              type="button"
              onClick={() => onChangeStandard('INDIA_CPCB')}
              aria-pressed={standard === 'INDIA_CPCB'}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                standard === 'INDIA_CPCB'
                  ? 'bg-white text-[#11382B] shadow-xs'
                  : 'text-[#4A5B54] hover:text-[#111C18]'
              }`}
            >
              India AQI (CPCB)
            </button>
            <button
              type="button"
              onClick={() => onChangeStandard('US_EPA')}
              aria-pressed={standard === 'US_EPA'}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                standard === 'US_EPA'
                  ? 'bg-white text-[#11382B] shadow-xs'
                  : 'text-[#4A5B54] hover:text-[#111C18]'
              }`}
            >
              US EPA AQI
            </button>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Refresh air quality readings"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#11382B] bg-white border border-[#CBD5D0] rounded-lg hover:bg-[#F2FAF6] transition-colors whitespace-nowrap disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Primary Focal Anchor: AQI Hero Panel + Weather & Pollutants */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <AqiHeroCard
          snapshot={snapshot}
          standard={standard}
          bestVent={bestVent}
          headingLevel={SectionHeading}
        />
        <PollutantTelemetryCard
          pollutants={snapshot.pollutants}
          weather={snapshot.weather}
          headingLevel={SectionHeading}
        />
      </div>

      {/* 24-Hour Pollution Trend & Forecast */}
      <section
        aria-label="24-hour pollution trend and forecast"
        className="bg-white border border-[#E2E8E5] rounded-xl p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-4">
          <div>
            <SectionHeading className="text-lg font-semibold text-[#111C18]">
              24-hour AQI trend &amp; short-range forecast
            </SectionHeading>
            <p className="text-xs text-[#5E7068]">
              Select or focus any hour to inspect PM2.5 and find lower-pollution windows for
              errands or airing rooms.
            </p>
          </div>
        </div>
        <AQIChart key={snapshot.location.id} points={snapshot.hourlyTrend} standard={standard} />
      </section>

      <DashboardQuickLinks
        locationName={snapshot.location.name}
        aqi={snapshot.aqi}
        sectionHeadingLevel={SectionHeading}
        cardHeadingLevel={CardHeading}
        onNavigate={onNavigate}
      />

      <footer className="text-xs text-[#5E7068] pt-2 border-t border-[#E2E8E5] leading-relaxed">
        {snapshot.disclaimer} AIRWISE provides environmental and exposure-reduction guidance and
        does not replace professional medical advice.
      </footer>
    </div>
  );
}
