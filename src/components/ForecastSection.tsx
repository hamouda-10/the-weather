import React, { useState } from 'react';
import { ChevronDown, Droplets, Sun, Wind } from 'lucide-react';
import { describeWmoCode } from '../data/weatherCatalog';
import { DailyForecastItem, HourlyPoint } from '../services/weatherApi';
import { formatTemp } from './LiveWeatherSection';
import { WeatherIcon } from './WeatherIcon';

interface ForecastSectionProps {
  hourly: HourlyPoint[];
  daily: DailyForecastItem[];
  unit: 'C' | 'F';
  cityName: string;
}

type ChartMetric = 'temp' | 'rain' | 'wind';

function formatHourArabic(iso: string, index: number): string {
  if (index === 0) return 'الآن';
  if (!iso || iso.length < 13) return '--';
  const h = parseInt(iso.slice(11, 13), 10);
  const period = h >= 12 ? 'م' : 'ص';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12} ${period}`;
}

function formatArabicDay(dateStr: string, index: number): string {
  if (index === 0) return 'اليوم';
  if (index === 1) return 'غداً';
  const dt = new Date(`${dateStr}T12:00:00`);
  return new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  }).format(dt);
}

function formatSunClock(iso: string): string {
  if (!iso || iso.length < 16) return '--:--';
  const hh = parseInt(iso.slice(11, 13), 10);
  const mm = iso.slice(14, 16);
  const period = hh >= 12 ? 'م' : 'ص';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${mm} ${period}`;
}

export function ForecastSection({
  hourly,
  daily,
  unit,
  cityName,
}: ForecastSectionProps) {
  const [metric, setMetric] = useState<ChartMetric>('temp');
  const [activeHourIndex, setActiveHourIndex] = useState(0);
  const [expandedDay, setExpandedDay] = useState<number | null>(0);

  const points = hourly.slice(0, 16);
  const values = points.map((p) => {
    if (metric === 'temp') return unit === 'C' ? p.temperature : (p.temperature * 9) / 5 + 32;
    if (metric === 'rain') return p.precipProbability;
    return p.windSpeed;
  });

  const minVal = values.length ? Math.min(...values) : 0;
  const maxVal = values.length ? Math.max(...values) : 100;
  const span = Math.max(maxVal - minVal, metric === 'rain' ? 20 : 4);
  const paddedMin = metric === 'rain' ? 0 : minVal - span * 0.18;
  const paddedMax = metric === 'rain' ? Math.max(100, maxVal) : maxVal + span * 0.18;

  const svgWidth = 860;
  const svgHeight = 200;
  const padX = 28;
  const padTop = 26;
  const padBottom = 34;

  const coords = points.map((_, idx) => {
    const x =
      points.length > 1
        ? padX + (idx / (points.length - 1)) * (svgWidth - padX * 2)
        : svgWidth / 2;
    const normalized = (values[idx] - paddedMin) / Math.max(1, paddedMax - paddedMin);
    const y = svgHeight - padBottom - normalized * (svgHeight - padTop - padBottom);
    return { x, y };
  });

  const linePath = coords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
  const areaPath = coords.length
    ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${svgHeight - padBottom} L ${coords[0].x.toFixed(1)} ${svgHeight - padBottom} Z`
    : '';

  const strokeColor =
    metric === 'temp' ? '#FCD34D' : metric === 'rain' ? '#7DD3FC' : '#E5E7EB';

  const activePoint = points[Math.min(activeHourIndex, Math.max(0, points.length - 1))];
  const activeWmo = activePoint
    ? describeWmoCode(activePoint.weatherCode, activePoint.isDay)
    : describeWmoCode(0, true);

  // Weekly temperature min/max for normalized range bars
  const weekMin = daily.length ? Math.min(...daily.map((d) => d.tempMin)) : 10;
  const weekMax = daily.length ? Math.max(...daily.map((d) => d.tempMax)) : 35;
  const weekSpan = Math.max(1, weekMax - weekMin);

  return (
    <section
      id="forecasts"
      className="bg-black text-white py-20 md:py-24 px-6 md:px-12 lg:px-16 border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Part 1: 24-Hour Interactive Chart & Timeline */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <p className="text-sm md:text-base text-gray-400 mb-2">
                التغيرات الجوية خلال الساعات القادمة
              </p>
              <h2 className="text-3xl md:text-5xl font-normal text-white">
                توقعات الساعة بالساعة في {cityName}
              </h2>
            </div>

            {/* Metric Segmented Switcher */}
            <div
              role="tablist"
              aria-label="اختيار مؤشر الرسم البياني"
              className="flex items-center p-1 bg-white/[0.04] border border-white/15 rounded-lg self-start md:self-auto"
            >
              {(
                [
                  { id: 'temp', label: 'درجة الحرارة' },
                  { id: 'rain', label: 'فرصة الأمطار' },
                  { id: 'wind', label: 'سرعة الرياح' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={metric === tab.id}
                  onClick={() => setMetric(tab.id)}
                  className={`px-4 py-2 rounded-md text-sm md:text-base transition-colors cursor-pointer whitespace-nowrap ${
                    metric === tab.id
                      ? 'bg-white text-black font-bold'
                      : 'text-gray-300 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive SVG Chart Panel */}
          <div className="bg-[#090909] border border-white/15 rounded-2xl p-6 md:p-8">
            {activePoint && (
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <WeatherIcon kind={activeWmo.icon} className="w-7 h-7" />
                  <div>
                    <p className="text-lg text-white">
                      {formatHourArabic(activePoint.time, activeHourIndex)} · {activeWmo.label}
                    </p>
                    <p className="text-sm text-gray-400">
                      اضغط أو مرر على أي نقطة زمنية لاستعراض تفاصيل الساعة
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 text-base">
                  <div>
                    <span className="text-gray-400 ml-1.5">الحرارة:</span>
                    <span className="font-num text-white font-medium">
                      {formatTemp(activePoint.temperature, unit)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 ml-1.5">الأمطار:</span>
                    <span className="font-num text-sky-300">
                      {Math.round(activePoint.precipProbability)}%
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 ml-1.5">الرياح:</span>
                    <span className="font-num text-white">
                      {Math.round(activePoint.windSpeed)} كم/س
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 ml-1.5">الرطوبة:</span>
                    <span className="font-num text-gray-200">
                      {Math.round(activePoint.humidity)}%
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="w-full overflow-x-auto weather-scroll">
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full min-w-[640px] h-52 select-none"
                role="img"
                aria-label="مخطط توقعات الطقس الساعية"
              >
                <defs>
                  <linearGradient id="weatherAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={strokeColor} stopOpacity="0.24" />
                    <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {[0.25, 0.5, 0.75].map((ratio) => {
                  const y = padTop + ratio * (svgHeight - padTop - padBottom);
                  return (
                    <line
                      key={ratio}
                      x1={padX}
                      y1={y}
                      x2={svgWidth - padX}
                      y2={y}
                      stroke="rgba(255,255,255,0.08)"
                      strokeDasharray="4 4"
                    />
                  );
                })}

                {areaPath && <path d={areaPath} fill="url(#weatherAreaGrad)" />}
                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                )}

                {coords.map((pt, idx) => {
                  const isActive = idx === activeHourIndex;
                  const valLabel =
                    metric === 'temp'
                      ? `${Math.round(values[idx])}°`
                      : metric === 'rain'
                        ? `${Math.round(values[idx])}%`
                        : `${Math.round(values[idx])}`;
                  return (
                    <g
                      key={points[idx].time}
                      onMouseEnter={() => setActiveHourIndex(idx)}
                      onClick={() => setActiveHourIndex(idx)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={pt.x - 24}
                        y={0}
                        width={48}
                        height={svgHeight}
                        fill="transparent"
                      />
                      {isActive && (
                        <line
                          x1={pt.x}
                          y1={padTop}
                          x2={pt.x}
                          y2={svgHeight - padBottom}
                          stroke="rgba(255,255,255,0.28)"
                          strokeWidth="1"
                        />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isActive ? 5.5 : 3.2}
                        fill={isActive ? '#FFFFFF' : strokeColor}
                        stroke="#000000"
                        strokeWidth="1.5"
                      />
                      {(isActive || idx % 2 === 0) && (
                        <text
                          x={pt.x}
                          y={pt.y - 11}
                          textAnchor="middle"
                          fill={isActive ? '#FFFFFF' : '#D1D5DB'}
                          fontSize="11"
                          className="font-num"
                        >
                          {valLabel}
                        </text>
                      )}
                      {idx % 2 === 0 && (
                        <text
                          x={pt.x}
                          y={svgHeight - 10}
                          textAnchor="middle"
                          fill={isActive ? '#FFFFFF' : '#9CA3AF'}
                          fontSize="11"
                        >
                          {formatHourArabic(points[idx].time, idx)}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Scrollable 24-hour strip */}
            <div className="mt-6 pt-5 border-t border-white/10 flex gap-3 overflow-x-auto weather-scroll pb-2">
              {hourly.map((item, idx) => {
                const desc = describeWmoCode(item.weatherCode, item.isDay);
                const selected = idx === activeHourIndex;
                return (
                  <button
                    key={item.time}
                    type="button"
                    onClick={() => setActiveHourIndex(Math.min(idx, points.length - 1))}
                    className={`min-w-[96px] rounded-xl px-3 py-3.5 text-center border transition-colors cursor-pointer shrink-0 ${
                      selected
                        ? 'bg-white/12 border-white/40 text-white'
                        : 'bg-white/[0.02] border-white/10 text-gray-300 hover:border-white/25'
                    }`}
                  >
                    <span className="block text-sm text-gray-300 mb-2">
                      {formatHourArabic(item.time, idx)}
                    </span>
                    <div className="flex justify-center mb-2">
                      <WeatherIcon kind={desc.icon} className="w-6 h-6" />
                    </div>
                    <span className="block font-num text-lg text-white">
                      {formatTemp(item.temperature, unit)}
                    </span>
                    <span className="block font-num text-xs text-sky-300 mt-1">
                      {Math.round(item.precipProbability)}% مطر
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Part 2: 7-Day Extended Forecast */}
        <div>
          <div className="mb-8">
            <p className="text-sm md:text-base text-gray-400 mb-2">
              النظرة الأسبوعية المفصلة
            </p>
            <h2 className="text-3xl md:text-5xl font-normal text-white">
              توقعات السبعة أيام القادمة
            </h2>
          </div>

          <div className="bg-[#090909] border border-white/15 rounded-2xl divide-y divide-white/10 overflow-hidden">
            {daily.map((day, idx) => {
              const info = describeWmoCode(day.weatherCode, true);
              const isExpanded = expandedDay === idx;
              const startPct = ((day.tempMin - weekMin) / weekSpan) * 100;
              const widthPct = Math.max(8, ((day.tempMax - day.tempMin) / weekSpan) * 100);

              return (
                <div key={day.date}>
                  <button
                    type="button"
                    onClick={() => setExpandedDay(isExpanded ? null : idx)}
                    aria-expanded={isExpanded}
                    className="w-full px-5 md:px-7 py-5 hover:bg-white/[0.03] transition-colors grid grid-cols-12 items-center gap-3 text-right cursor-pointer"
                  >
                    {/* Day Name */}
                    <div className="col-span-4 sm:col-span-3">
                      <span className="text-lg md:text-xl text-white block">
                        {formatArabicDay(day.date, idx)}
                      </span>
                      <span className="text-sm text-gray-400">{info.shortLabel}</span>
                    </div>

                    {/* Weather Icon & Rain Probability */}
                    <div className="col-span-3 sm:col-span-3 flex items-center gap-3">
                      <WeatherIcon kind={info.icon} className="w-6 h-6 shrink-0" />
                      <span className="font-num text-sm text-sky-300 whitespace-nowrap">
                        {Math.round(day.precipProbabilityMax)}%
                      </span>
                    </div>

                    {/* Min / Bar / Max */}
                    <div className="col-span-4 sm:col-span-5 flex items-center gap-3">
                      <span className="font-num text-sm md:text-base text-gray-400 w-9 text-left shrink-0">
                        {formatTemp(day.tempMin, unit)}
                      </span>
                      <div className="hidden sm:block flex-1 h-1.5 bg-white/10 rounded-full relative overflow-hidden">
                        <div
                          className="absolute top-0 bottom-0 rounded-full bg-gradient-to-l from-amber-300 to-sky-300"
                          style={{
                            left: `${startPct}%`,
                            width: `${widthPct}%`,
                          }}
                        />
                      </div>
                      <span className="font-num text-sm md:text-base text-white font-medium w-9 text-right shrink-0">
                        {formatTemp(day.tempMax, unit)}
                      </span>
                    </div>

                    {/* Expand chevron */}
                    <div className="col-span-1 flex justify-end">
                      <ChevronDown
                        className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180 text-white' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-5 md:px-7 pb-6 pt-2 bg-white/[0.02] border-t border-white/5">
                      <p className="text-base text-gray-300 mb-4 leading-relaxed">
                        {info.label} — {info.advice}
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm md:text-base">
                        <div className="flex items-center gap-2 text-gray-300">
                          <Droplets className="w-4 h-4 text-sky-300 shrink-0" />
                          <span>كمية الأمطار:</span>
                          <span className="font-num text-white">
                            {day.precipSum.toFixed(1)} ملم
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-300">
                          <Wind className="w-4 h-4 text-gray-300 shrink-0" />
                          <span>أقصى رياح:</span>
                          <span className="font-num text-white">
                            {Math.round(day.windSpeedMax)} كم/س
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-300">
                          <Sun className="w-4 h-4 text-amber-300 shrink-0" />
                          <span>أقصى UV:</span>
                          <span className="font-num text-white">
                            {day.uvMax.toFixed(1)}
                          </span>
                        </div>
                        <div className="text-gray-300">
                          <span>الشروق / الغروب: </span>
                          <span className="font-num text-white">
                            {formatSunClock(day.sunrise)} · {formatSunClock(day.sunset)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
