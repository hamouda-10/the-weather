import { CityOption, PRESET_CITIES } from '../data/weatherCatalog';

export interface CurrentWeatherData {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  dewPoint: number;
  isDay: boolean;
  precipitation: number;
  weatherCode: number;
  cloudCover: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  visibility: number;
  uvIndex: number;
  time: string;
}

export interface HourlyPoint {
  time: string;
  temperature: number;
  apparentTemperature: number;
  precipProbability: number;
  precipitation: number;
  weatherCode: number;
  windSpeed: number;
  humidity: number;
  isDay: boolean;
}

export interface DailyForecastItem {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  sunrise: string;
  sunset: string;
  uvMax: number;
  precipSum: number;
  precipProbabilityMax: number;
  windSpeedMax: number;
}

export interface AirQualityData {
  europeanAqi: number;
  pm25: number;
  pm10: number;
  ozone: number;
  nitrogenDioxide: number;
  dust: number;
}

export interface CompleteWeatherBundle {
  city: CityOption;
  current: CurrentWeatherData;
  hourly: HourlyPoint[];
  daily: DailyForecastItem[];
  airQuality: AirQualityData;
  fetchedAt: string;
  isFallback?: boolean;
}

export interface CitySnapshot {
  city: CityOption;
  temperature: number;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  windSpeed: number;
  humidity: number;
  isDay: boolean;
}

function buildFallbackBundle(city: CityOption): CompleteWeatherBundle {
  const now = new Date();
  const baseTemp =
    city.lat < 26 ? 31 : city.lat < 32 ? 25 : 19;

  const hourly: HourlyPoint[] = Array.from({ length: 24 }, (_, idx) => {
    const dt = new Date(now.getTime() + idx * 3600 * 1000);
    const hour = dt.getHours();
    const wave = Math.sin(((hour - 9) / 24) * 2 * Math.PI) * 5;
    const temp = Math.round((baseTemp + wave) * 10) / 10;
    return {
      time: dt.toISOString(),
      temperature: temp,
      apparentTemperature: Math.round((temp + 1.2) * 10) / 10,
      precipProbability: idx % 7 === 0 ? 25 : 5,
      precipitation: 0,
      weatherCode: idx >= 13 && idx <= 16 ? 2 : 0,
      windSpeed: 14 + (idx % 6) * 2,
      humidity: Math.max(25, Math.min(75, 48 - Math.round(wave * 2))),
      isDay: hour >= 6 && hour <= 18,
    };
  });

  const daily: DailyForecastItem[] = Array.from({ length: 7 }, (_, idx) => {
    const dt = new Date(now.getTime() + idx * 86400 * 1000);
    const dateStr = dt.toISOString().slice(0, 10);
    const codes = [0, 1, 2, 0, 3, 61, 1];
    return {
      date: dateStr,
      weatherCode: codes[idx % codes.length],
      tempMax: Math.round(baseTemp + 5 + (idx % 3) - 1),
      tempMin: Math.round(baseTemp - 6 + (idx % 2)),
      sunrise: `${dateStr}T06:12`,
      sunset: `${dateStr}T17:48`,
      uvMax: city.lat < 26 ? 9.2 : 6.8,
      precipSum: idx === 5 ? 3.4 : 0,
      precipProbabilityMax: idx === 5 ? 65 : idx === 4 ? 30 : 10,
      windSpeedMax: 22 + idx * 2,
    };
  });

  return {
    city,
    current: {
      temperature: baseTemp,
      apparentTemperature: baseTemp + 1,
      humidity: 44,
      dewPoint: Math.round(baseTemp - 11),
      isDay: now.getHours() >= 6 && now.getHours() < 18,
      precipitation: 0,
      weatherCode: 1,
      cloudCover: 18,
      pressure: 1016,
      windSpeed: 16,
      windDirection: 315,
      windGusts: 26,
      visibility: 14000,
      uvIndex: 6.4,
      time: now.toISOString(),
    },
    hourly,
    daily,
    airQuality: {
      europeanAqi: 34,
      pm25: 13.5,
      pm10: 29.2,
      ozone: 62,
      nitrogenDioxide: 16,
      dust: 24,
    },
    fetchedAt: now.toISOString(),
    isFallback: true,
  };
}

export async function fetchCompleteWeather(city: CityOption): Promise<CompleteWeatherBundle> {
  const forecastParams = new URLSearchParams({
    latitude: String(city.lat),
    longitude: String(city.lon),
    timezone: 'auto',
    forecast_days: '7',
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'dew_point_2m',
      'apparent_temperature',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'visibility',
      'wind_speed_10m',
      'uv_index',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
    ].join(','),
  });

  const airParams = new URLSearchParams({
    latitude: String(city.lat),
    longitude: String(city.lon),
    timezone: 'auto',
    current: [
      'european_aqi',
      'pm10',
      'pm2_5',
      'ozone',
      'nitrogen_dioxide',
      'dust',
    ].join(','),
  });

  try {
    const [forecastRes, airRes] = await Promise.all([
      fetch(`https://api.open-meteo.com/v1/forecast?${forecastParams.toString()}`),
      fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${airParams.toString()}`).catch(
        () => null
      ),
    ]);

    if (!forecastRes.ok) {
      throw new Error(`Forecast HTTP ${forecastRes.status}`);
    }

    const forecastJson = await forecastRes.json();
    const airJson = airRes && airRes.ok ? await airRes.json() : null;

    const currentTime: string = forecastJson.current?.time || new Date().toISOString();
    const hourlyTimes: string[] = forecastJson.hourly?.time || [];
    const currentHourPrefix = currentTime.slice(0, 13);
    let startIndex = hourlyTimes.findIndex((t) => t.startsWith(currentHourPrefix));
    if (startIndex < 0) startIndex = 0;

    const hourly: HourlyPoint[] = hourlyTimes
      .slice(startIndex, startIndex + 24)
      .map((time, offset) => {
        const idx = startIndex + offset;
        return {
          time,
          temperature: forecastJson.hourly.temperature_2m?.[idx] ?? 22,
          apparentTemperature: forecastJson.hourly.apparent_temperature?.[idx] ?? 22,
          precipProbability: forecastJson.hourly.precipitation_probability?.[idx] ?? 0,
          precipitation: forecastJson.hourly.precipitation?.[idx] ?? 0,
          weatherCode: forecastJson.hourly.weather_code?.[idx] ?? 0,
          windSpeed: forecastJson.hourly.wind_speed_10m?.[idx] ?? 10,
          humidity: forecastJson.hourly.relative_humidity_2m?.[idx] ?? 50,
          isDay: Boolean(forecastJson.hourly.is_day?.[idx] ?? 1),
        };
      });

    const dailyDates: string[] = forecastJson.daily?.time || [];
    const daily: DailyForecastItem[] = dailyDates.map((date, idx) => ({
      date,
      weatherCode: forecastJson.daily.weather_code?.[idx] ?? 0,
      tempMax: forecastJson.daily.temperature_2m_max?.[idx] ?? 28,
      tempMin: forecastJson.daily.temperature_2m_min?.[idx] ?? 17,
      sunrise: forecastJson.daily.sunrise?.[idx] ?? `${date}T06:00`,
      sunset: forecastJson.daily.sunset?.[idx] ?? `${date}T18:00`,
      uvMax: forecastJson.daily.uv_index_max?.[idx] ?? 6,
      precipSum: forecastJson.daily.precipitation_sum?.[idx] ?? 0,
      precipProbabilityMax: forecastJson.daily.precipitation_probability_max?.[idx] ?? 0,
      windSpeedMax: forecastJson.daily.wind_speed_10m_max?.[idx] ?? 18,
    }));

    const currentVisibility = forecastJson.hourly?.visibility?.[startIndex] ?? 12000;
    const currentDewPoint = forecastJson.hourly?.dew_point_2m?.[startIndex] ?? 12;
    const currentUv = forecastJson.hourly?.uv_index?.[startIndex] ?? 0;

    const current: CurrentWeatherData = {
      temperature: forecastJson.current.temperature_2m,
      apparentTemperature: forecastJson.current.apparent_temperature,
      humidity: forecastJson.current.relative_humidity_2m,
      dewPoint: currentDewPoint,
      isDay: Boolean(forecastJson.current.is_day),
      precipitation: forecastJson.current.precipitation ?? 0,
      weatherCode: forecastJson.current.weather_code ?? 0,
      cloudCover: forecastJson.current.cloud_cover ?? 0,
      pressure: forecastJson.current.surface_pressure ?? 1013,
      windSpeed: forecastJson.current.wind_speed_10m ?? 0,
      windDirection: forecastJson.current.wind_direction_10m ?? 0,
      windGusts: forecastJson.current.wind_gusts_10m ?? 0,
      visibility: currentVisibility,
      uvIndex: currentUv,
      time: currentTime,
    };

    const airQuality: AirQualityData = {
      europeanAqi: airJson?.current?.european_aqi ?? 32,
      pm25: airJson?.current?.pm2_5 ?? 12,
      pm10: airJson?.current?.pm10 ?? 25,
      ozone: airJson?.current?.ozone ?? 58,
      nitrogenDioxide: airJson?.current?.nitrogen_dioxide ?? 14,
      dust: airJson?.current?.dust ?? 18,
    };

    return {
      city: {
        ...city,
        timezone: forecastJson.timezone || city.timezone,
      },
      current,
      hourly,
      daily,
      airQuality,
      fetchedAt: new Date().toISOString(),
    };
  } catch {
    return buildFallbackBundle(city);
  }
}

export async function searchCitiesArabic(query: string): Promise<CityOption[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const localMatches = PRESET_CITIES.filter(
    (c) =>
      c.nameAr.includes(trimmed) ||
      c.countryAr.includes(trimmed) ||
      c.id.toLowerCase().includes(trimmed.toLowerCase())
  );

  try {
    const params = new URLSearchParams({
      name: trimmed,
      count: '6',
      language: 'ar',
      format: 'json',
    });
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`);
    if (!res.ok) return localMatches;
    const data = await res.json();
    const apiResults: CityOption[] = (data.results || []).map(
      (item: {
        id: number;
        name: string;
        country?: string;
        admin1?: string;
        latitude: number;
        longitude: number;
        timezone?: string;
      }) => ({
        id: `geo-${item.id}`,
        nameAr: item.name,
        countryAr: item.country || item.admin1 || 'دولي',
        lat: item.latitude,
        lon: item.longitude,
        timezone: item.timezone || 'auto',
      })
    );

    const seen = new Set<string>();
    const merged: CityOption[] = [];
    for (const item of [...localMatches, ...apiResults]) {
      const key = `${item.nameAr}-${item.countryAr}`;
      if (!seen.has(key)) {
        seen.add(key);
        merged.push(item);
      }
    }
    return merged.slice(0, 7);
  } catch {
    return localMatches;
  }
}

export async function fetchArabCitiesSnapshot(cities: CityOption[]): Promise<CitySnapshot[]> {
  try {
    const lats = cities.map((c) => c.lat).join(',');
    const lons = cities.map((c) => c.lon).join(',');
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Batch snapshot error');
    const json = await res.json();
    const list = Array.isArray(json) ? json : [json];

    return cities.map((city, idx) => {
      const entry = list[idx];
      return {
        city,
        temperature: entry?.current?.temperature_2m ?? 25,
        tempMax: entry?.daily?.temperature_2m_max?.[0] ?? 30,
        tempMin: entry?.daily?.temperature_2m_min?.[0] ?? 18,
        weatherCode: entry?.current?.weather_code ?? 0,
        windSpeed: entry?.current?.wind_speed_10m ?? 14,
        humidity: entry?.current?.relative_humidity_2m ?? 45,
        isDay: Boolean(entry?.current?.is_day ?? 1),
      };
    });
  } catch {
    return cities.map((city, idx) => ({
      city,
      temperature: 22 + ((idx * 3) % 13),
      tempMax: 27 + ((idx * 3) % 12),
      tempMin: 15 + ((idx * 2) % 9),
      weatherCode: [0, 1, 2, 0, 2, 1, 0, 3][idx % 8],
      windSpeed: 12 + (idx % 5) * 4,
      humidity: 38 + (idx % 4) * 10,
      isDay: true,
    }));
  }
}
