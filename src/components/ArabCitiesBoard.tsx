import React from 'react';
import { ArrowUpLeft, Droplets, Wind } from 'lucide-react';
import { CityOption, describeWmoCode } from '../data/weatherCatalog';
import { CitySnapshot } from '../services/weatherApi';
import { formatTemp } from './LiveWeatherSection';
import { WeatherIcon } from './WeatherIcon';

interface ArabCitiesBoardProps {
  snapshots: CitySnapshot[];
  selectedCityId: string;
  unit: 'C' | 'F';
  onSelectCity: (city: CityOption) => void;
}

export function ArabCitiesBoard({
  snapshots,
  selectedCityId,
  unit,
  onSelectCity,
}: ArabCitiesBoardProps) {
  return (
    <section
      id="cities"
      className="bg-black text-white py-20 md:py-24 px-6 md:px-12 lg:px-16 border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-sm md:text-base text-gray-400 mb-2">
              متابعة فورية لطقس العواصم والمدن الكبرى
            </p>
            <h2 className="text-3xl md:text-5xl font-normal text-white">
              الأحوال الجوية في المدن العربية
            </h2>
          </div>
          <p className="text-base text-gray-400">
            اختر أي مدينة لعرض توقعاتها الساعية والأسبوعية الكاملة
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {snapshots.map((snap) => {
            const info = describeWmoCode(snap.weatherCode, snap.isDay);
            const active = snap.city.id === selectedCityId;

            return (
              <button
                key={snap.city.id}
                type="button"
                onClick={() => onSelectCity(snap.city)}
                className={`text-right rounded-2xl p-6 border transition-colors cursor-pointer flex flex-col justify-between gap-5 ${
                  active
                    ? 'bg-white/[0.09] border-white'
                    : 'bg-[#090909] border-white/15 hover:border-white/40 hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-400 mb-1">{snap.city.countryAr}</p>
                    <h3 className="text-2xl text-white leading-snug">
                      {snap.city.nameAr}
                    </h3>
                  </div>
                  <WeatherIcon kind={info.icon} className="w-8 h-8 shrink-0" />
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-num text-5xl font-light text-white">
                    {formatTemp(snap.temperature, unit)}
                  </span>
                  <div className="text-left">
                    <span className="block text-base text-gray-200">
                      {info.shortLabel}
                    </span>
                    <span className="font-num text-xs text-gray-400">
                      {formatTemp(snap.tempMax, unit)} / {formatTemp(snap.tempMin, unit)}
                    </span>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-white/10 flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center gap-3 font-num">
                    <span className="flex items-center gap-1">
                      <Droplets className="w-3.5 h-3.5 text-sky-300" />
                      {Math.round(snap.humidity)}%
                    </span>
                    <span className="flex items-center gap-1">
                      <Wind className="w-3.5 h-3.5 text-gray-300" />
                      {Math.round(snap.windSpeed)} كم/س
                    </span>
                  </div>
                  <ArrowUpLeft className="w-4 h-4 text-gray-400" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
