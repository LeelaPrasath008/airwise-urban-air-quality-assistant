import { memo, useMemo, useState } from 'react';
import { classifyAQI } from '../shared/aqi.ts';
import type { AQICategoryMeta, AQIStandard, HourlyAirPoint } from '../shared/types.ts';

interface AQIChartProps {
  points: HourlyAirPoint[];
  standard: AQIStandard;
}

const CHART_WIDTH = 680;
const CHART_HEIGHT = 210;
const PAD_LEFT = 38;
const PAD_RIGHT = 16;
const PAD_TOP = 18;
const PAD_BOTTOM = 32;
const PLOT_WIDTH = CHART_WIDTH - PAD_LEFT - PAD_RIGHT;
const PLOT_HEIGHT = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;
const GRID_FRACTIONS = [0, 0.5, 1] as const;

interface PlottedPoint {
  readonly point: HourlyAirPoint;
  readonly category: AQICategoryMeta;
  readonly cx: number;
  readonly cy: number;
  readonly showLabel: boolean;
}

interface ChartGeometry {
  readonly plottedPoints: readonly PlottedPoint[];
  readonly chartCeiling: number;
  readonly linePath: string;
  readonly areaPath: string;
  readonly forecastStartIdx: number;
  readonly minPoint: HourlyAirPoint;
  readonly maxPoint: HourlyAirPoint;
  readonly gridLines: ReadonlyArray<{ readonly value: number; readonly y: number }>;
}

function buildChartGeometry(points: readonly HourlyAirPoint[], standard: AQIStandard): ChartGeometry | null {
  if (points.length === 0) return null;

  const maxVal = Math.max(100, ...points.map((p) => p.aqi));
  const chartCeiling = Math.ceil(maxVal / 50) * 50;

  const getX = (idx: number) =>
    PAD_LEFT + (points.length === 1 ? PLOT_WIDTH / 2 : (idx / (points.length - 1)) * PLOT_WIDTH);
  const getY = (aqi: number) =>
    PAD_TOP + PLOT_HEIGHT - (Math.min(aqi, chartCeiling) / chartCeiling) * PLOT_HEIGHT;

  const plottedPoints: PlottedPoint[] = points.map((point, idx) => ({
    point,
    category: classifyAQI(point.aqi, standard),
    cx: getX(idx),
    cy: getY(point.aqi),
    showLabel: idx % 4 === 0 || idx === points.length - 1,
  }));

  const linePath = plottedPoints
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.cx.toFixed(1)} ${pt.cy.toFixed(1)}`)
    .join(' ');

  const baselineY = (PAD_TOP + PLOT_HEIGHT).toFixed(1);
  const firstX = plottedPoints[0].cx.toFixed(1);
  const lastX = plottedPoints[plottedPoints.length - 1].cx.toFixed(1);
  const areaPath = `${linePath} L ${lastX} ${baselineY} L ${firstX} ${baselineY} Z`;

  const forecastStartIdx = points.findIndex((p) => p.isForecast);
  const minPoint = points.reduce((min, p) => (p.aqi < min.aqi ? p : min), points[0]);
  const maxPoint = points.reduce((max, p) => (p.aqi > max.aqi ? p : max), points[0]);

  const gridLines = GRID_FRACTIONS.map((fraction) => {
    const value = Math.round(chartCeiling * fraction);
    return { value, y: getY(value) };
  });

  return {
    plottedPoints,
    chartCeiling,
    linePath,
    areaPath,
    forecastStartIdx,
    minPoint,
    maxPoint,
    gridLines,
  };
}

export const AQIChart = memo(function AQIChart({ points, standard }: AQIChartProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>(() => {
    const firstForecast = points.findIndex((p) => p.isForecast);
    return firstForecast > 0 ? firstForecast - 1 : 0;
  });

  const safePoints = useMemo(() => points.slice(0, 24), [points]);
  const geometry = useMemo(() => buildChartGeometry(safePoints, standard), [safePoints, standard]);

  if (!geometry) {
    return (
      <div className="py-10 text-center text-sm text-[#5E7068]">
        Hourly pollution trend data is currently unavailable for this location.
      </div>
    );
  }

  const { plottedPoints, linePath, areaPath, forecastStartIdx, minPoint, maxPoint, gridLines } =
    geometry;
  const activeIdx = Math.min(selectedIndex, plottedPoints.length - 1);
  const activePlotted = plottedPoints[activeIdx];
  const activePoint = activePlotted.point;
  const activeCategory = activePlotted.category;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <div
          className="text-sm text-[#4A5B54] flex flex-wrap items-center gap-2"
          aria-live="polite"
        >
          <span className="font-medium text-[#111C18] font-mono tabular-nums">
            {activePoint.hourLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums font-semibold text-[#111C18]">
            AQI {activePoint.aqi}
          </span>
          <span aria-hidden="true">·</span>
          <span className={`font-medium ${activeCategory.textColorClass}`}>
            {activeCategory.label}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            PM2.5 {activePoint.pm25} µg/m³
          </span>
          <span aria-hidden="true">·</span>
          <span>{activePoint.isForecast ? 'Forecast' : 'Observed'}</span>
        </div>

        <div className="text-xs text-[#5E7068] font-mono tabular-nums">
          Low {minPoint.aqi} ({minPoint.hourLabel}) / Peak {maxPoint.aqi} ({maxPoint.hourLabel})
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          role="img"
          aria-label={`24-hour AQI trend from ${safePoints[0].hourLabel} to ${
            safePoints[safePoints.length - 1].hourLabel
          }. Lowest AQI ${minPoint.aqi} at ${minPoint.hourLabel}; peak AQI ${maxPoint.aqi} at ${
            maxPoint.hourLabel
          }.`}
          className="w-full h-auto min-w-[460px]"
        >
          <defs>
            <linearGradient id="airwiseAqiArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1F7A5C" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#1F7A5C" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal reference gridlines */}
          {gridLines.map((line) => (
            <g key={line.value}>
              <line
                x1={PAD_LEFT}
                y1={line.y}
                x2={CHART_WIDTH - PAD_RIGHT}
                y2={line.y}
                stroke="#E2E8E5"
                strokeWidth="1"
              />
              <text
                x={PAD_LEFT - 8}
                y={line.y + 4}
                textAnchor="end"
                fill="#5E7068"
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
              >
                {line.value}
              </text>
            </g>
          ))}

          {/* Forecast divider line */}
          {forecastStartIdx > 0 && (
            <g>
              <line
                x1={plottedPoints[forecastStartIdx].cx}
                y1={PAD_TOP}
                x2={plottedPoints[forecastStartIdx].cx}
                y2={PAD_TOP + PLOT_HEIGHT}
                stroke="#94A39D"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <text
                x={plottedPoints[forecastStartIdx].cx + 6}
                y={PAD_TOP + 11}
                fill="#5E7068"
                fontSize="10"
                fontFamily="DM Sans, sans-serif"
              >
                Forecast
              </text>
            </g>
          )}

          {/* Area and line */}
          <path d={areaPath} fill="url(#airwiseAqiArea)" />
          <path
            d={linePath}
            fill="none"
            stroke="#11382B"
            strokeWidth="2.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Pointer-interactive chart markers (non-focusable inside role=img; keyboard control provided via slider below) */}
          {plottedPoints.map((plotted, idx) => {
            const isSelected = idx === activeIdx;
            const barColor = plotted.category.barColorHex;

            return (
              <g key={`${plotted.point.timeIso}-${idx}`}>
                {plotted.showLabel && (
                  <text
                    x={plotted.cx}
                    y={CHART_HEIGHT - 8}
                    textAnchor="middle"
                    fill="#5E7068"
                    fontSize="10.5"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {plotted.point.hourLabel}
                  </text>
                )}
                <circle
                  cx={plotted.cx}
                  cy={plotted.cy}
                  r={isSelected ? 5.5 : 3.2}
                  fill={isSelected ? barColor : '#FFFFFF'}
                  stroke={barColor}
                  strokeWidth={isSelected ? 2.5 : 2}
                  onClick={() => setSelectedIndex(idx)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className="cursor-pointer"
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Dedicated WCAG 2.2 AA Keyboard Hour Scrubber */}
      {safePoints.length > 1 && (
        <div className="flex items-center gap-3 pt-1">
          <label
            htmlFor="aqi-hour-scrubber"
            className="text-xs font-medium text-[#4A5B54] whitespace-nowrap"
          >
            Inspect hour
          </label>
          <input
            id="aqi-hour-scrubber"
            type="range"
            min={0}
            max={safePoints.length - 1}
            step={1}
            value={activeIdx}
            aria-valuetext={`${activePoint.hourLabel}, AQI ${activePoint.aqi} (${activeCategory.label}), PM2.5 ${activePoint.pm25} micrograms per cubic meter`}
            onChange={(e) => setSelectedIndex(Number(e.target.value))}
            className="flex-1 accent-[#11382B]"
          />
          <span className="text-xs font-mono tabular-nums text-[#5E7068] whitespace-nowrap">
            {activePoint.hourLabel}
          </span>
        </div>
      )}

      {/* Screen-reader accessible tabular companion for WCAG 2.2 AA */}
      <table className="sr-only">
        <caption>24-hour hourly AQI and PM2.5 trend</caption>
        <thead>
          <tr>
            <th scope="col">Hour</th>
            <th scope="col">Type</th>
            <th scope="col">AQI</th>
            <th scope="col">PM2.5 (µg/m³)</th>
          </tr>
        </thead>
        <tbody>
          {safePoints.map((pt, idx) => (
            <tr key={`sr-${pt.timeIso}-${idx}`}>
              <td>{pt.hourLabel}</td>
              <td>{pt.isForecast ? 'Forecast' : 'Observed'}</td>
              <td>{pt.aqi}</td>
              <td>{pt.pm25}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});
