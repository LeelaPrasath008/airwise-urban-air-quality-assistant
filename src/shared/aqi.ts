import type {
  AirQualitySnapshot,
  AlertPreferences,
  AQICategoryMeta,
  AQIStandard,
  PollutantReadings,
} from './types.ts';
import {
  AQI_BANDS_BY_STANDARD,
  AQI_SCALE_LEGENDS,
  type AQIScaleLegendBand,
} from './aqi/bands.ts';
import {
  INDIA_CO_MG_BREAKPOINTS,
  INDIA_NO2_BREAKPOINTS,
  INDIA_O3_BREAKPOINTS,
  INDIA_PM10_BREAKPOINTS,
  INDIA_PM25_BREAKPOINTS,
  INDIA_SO2_BREAKPOINTS,
  US_PM10_BREAKPOINTS,
  US_PM25_BREAKPOINTS,
  type Breakpoint,
} from './aqi/breakpoints.ts';

export type { AQIScaleLegendBand };

export interface AirQualityAlertEvaluation {
  readonly shouldAlert: boolean;
  readonly alertKey: string;
  readonly currentSeverity: AQICategoryMeta['severityLevel'];
  readonly isSevereOrVeryPoor: boolean;
  readonly significantSpike: boolean;
  readonly peakUpcomingAqi: number;
  readonly peakUpcomingHour: string;
}

export function computeSubIndex(concentration: number, breakpoints: readonly Breakpoint[]): number {
  if (!Number.isFinite(concentration) || concentration <= 0) {
    return 0;
  }
  const rounded = Math.round(concentration * 10) / 10;

  for (const bp of breakpoints) {
    if (rounded >= bp.cLow && rounded <= bp.cHigh) {
      const ratio = (rounded - bp.cLow) / Math.max(bp.cHigh - bp.cLow, 0.0001);
      return Math.round(bp.iLow + ratio * (bp.iHigh - bp.iLow));
    }
  }

  // Handle concentrations between gap boundaries (e.g. 30.4 between 30 and 31)
  for (let i = 0; i < breakpoints.length - 1; i++) {
    const curr = breakpoints[i];
    const next = breakpoints[i + 1];
    if (rounded > curr.cHigh && rounded < next.cLow) {
      return curr.iHigh;
    }
  }

  // Exceeds top breakpoint — cap cleanly at 500 for standard scale display
  return 500;
}

export function calculateAQI(
  pollutants: PollutantReadings,
  standard: AQIStandard
): { aqi: number; dominantPollutant: string } {
  const candidates: Array<{ name: string; value: number }> = [];

  if (standard === 'INDIA_CPCB') {
    candidates.push({ name: 'PM2.5', value: computeSubIndex(pollutants.pm25, INDIA_PM25_BREAKPOINTS) });
    candidates.push({ name: 'PM10', value: computeSubIndex(pollutants.pm10, INDIA_PM10_BREAKPOINTS) });
    if (typeof pollutants.no2 === 'number' && pollutants.no2 >= 0) {
      candidates.push({ name: 'NO2', value: computeSubIndex(pollutants.no2, INDIA_NO2_BREAKPOINTS) });
    }
    if (typeof pollutants.o3 === 'number' && pollutants.o3 >= 0) {
      candidates.push({ name: 'O3', value: computeSubIndex(pollutants.o3, INDIA_O3_BREAKPOINTS) });
    }
    if (typeof pollutants.so2 === 'number' && pollutants.so2 >= 0) {
      candidates.push({ name: 'SO2', value: computeSubIndex(pollutants.so2, INDIA_SO2_BREAKPOINTS) });
    }
    if (typeof pollutants.co === 'number' && pollutants.co >= 0) {
      candidates.push({ name: 'CO', value: computeSubIndex(pollutants.co / 1000, INDIA_CO_MG_BREAKPOINTS) });
    }
  } else {
    candidates.push({ name: 'PM2.5', value: computeSubIndex(pollutants.pm25, US_PM25_BREAKPOINTS) });
    candidates.push({ name: 'PM10', value: computeSubIndex(pollutants.pm10, US_PM10_BREAKPOINTS) });
  }

  const dominant = candidates.reduce(
    (max, item) => (item.value > max.value ? item : max),
    { name: 'PM2.5', value: 0 }
  );

  return {
    aqi: Math.min(500, Math.max(0, dominant.value)),
    dominantPollutant: dominant.name,
  };
}

export function classifyAQI(aqi: number, standard: AQIStandard): AQICategoryMeta {
  const safeAqi = Number.isFinite(aqi) ? Math.max(0, Math.round(aqi)) : 0;
  const bands = AQI_BANDS_BY_STANDARD[standard];
  const matched = bands.find((band) => safeAqi <= band.maxAqi) ?? bands[bands.length - 1];
  return { ...matched.meta };
}

export function getAQIScaleLegend(standard: AQIStandard): readonly AQIScaleLegendBand[] {
  return AQI_SCALE_LEGENDS[standard];
}

export function getDefaultStandardForCountry(countryCode: string): AQIStandard {
  return countryCode.toUpperCase() === 'IN' ? 'INDIA_CPCB' : 'US_EPA';
}

export function formatLocationLabel(location: { name: string; country: string }): string {
  return `${location.name}, ${location.country}`;
}

export function isValidAQIValue(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 500;
}

export function weatherCodeToLabel(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code === 45 || code === 48) return 'Fog / Winter haze';
  if (code >= 51 && code <= 57) return 'Light drizzle';
  if (code >= 61 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Rain showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Hazy conditions';
}

export function findBestVentilationWindow(
  hourly: Array<{ hourLabel: string; aqi: number; pm25: number; isForecast: boolean }>
): { windowLabel: string; minAqi: number; safeToVentilate: boolean } {
  const upcoming = hourly.filter((h) => h.isForecast).slice(0, 18);
  const pool = upcoming.length > 0 ? upcoming : hourly;
  if (pool.length === 0) {
    return { windowLabel: 'Midday (13:00–15:00)', minAqi: 150, safeToVentilate: false };
  }
  const best = pool.reduce((min, item) => (item.aqi < min.aqi ? item : min), pool[0]);
  return {
    windowLabel: best.hourLabel,
    minAqi: best.aqi,
    safeToVentilate: best.aqi <= 120 && best.pm25 <= 45,
  };
}

const FORECAST_SPIKE_DELTA_AQI = 45;
const FORECAST_LOOKAHEAD_HOURS = 8;

/**
 * Pure domain evaluator for smart contextual AQI alerts and short-range pollution spike warnings.
 */
export function evaluateAirQualityAlert(
  snapshot: AirQualitySnapshot,
  preferences: AlertPreferences
): AirQualityAlertEvaluation {
  const currentSeverity = snapshot.category.severityLevel;
  const upcomingForecast = snapshot.hourlyTrend
    .filter((h) => h.isForecast)
    .slice(0, FORECAST_LOOKAHEAD_HOURS);

  const peakUpcoming = upcomingForecast.reduce(
    (max, item) => (item.aqi > max.aqi ? item : max),
    { hourLabel: '', aqi: snapshot.aqi }
  );
  const significantSpike = peakUpcoming.aqi - snapshot.aqi >= FORECAST_SPIKE_DELTA_AQI;
  const shouldAlert =
    preferences.enabled && (currentSeverity >= preferences.minSeverityLevel || significantSpike);

  return {
    shouldAlert,
    alertKey: `${snapshot.location.id}-${snapshot.aqi}-${snapshot.category.key}`,
    currentSeverity,
    isSevereOrVeryPoor: currentSeverity >= 5,
    significantSpike,
    peakUpcomingAqi: peakUpcoming.aqi,
    peakUpcomingHour: peakUpcoming.hourLabel,
  };
}
