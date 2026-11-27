import { z } from 'zod';

export const UPSTREAM_TIMEOUT_MS = 7000;

const NullableNumber = z.number().nullable().optional();

const OpenMeteoGeoItemSchema = z.object({
  id: z.number(),
  name: z.string(),
  admin1: z.string().optional(),
  country: z.string().optional(),
  country_code: z.string().optional(),
  latitude: z.number(),
  longitude: z.number(),
});

export const OpenMeteoGeoResponseSchema = z.object({
  results: z.array(OpenMeteoGeoItemSchema).optional(),
});

export const OpenMeteoAirResponseSchema = z.object({
  current: z
    .object({
      time: z.string().optional(),
      pm2_5: NullableNumber,
      pm10: NullableNumber,
      nitrogen_dioxide: NullableNumber,
      sulphur_dioxide: NullableNumber,
      ozone: NullableNumber,
      carbon_monoxide: NullableNumber,
    })
    .optional(),
  hourly: z
    .object({
      time: z.array(z.string()).optional(),
      pm2_5: z.array(z.number().nullable()).optional(),
      pm10: z.array(z.number().nullable()).optional(),
    })
    .optional(),
});

export const OpenMeteoWeatherResponseSchema = z.object({
  current: z
    .object({
      time: z.string().optional(),
      temperature_2m: NullableNumber,
      relative_humidity_2m: NullableNumber,
      wind_speed_10m: NullableNumber,
      weather_code: NullableNumber,
    })
    .optional(),
});

export type OpenMeteoGeoResponse = z.infer<typeof OpenMeteoGeoResponseSchema>;
export type OpenMeteoAirResponse = z.infer<typeof OpenMeteoAirResponseSchema>;
export type OpenMeteoWeatherResponse = z.infer<typeof OpenMeteoWeatherResponseSchema>;

export async function fetchJsonWithTimeout<T>(
  url: string,
  schema: z.ZodType<T>,
  timeoutMs = UPSTREAM_TIMEOUT_MS
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'AIRWISE-Urban-Air-Assistant/1.0',
      },
    });
    if (!response.ok) {
      throw new Error(`Upstream API returned HTTP ${response.status}`);
    }
    const raw: unknown = await response.json();
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      throw new Error('Upstream API returned an unexpected payload shape');
    }
    return parsed.data;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchOpenMeteoGeocoding(query: string): Promise<OpenMeteoGeoResponse> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    query.trim()
  )}&count=6&language=en&format=json`;
  return fetchJsonWithTimeout(url, OpenMeteoGeoResponseSchema);
}

export async function fetchOpenMeteoAirAndWeather(
  roundedLat: number,
  roundedLon: number
): Promise<[OpenMeteoAirResponse, OpenMeteoWeatherResponse]> {
  const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${roundedLat}&longitude=${roundedLon}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone&hourly=pm10,pm2_5&past_hours=6&forecast_hours=18&timezone=auto`;
  const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${roundedLat}&longitude=${roundedLon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;

  return Promise.all([
    fetchJsonWithTimeout(aqUrl, OpenMeteoAirResponseSchema),
    fetchJsonWithTimeout(wxUrl, OpenMeteoWeatherResponseSchema),
  ]);
}
