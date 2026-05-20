import type { BaseMessage } from "@langchain/core/messages";
import { ToolMessage } from "@langchain/core/messages";
import { z } from "zod";

export const weatherInfoSchema = z.object({
  city: z.string(),
  country: z.string().optional(),
  temperature: z.string(),
  feelsLike: z.string(),
  humidity: z.string(),
  wind: z.string(),
  condition: z.string(),
});

export type WeatherInfo = z.infer<typeof weatherInfoSchema>;

interface GeocodingResult {
  name: string;
  country?: string;
  latitude: number;
  longitude: number;
}

interface GeocodingResponse {
  results?: GeocodingResult[];
}

interface ForecastCurrent {
  temperature_2m: number;
  apparent_temperature: number;
  relative_humidity_2m: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  weather_code: number;
}

interface ForecastResponse {
  current?: ForecastCurrent;
}

const WMO_DESCRIPTIONS: Record<number, string> = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  95: "Thunderstorm",
};

const WIND_DIRECTIONS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;

function wmoLabel(code: number): string {
  return WMO_DESCRIPTIONS[code] ?? `Weather code ${code}`;
}

function windDirection(degrees: number): (typeof WIND_DIRECTIONS)[number] {
  return WIND_DIRECTIONS[Math.round(degrees / 45) % 8] ?? "N";
}

function toolMessageContent(msg: ToolMessage): string {
  return typeof msg.content === "string"
    ? msg.content
    : JSON.stringify(msg.content);
}

export async function fetchWeatherForCity(city: string): Promise<WeatherInfo> {
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`,
  );

  if (!geoRes.ok) {
    throw new Error(`Geocoding failed (${geoRes.status})`);
  }

  const geoData = (await geoRes.json()) as GeocodingResponse;
  const location = geoData.results?.[0];

  if (!location) {
    throw new Error(`City not found: ${city}`);
  }

  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: [
      "temperature_2m",
      "apparent_temperature",
      "relative_humidity_2m",
      "wind_speed_10m",
      "wind_direction_10m",
      "weather_code",
    ].join(","),
  });

  const weatherRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?${params}`,
  );

  if (!weatherRes.ok) {
    throw new Error(`Weather lookup failed (${weatherRes.status})`);
  }

  const weatherData = (await weatherRes.json()) as ForecastResponse;
  const current = weatherData.current;

  if (!current) {
    throw new Error(`No weather data for ${city}`);
  }

  return {
    city: location.name,
    country: location.country,
    temperature: `${current.temperature_2m}°C`,
    feelsLike: `${current.apparent_temperature}°C`,
    humidity: `${current.relative_humidity_2m}%`,
    wind: `${current.wind_speed_10m} km/h ${windDirection(current.wind_direction_10m)}`,
    condition: wmoLabel(current.weather_code),
  };
}

export function getWeatherInfoFromMessages(
  messages: BaseMessage[],
): WeatherInfo | undefined {
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    if (!ToolMessage.isInstance(msg) || msg.name !== "get_weather") {
      continue;
    }

    try {
      return weatherInfoSchema.parse(JSON.parse(toolMessageContent(msg)));
    } catch {
      continue;
    }
  }

  return undefined;
}
