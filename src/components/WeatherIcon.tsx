import React from 'react';
import {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudRainWind,
  Snowflake,
  CloudHail,
  CloudLightning,
  Wind,
  Flame,
  Waves,
} from 'lucide-react';
import { WeatherIconKind } from '../data/weatherCatalog';

interface WeatherIconProps {
  kind: WeatherIconKind;
  className?: string;
}

export function WeatherIcon({ kind, className = 'w-6 h-6' }: WeatherIconProps) {
  switch (kind) {
    case 'clear-day':
      return <Sun className={`${className} text-amber-300`} strokeWidth={1.65} />;
    case 'clear-night':
      return <Moon className={`${className} text-slate-200`} strokeWidth={1.65} />;
    case 'partly-cloudy-day':
      return <CloudSun className={`${className} text-amber-200`} strokeWidth={1.65} />;
    case 'partly-cloudy-night':
      return <CloudMoon className={`${className} text-slate-300`} strokeWidth={1.65} />;
    case 'cloudy':
      return <Cloud className={`${className} text-gray-300`} strokeWidth={1.65} />;
    case 'fog':
      return <CloudFog className={`${className} text-gray-300`} strokeWidth={1.65} />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-sky-300`} strokeWidth={1.65} />;
    case 'rain':
      return <CloudRain className={`${className} text-sky-300`} strokeWidth={1.65} />;
    case 'heavy-rain':
      return <CloudRainWind className={`${className} text-sky-200`} strokeWidth={1.65} />;
    case 'snow':
      return <Snowflake className={`${className} text-cyan-100`} strokeWidth={1.65} />;
    case 'hail':
      return <CloudHail className={`${className} text-cyan-200`} strokeWidth={1.65} />;
    case 'thunderstorm':
      return <CloudLightning className={`${className} text-amber-200`} strokeWidth={1.65} />;
    case 'sandstorm':
      return <Waves className={`${className} text-amber-300`} strokeWidth={1.65} />;
    case 'wind':
      return <Wind className={`${className} text-gray-200`} strokeWidth={1.65} />;
    case 'heatwave':
      return <Flame className={`${className} text-orange-300`} strokeWidth={1.65} />;
    default:
      return <Sun className={`${className} text-amber-300`} strokeWidth={1.65} />;
  }
}
