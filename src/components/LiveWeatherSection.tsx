import React, { useEffect, useRef, useState } from 'react';
import {
  Search,
  MapPin,
  RefreshCw,
  Droplets,
  Gauge,
  Eye,
  Sun,
  Wind,
  Cloud,
  CloudRain,
  CloudLightning,
  Flame,
  Moon,
  Snowflake,
  Sunrise,
  Sunset,
  Loader2,
  Play,
  Pause,
  LocateFixed,
} from 'lucide-react';
import {
  CityOption,
  PRESET_CITIES,
  describeWmoCode,
  getWindDirectionArabic,
  getUvAssessment,
  getAqiAssessment,
  getPressureAssessment,
  getVisibilityAssessment,
  getArabicMoonPhase,
  buildDailyGuidance,
} from '../data/weatherCatalog';
import { CompleteWeatherBundle, searchCitiesArabic } from '../services/weatherApi';
import { WeatherIcon } from './WeatherIcon';
import {
  ATMOSPHERE_SCENES,
  AtmosphereSceneId,
  DynamicAtmosphere,
} from './DynamicAtmosphere';

interface LiveWeatherSectionProps {
  bundle: CompleteWeatherBundle | null;
  selectedCity: CityOption;
  unit: 'C' | 'F';
  loading: boolean;
  locating: boolean;
  locationError: string | null;
  atmosphereScene: AtmosphereSceneId;
  autoCycle: boolean;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onSelectCity: (city: CityOption) => void;
  onToggleUnit: (unit: 'C' | 'F') => void;
  onUseMyLocation: () => void;
  onRefresh: () => void;
  onSelectScene: (scene: AtmosphereSceneId) => void;
  onToggleAutoCycle: () => void;
  onSyncWithCity: () => void;
}

function SceneMiniIcon({ id }: { id: AtmosphereSceneId }) {
  switch (id) {
    case 'sunny':
      return <Sun className="w-4 h-4 text-amber-300" />;
    case 'cloudy':
      return <Cloud className="w-4 h-4 text-gray-200" />;
    case 'rainy':
      return <CloudRain className="w-4 h-4 text-sky-300" />;
    case 'scorching':
      return <Flame className="w-4 h-4 text-orange-300" />;
    case 'stormy':
      return <CloudLightning className="w-4 h-4 text-amber-200" />;
    case 'night':
      return <Moon className="w-4 h-4 text-sky-200" />;
    case 'snowy':
      return <Snowflake className="w-4 h-4 text-cyan-100" />;
    case 'sandstorm':
      return <Wind className="w-4 h-4 text-amber-300" />;
  }
}

export function formatTemp(tempC: number, unit: 'C' | 'F'): string {
  const val = unit === 'C' ? tempC : (tempC * 9) / 5 + 32;
  return `${Math.round(val)}°`;
}

function formatTimeShort(iso: string): string {
  if (!iso || iso.length < 16) return '--:--';
  const hh = parseInt(iso.slice(11, 13), 10);
  const mm = iso.slice(14, 16);
  const period = hh >= 12 ? 'م' : 'ص';
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${hour12}:${mm} ${period}`;
}

function computeSunProgress(sunriseIso: string, sunsetIso: string, nowIso: string): number {
  const toMinutes = (s: string) => {
    if (!s || s.length < 16) return 0;
    return parseInt(s.slice(11, 13), 10) * 60 + parseInt(s.slice(14, 16), 10);
  };
  const sr = toMinutes(sunriseIso);
  const ss = toMinutes(sunsetIso);
  const cur = toMinutes(nowIso);
  if (ss <= sr) return 0.5;
  return Math.max(0, Math.min(1, (cur - sr) / (ss - sr)));
}

export function LiveWeatherSection({
  bundle,
  selectedCity,
  unit,
  loading,
  locating,
  locationError,
  atmosphereScene,
  autoCycle,
  searchInputRef,
  onSelectCity,
  onToggleUnit,
  onUseMyLocation,
  onRefresh,
  onSelectScene,
  onToggleAutoCycle,
  onSyncWithCity,
}: LiveWeatherSectionProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityOption[]>([]);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(async () => {
      const found = await searchCitiesArabic(query);
      if (!cancelled) {
        setResults(found);
        setSearching(false);
        setDropdownOpen(true);
      }
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const current = bundle?.current;
  const today = bundle?.daily?.[0];
  const aqi = bundle?.airQuality;

  const wmo = current
    ? describeWmoCode(current.weatherCode, current.isDay)
    : describeWmoCode(0, true);
  const uvInfo = getUvAssessment(current?.uvIndex ?? 0);
  const aqiInfo = getAqiAssessment(aqi?.europeanAqi ?? 30);
  const pressureInfo = getPressureAssessment(current?.pressure ?? 1013);
  const visibilityInfo = getVisibilityAssessment(current?.visibility ?? 10000);
  const moonPhase = getArabicMoonPhase();
  const sunProgress =
    today && current ? computeSunProgress(today.sunrise, today.sunset, current.time) : 0.5;

  const arabicDate = new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const dailyGuidance =
    current && today && aqi
      ? buildDailyGuidance({
          tempC: current.temperature,
          windKmh: current.windSpeed,
          precipProb: today.precipProbabilityMax,
          uvMax: today.uvMax,
          dust: aqi.dust,
        })
      : wmo.advice;

  // Solar arc SVG coordinate along semicircle
  const arcAngle = Math.PI * (1 - sunProgress);
  const sunX = 110 + 82 * Math.cos(arcAngle);
  const sunY = 92 - 74 * Math.sin(arcAngle);

  return (
    <section
      id="live-weather"
      className="relative bg-black text-white py-20 md:py-24 px-6 md:px-12 lg:px-16 border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header + Search & Unit Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
          <div>
            <p className="text-sm md:text-base text-gray-400 mb-2">
              المرصد الجوي المباشر · {arabicDate}
            </p>
            <h2 className="text-3xl md:text-5xl font-normal text-white leading-snug">
              الأحوال الجوية الآن في {selectedCity.nameAr}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Box */}
            <div ref={searchBoxRef} className="relative flex-1 min-w-[240px] sm:w-80">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-gray-400 absolute right-4 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onFocus={() => {
                    if (results.length > 0) setDropdownOpen(true);
                  }}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ابحث عن أي مدينة عربية أو عالمية..."
                  aria-label="ابحث عن مدينة"
                  className="w-full bg-white/[0.04] border border-white/20 focus:border-white rounded-lg pr-11 pl-4 py-2.5 text-base text-white placeholder:text-gray-400 outline-none transition-colors"
                />
                {searching && (
                  <Loader2 className="w-4 h-4 text-gray-300 animate-spin absolute left-3" />
                )}
              </div>

              {dropdownOpen && (
                <div className="absolute right-0 left-0 top-full mt-2 bg-neutral-950 border border-white/20 rounded-xl overflow-hidden z-30 shadow-2xl">
                  {results.length === 0 ? (
                    <div className="px-4 py-3 text-sm text-gray-400">
                      لا توجد نتائج مطابقة لاسم المدينة.
                    </div>
                  ) : (
                    <ul className="divide-y divide-white/10">
                      {results.map((city) => (
                        <li key={city.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectCity(city);
                              setQuery('');
                              setDropdownOpen(false);
                            }}
                            className="w-full text-right px-4 py-3 hover:bg-white/10 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                          >
                            <span className="text-base text-white">{city.nameAr}</span>
                            <span className="text-sm text-gray-400">{city.countryAr}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Geolocation */}
            <button
              type="button"
              onClick={onUseMyLocation}
              disabled={locating}
              className="liquid-glass border border-white/20 px-4 py-2.5 rounded-lg text-sm md:text-base text-white hover:bg-white hover:text-black transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              {locating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <MapPin className="w-4 h-4" />
              )}
              <span>موقعي الحالي</span>
            </button>

            {/* Unit Segmented Control */}
            <div
              role="group"
              aria-label="وحدة قياس الحرارة"
              className="flex items-center p-1 bg-white/[0.05] border border-white/15 rounded-lg"
            >
              <button
                type="button"
                onClick={() => onToggleUnit('C')}
                className={`px-3 py-1.5 rounded-md text-sm font-num transition-colors cursor-pointer whitespace-nowrap ${
                  unit === 'C'
                    ? 'bg-white text-black font-semibold'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                °C مئوي
              </button>
              <button
                type="button"
                onClick={() => onToggleUnit('F')}
                className={`px-3 py-1.5 rounded-md text-sm font-num transition-colors cursor-pointer whitespace-nowrap ${
                  unit === 'F'
                    ? 'bg-white text-black font-semibold'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                °F فهرنهايت
              </button>
            </div>

            {/* Refresh */}
            <button
              type="button"
              onClick={onRefresh}
              aria-label="تحديث البيانات الجوية"
              className="border border-white/20 p-2.5 rounded-lg text-gray-300 hover:text-white hover:border-white transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {locationError && (
          <p className="text-sm text-amber-300 mb-6">{locationError}</p>
        )}

        {/* Quick Preset City Selector Bar */}
        <div className="flex items-center gap-2 overflow-x-auto weather-scroll pb-3 mb-10">
          {PRESET_CITIES.map((city) => {
            const active = city.id === selectedCity.id;
            return (
              <button
                key={city.id}
                type="button"
                onClick={() => onSelectCity(city)}
                className={`px-4 py-2 rounded-lg text-base transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
                  active
                    ? 'bg-white text-black border-white font-bold'
                    : 'bg-white/[0.03] text-gray-300 border-white/15 hover:border-white/40 hover:text-white'
                }`}
              >
                {city.nameAr}
              </button>
            );
          })}
        </div>

        {/* Dynamic Sky & Day/Night Switcher Bar */}
        <div className="liquid-glass border border-white/20 rounded-xl p-2.5 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            role="group"
            aria-label="تغيير الأجواء وحالة السماء"
            className="flex items-center gap-1.5 overflow-x-auto weather-scroll pb-1 lg:pb-0"
          >
            {ATMOSPHERE_SCENES.map((item) => {
              const isActive = item.id === atmosphereScene;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectScene(item.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs md:text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white text-black font-semibold'
                      : 'text-gray-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <SceneMiniIcon id={item.id} />
                  <span>{item.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0 border-t lg:border-t-0 lg:border-r border-white/15 pt-2 lg:pt-0 lg:pr-3">
            <button
              type="button"
              onClick={onToggleAutoCycle}
              className={`px-3.5 py-2 rounded-lg text-xs md:text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                autoCycle
                  ? 'bg-white/15 text-white border border-white/30'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white border border-transparent'
              }`}
            >
              {autoCycle ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
              <span>{autoCycle ? 'تغيير تلقائي نشط' : 'تشغيل التغيير التلقائي'}</span>
            </button>

            <button
              type="button"
              onClick={onSyncWithCity}
              className="px-3.5 py-2 rounded-lg text-xs md:text-sm font-medium text-gray-200 hover:bg-white/10 hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <LocateFixed className="w-3.5 h-3.5" />
              <span>مطابقة جو {selectedCity.nameAr}</span>
            </button>
          </div>
        </div>

        {/* Main Current Weather Showcase + Advisory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          {/* Dominant Focal Weather Card with Living Sky Atmosphere */}
          <div className="lg:col-span-7 relative overflow-hidden bg-[#090909] border border-white/20 rounded-2xl p-7 md:p-9 flex flex-col justify-between">
            <DynamicAtmosphere scene={atmosphereScene} />

            <div className="relative z-10 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-200 mb-2">
                  <span>{selectedCity.countryAr}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-num">
                    {selectedCity.lat.toFixed(2)}°N, {selectedCity.lon.toFixed(2)}°E
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{wmo.severity}</span>
                </div>
                <h3 className="text-3xl md:text-4xl font-semibold text-white mb-1">
                  {selectedCity.nameAr}
                </h3>
                <p className="text-lg md:text-xl text-gray-200">{wmo.label}</p>
              </div>

              <div className="liquid-glass p-4 rounded-2xl border border-white/20">
                <WeatherIcon kind={wmo.icon} className="w-12 h-12 md:w-14 md:h-14" />
              </div>
            </div>

            <div className="relative z-10 my-8 flex flex-wrap items-end justify-between gap-6 border-y border-white/20 py-6">
              <div className="flex items-baseline gap-4">
                <span className="font-num text-7xl md:text-8xl font-light tracking-tight text-white leading-none">
                  {current ? formatTemp(current.temperature, unit) : '--'}
                </span>
                <div className="space-y-1 text-base text-gray-200">
                  <p>
                    الإحساس الفعلي:{' '}
                    <span className="font-num text-white font-medium">
                      {current ? formatTemp(current.apparentTemperature, unit) : '--'}
                    </span>
                  </p>
                  <p>
                    العظمى{' '}
                    <span className="font-num text-white font-medium">
                      {today ? formatTemp(today.tempMax, unit) : '--'}
                    </span>{' '}
                    / الصغرى{' '}
                    <span className="font-num text-gray-200">
                      {today ? formatTemp(today.tempMin, unit) : '--'}
                    </span>
                  </p>
                </div>
              </div>

              <div className="text-sm md:text-base text-gray-200 space-y-1">
                <p>
                  احتمال الأمطار اليوم:{' '}
                  <span className="font-num text-white font-medium">
                    {today ? `${Math.round(today.precipProbabilityMax)}%` : '--'}
                  </span>
                </p>
                <p>
                  كمية الهطول المتوقعة:{' '}
                  <span className="font-num text-white font-medium">
                    {today ? `${today.precipSum.toFixed(1)} ملم` : '--'}
                  </span>
                </p>
              </div>
            </div>

            <div className="relative z-10">
              <p className="text-sm text-gray-300 mb-1.5">التوصية الجوية لليوم</p>
              <p className="text-base md:text-lg text-white leading-relaxed">{dailyGuidance}</p>
            </div>
          </div>

          {/* Right Column: Air Quality + Solar & Lunar Astronomy */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Air Quality & Dust Monitor */}
            <div className="bg-[#090909] border border-white/15 rounded-2xl p-6 md:p-7 flex-1 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-400 mb-1">جودة الهواء والغبار</p>
                  <h4 className={`text-2xl ${aqiInfo.tone}`}>{aqiInfo.level}</h4>
                </div>
                <div className="text-left">
                  <span className="font-num text-4xl font-light text-white">
                    {aqi ? Math.round(aqi.europeanAqi) : '--'}
                  </span>
                  <span className="block text-xs font-num text-gray-400">AQI</span>
                </div>
              </div>

              <p className="text-base text-gray-300 leading-relaxed mb-5">
                {aqiInfo.guidance}
              </p>

              <div className="grid grid-cols-4 gap-3 pt-4 border-t border-white/10 text-center">
                <div>
                  <span className="block text-xs font-num text-gray-400">PM2.5</span>
                  <span className="font-num text-base text-white">
                    {aqi ? aqi.pm25.toFixed(1) : '--'}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-num text-gray-400">PM10</span>
                  <span className="font-num text-base text-white">
                    {aqi ? aqi.pm10.toFixed(1) : '--'}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-num text-gray-400">الأتربة</span>
                  <span className="font-num text-base text-white">
                    {aqi ? Math.round(aqi.dust) : '--'}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-num text-gray-400">الأوزون O₃</span>
                  <span className="font-num text-base text-white">
                    {aqi ? Math.round(aqi.ozone) : '--'}
                  </span>
                </div>
              </div>
            </div>

            {/* Solar Path & Moon Phase */}
            <div className="bg-[#090909] border border-white/15 rounded-2xl p-6 md:p-7">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-gray-400">مسار الشمس وطور القمر</p>
                <span className="text-sm text-gray-300">
                  القمر: {moonPhase.name} (
                  <span className="font-num">{moonPhase.illumination}%</span>)
                </span>
              </div>

              <div className="flex items-center justify-center my-2">
                <svg
                  viewBox="0 0 220 105"
                  className="w-full max-w-[240px] h-24 overflow-visible"
                  aria-label="مسار الشمس خلال اليوم"
                >
                  <line
                    x1="14"
                    y1="92"
                    x2="206"
                    y2="92"
                    stroke="rgba(255,255,255,0.18)"
                    strokeDasharray="3 4"
                  />
                  <path
                    d="M 28 92 A 82 74 0 0 1 192 92"
                    fill="none"
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={sunX}
                    cy={sunY}
                    r="6"
                    fill="#FCD34D"
                  />
                  <circle
                    cx={sunX}
                    cy={sunY}
                    r="12"
                    fill="rgba(252,211,77,0.18)"
                  />
                </svg>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10 text-base">
                <div className="flex items-center gap-2 text-gray-300">
                  <Sunrise className="w-4 h-4 text-amber-300" />
                  <span>الشروق:</span>
                  <span className="font-num text-white">
                    {today ? formatTimeShort(today.sunrise) : '--:--'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-gray-300">
                  <Sunset className="w-4 h-4 text-orange-300" />
                  <span>الغروب:</span>
                  <span className="font-num text-white">
                    {today ? formatTimeShort(today.sunset) : '--:--'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 6 Detailed Atmospheric Telemetry Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* 1. Wind & Compass */}
          <div className="bg-[#090909] border border-white/15 rounded-2xl p-6 flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Wind className="w-4 h-4 text-gray-300" />
                <span>الرياح والهبات</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-num text-3xl text-white font-light">
                  {current ? Math.round(current.windSpeed) : '--'}
                </span>
                <span className="text-sm text-gray-400">كم/ساعة</span>
              </div>
              <p className="text-base text-gray-300">
                الاتجاه: {current ? getWindDirectionArabic(current.windDirection) : '--'}
              </p>
              <p className="text-sm text-gray-400">
                هبات تصل إلى{' '}
                <span className="font-num text-gray-200">
                  {current ? Math.round(current.windGusts) : '--'} كم/س
                </span>
              </p>
            </div>

            {/* Minimal Compass SVG */}
            <div className="shrink-0 flex flex-col items-center">
              <svg viewBox="0 0 64 64" className="w-16 h-16">
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  fill="none"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="1.2"
                />
                <text
                  x="32"
                  y="12"
                  textAnchor="middle"
                  fill="#9CA3AF"
                  fontSize="8"
                >
                  ش
                </text>
                <g
                  transform={`rotate(${current?.windDirection ?? 0} 32 32)`}
                >
                  <polygon points="32,14 28,36 32,32 36,36" fill="#FFFFFF" />
                  <circle cx="32" cy="32" r="2.5" fill="#000000" stroke="#FFFFFF" />
                </g>
              </svg>
              <span className="font-num text-xs text-gray-400 mt-1">
                {current ? `${Math.round(current.windDirection)}°` : '--'}
              </span>
            </div>
          </div>

          {/* 2. Humidity & Dew Point */}
          <div className="bg-[#090909] border border-white/15 rounded-2xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Droplets className="w-4 h-4 text-sky-300" />
              <span>الرطوبة ونقطة الندى</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-num text-3xl text-white font-light">
                {current ? Math.round(current.humidity) : '--'}%
              </span>
              <span className="text-sm text-gray-400">رطوبة نسبية</span>
            </div>
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden my-2">
              <div
                className="h-full bg-sky-300 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, current?.humidity ?? 0)}%` }}
              />
            </div>
            <p className="text-base text-gray-300">
              نقطة الندى الحالية:{' '}
              <span className="font-num text-white">
                {current ? formatTemp(current.dewPoint, unit) : '--'}
              </span>
            </p>
          </div>

          {/* 3. UV Index */}
          <div className="bg-[#090909] border border-white/15 rounded-2xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Sun className="w-4 h-4 text-amber-300" />
              <span>الأشعة فوق البنفسجية</span>
            </div>
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-2">
                <span className="font-num text-3xl text-white font-light">
                  {current ? current.uvIndex.toFixed(1) : '--'}
                </span>
                <span className={`text-base ${uvInfo.tone}`}>{uvInfo.level}</span>
              </div>
              <span className="text-xs text-gray-400">
                الذروة{' '}
                <span className="font-num text-gray-200">
                  {today ? today.uvMax.toFixed(1) : '--'}
                </span>
              </span>
            </div>
            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden my-2">
              <div
                className="h-full bg-amber-300 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, ((current?.uvIndex ?? 0) / 11) * 100)}%` }}
              />
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">{uvInfo.guidance}</p>
          </div>

          {/* 4. Atmospheric Pressure */}
          <div className="bg-[#090909] border border-white/15 rounded-2xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Gauge className="w-4 h-4 text-gray-300" />
              <span>الضغط الجوي السطحي</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-num text-3xl text-white font-light">
                {current ? Math.round(current.pressure) : '--'}
              </span>
              <span className="text-sm text-gray-400">هكتوباسكال</span>
            </div>
            <p className="text-base text-white">{pressureInfo.status}</p>
            <p className="text-sm text-gray-400 leading-relaxed">{pressureInfo.detail}</p>
          </div>

          {/* 5. Horizontal Visibility */}
          <div className="bg-[#090909] border border-white/15 rounded-2xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Eye className="w-4 h-4 text-gray-300" />
              <span>مدى الرؤية الأفقية</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-num text-3xl text-white font-light">
                {visibilityInfo.kmLabel}
              </span>
            </div>
            <p className="text-base text-gray-300 leading-relaxed">
              {visibilityInfo.status}
            </p>
          </div>

          {/* 6. Cloud Cover & Precipitation */}
          <div className="bg-[#090909] border border-white/15 rounded-2xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <CloudRain className="w-4 h-4 text-sky-300" />
              <span>الغطاء السحابي والهطول</span>
            </div>
            <div className="flex items-baseline gap-4">
              <span className="font-num text-3xl text-white font-light">
                {current ? Math.round(current.cloudCover) : '--'}%
              </span>
              <span className="text-sm text-gray-400">
                هطول حالي:{' '}
                <span className="font-num text-white">
                  {current ? current.precipitation.toFixed(1) : '0.0'} ملم
                </span>
              </span>
            </div>
            <p className="text-base text-gray-300">
              {current && current.cloudCover > 70
                ? 'تغطية سحابية كثيفة تحجب معظم قرص الشمس.'
                : current && current.cloudCover > 25
                  ? 'سحب متفرقة تتحرك عبر الأفق بانتظام.'
                  : 'أفق مفتوح بغطاء سحابي محدود جداً.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
