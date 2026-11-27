import React, { useState } from 'react';
import { ShieldAlert, Compass, Car, Trees, Anchor } from 'lucide-react';
import {
  ALL_WEATHER_CONDITIONS,
  CONDITION_CATEGORIES,
  ConditionCategory,
  WeatherConditionEntry,
} from '../data/weatherCatalog';
import { WeatherIcon } from './WeatherIcon';

const ENCYCLOPEDIA_BANNER_IMG =
  '/src/assets/images/weather_clear_desert_1795745921825.jpg';

function severityTone(severity: WeatherConditionEntry['severity']): string {
  switch (severity) {
    case 'مستقر':
      return 'text-emerald-300';
    case 'معتدل':
      return 'text-sky-300';
    case 'يتطلب حذراً':
      return 'text-amber-300';
    case 'شديد الخطورة':
      return 'text-rose-300';
  }
}

interface WeatherConditionsEncyclopediaProps {
  onPreviewCondition?: (conditionId: string) => void;
}

export function WeatherConditionsEncyclopedia({
  onPreviewCondition,
}: WeatherConditionsEncyclopediaProps) {
  const [category, setCategory] = useState<ConditionCategory>('all');
  const [selectedId, setSelectedId] = useState<string>(ALL_WEATHER_CONDITIONS[0].id);
  const [imgFailed, setImgFailed] = useState(false);

  const filtered =
    category === 'all'
      ? ALL_WEATHER_CONDITIONS
      : ALL_WEATHER_CONDITIONS.filter((c) => c.category === category);

  const activeCondition =
    filtered.find((c) => c.id === selectedId) ||
    ALL_WEATHER_CONDITIONS.find((c) => c.id === selectedId) ||
    filtered[0];

  return (
    <section
      id="conditions"
      className="bg-black text-white py-20 md:py-24 px-6 md:px-12 lg:px-16 border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto">
        {/* Editorial Atmospheric Banner */}
        <div className="relative rounded-2xl overflow-hidden border border-white/15 mb-12 min-h-[260px] md:min-h-[300px] flex items-end">
          {!imgFailed ? (
            <img
              src={ENCYCLOPEDIA_BANNER_IMG}
              alt="أشعة الشمس الذهبية فوق الصحراء تحت سماء داكنة صافية"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-l from-neutral-900 via-black to-neutral-950" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/65 to-black/25" />

          <div className="relative z-10 p-7 md:p-10 max-w-3xl">
            <p className="text-sm md:text-base text-gray-300 mb-2">
              دليل شامل لاثنتي عشرة ظاهرة جوية
            </p>
            <h2 className="text-3xl md:text-5xl font-normal text-white mb-3 leading-snug">
              موسوعة الأحوال الجوية الشاملة
            </h2>
            <p className="text-base md:text-lg text-gray-300 leading-relaxed">
              تعرّف على كل حالة جوية من السماء الصافية وموجات الحر إلى الأمطار الغزيرة والعواصف الرعدية والرملية والثلوج، مع المعايير العلمية وإرشادات السلامة الكاملة.
            </p>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div
          role="tablist"
          aria-label="تصنيف الأحوال الجوية"
          className="flex flex-wrap items-center gap-2 mb-8"
        >
          {CONDITION_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setCategory(cat.id);
                  const nextList =
                    cat.id === 'all'
                      ? ALL_WEATHER_CONDITIONS
                      : ALL_WEATHER_CONDITIONS.filter((c) => c.category === cat.id);
                  if (nextList.length && !nextList.some((item) => item.id === selectedId)) {
                    setSelectedId(nextList[0].id);
                  }
                }}
                className={`px-5 py-2.5 rounded-lg text-base border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white text-black border-white font-bold'
                    : 'bg-white/[0.03] text-gray-300 border-white/15 hover:border-white/40 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Split Layout: Condition Selector Grid + Deep Scientific Detail Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Grid of all conditions */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filtered.map((item) => {
              const isSelected = activeCondition?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`text-right rounded-2xl p-5 border transition-colors cursor-pointer flex flex-col justify-between gap-4 ${
                    isSelected
                      ? 'bg-white/[0.09] border-white text-white'
                      : 'bg-[#090909] border-white/15 text-gray-200 hover:border-white/35 hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-gray-400 mb-1">
                        {item.categoryLabel} ·{' '}
                        <span className={severityTone(item.severity)}>
                          {item.severity}
                        </span>
                      </p>
                      <h3 className="text-xl md:text-2xl text-white leading-snug">
                        {item.title}
                      </h3>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10 shrink-0">
                      <WeatherIcon kind={item.icon} className="w-6 h-6" />
                    </div>
                  </div>

                  <p className="text-sm md:text-base text-gray-300 leading-relaxed">
                    {item.subtitle}
                  </p>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-gray-400 font-num">
                    <span>{item.typicalTemp}</span>
                    <span>{item.typicalWind}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sticky Scientific & Safety Inspector */}
          {activeCondition && (
            <aside className="lg:col-span-5 lg:sticky lg:top-8 bg-[#090909] border border-white/20 rounded-2xl p-6 md:p-8 space-y-6">
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
                <div>
                  <p className="text-sm text-gray-400 mb-1">
                    {activeCondition.categoryLabel} ·{' '}
                    <span className={severityTone(activeCondition.severity)}>
                      مستوى الخطورة: {activeCondition.severity}
                    </span>
                  </p>
                  <h3 className="text-3xl text-white leading-snug">
                    {activeCondition.title}
                  </h3>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/15 shrink-0">
                  <WeatherIcon kind={activeCondition.icon} className="w-9 h-9" />
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-lg text-gray-200 leading-relaxed">
                  {activeCondition.summary}
                </p>
                <div className="pt-2">
                  <p className="text-sm text-gray-400 mb-1 flex items-center gap-2">
                    <Compass className="w-4 h-4 text-gray-300" />
                    <span>التفسير العلمي للظاهرة</span>
                  </p>
                  <p className="text-base text-gray-300 leading-relaxed">
                    {activeCondition.scientificCause}
                  </p>
                </div>
              </div>

              {/* Typical Meteorological Ranges */}
              <div className="grid grid-cols-2 gap-3 py-4 border-y border-white/10">
                <div>
                  <span className="block text-xs text-gray-400 mb-1">نطاق الحرارة المعتاد</span>
                  <span className="font-num text-base text-white">
                    {activeCondition.typicalTemp}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-gray-400 mb-1">سرعة الرياح</span>
                  <span className="font-num text-base text-white">
                    {activeCondition.typicalWind}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-gray-400 mb-1">مدى الرؤية الأفقية</span>
                  <span className="font-num text-base text-white">
                    {activeCondition.typicalVisibility}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-gray-400 mb-1">الضغط الجوي</span>
                  <span className="font-num text-base text-white">
                    {activeCondition.typicalPressure}
                  </span>
                </div>
              </div>

              {/* Safety Tips */}
              <div>
                <p className="text-sm text-gray-400 mb-3 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-300" />
                  <span>إرشادات السلامة والتعامل</span>
                </p>
                <ul className="space-y-2.5 text-base text-gray-200">
                  {activeCondition.safetyTips.map((tip, i) => (
                    <li key={i} className="leading-relaxed">
                      <span className="font-num text-gray-400 ml-2">0{i + 1}.</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Sector Impacts */}
              <div className="pt-4 border-t border-white/10 space-y-3 text-sm md:text-base">
                <div className="flex items-start gap-3">
                  <Car className="w-4 h-4 text-gray-400 mt-1 shrink-0" />
                  <p className="text-gray-300">
                    <span className="text-white ml-1.5">القيادة والطرق:</span>
                    {activeCondition.sectorImpacts.driving}
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Trees className="w-4 h-4 text-gray-400 mt-1 shrink-0" />
                  <p className="text-gray-300">
                    <span className="text-white ml-1.5">الأنشطة الخارجية:</span>
                    {activeCondition.sectorImpacts.outdoor}
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Anchor className="w-4 h-4 text-gray-400 mt-1 shrink-0" />
                  <p className="text-gray-300">
                    <span className="text-white ml-1.5">البحر والملاحة:</span>
                    {activeCondition.sectorImpacts.marine}
                  </p>
                </div>
              </div>

              {onPreviewCondition && (
                <button
                  type="button"
                  onClick={() => onPreviewCondition(activeCondition.id)}
                  className="w-full bg-white text-black py-3 px-5 rounded-lg text-sm md:text-base font-semibold hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  معاينة هذا الجو في السماء الآن
                </button>
              )}
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}
