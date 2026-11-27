import React from 'react';
import { AnimatedHeading } from './AnimatedHeading';
import { FadeIn } from './FadeIn';
import {
  ATMOSPHERE_SCENES,
  AtmosphereSceneId,
  DynamicAtmosphere,
} from './DynamicAtmosphere';

interface HeroSectionProps {
  scene: AtmosphereSceneId;
  onCycleNextScene: () => void;
  onFocusSearch: () => void;
  onExploreWeather: () => void;
  onExploreConditions: () => void;
}

const HERO_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260403_050628_c4e32401-fab4-4a27-b7a8-6e9291cd5959.mp4';

export function HeroSection({
  scene,
  onCycleNextScene,
  onFocusSearch,
  onExploreWeather,
  onExploreConditions,
}: HeroSectionProps) {
  const activeMeta =
    ATMOSPHERE_SCENES.find((s) => s.id === scene) || ATMOSPHERE_SCENES[0];

  return (
    <section className="relative min-h-screen w-full flex flex-col bg-black text-white overflow-hidden">
      {/* Raw full-screen background video: NO dark overlay, NO gradient overlay, NO dimming */}
      <video
        src={HERO_VIDEO_URL}
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Pure transparent live weather particles (rain, snow, sun rays, stars) with zero background overlay */}
      <DynamicAtmosphere scene={scene} particlesOnly />

      {/* Navbar */}
      <header className="relative z-20 px-6 md:px-12 lg:px-16 pt-6">
        <div className="liquid-glass rounded-xl px-4 py-2 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-2xl font-semibold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            سحاب
          </a>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-8 text-sm text-white"
          >
            <a
              href="#live-weather"
              className="hover:text-gray-300 transition-colors whitespace-nowrap shrink-0"
            >
              الطقس الآن
            </a>
            <a
              href="#forecasts"
              className="hover:text-gray-300 transition-colors whitespace-nowrap shrink-0"
            >
              التوقعات
            </a>
            <a
              href="#conditions"
              className="hover:text-gray-300 transition-colors whitespace-nowrap shrink-0"
            >
              موسوعة الظواهر
            </a>
            <a
              href="#cities"
              className="hover:text-gray-300 transition-colors whitespace-nowrap shrink-0"
            >
              المدن العربية
            </a>
          </nav>

          <button
            type="button"
            onClick={onFocusSearch}
            className="bg-white text-black px-6 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            ابحث عن مدينتك
          </button>
        </div>
      </header>

      {/* Hero Content anchored at bottom of viewport */}
      <div className="relative z-10 px-6 md:px-12 lg:px-16 flex-1 flex flex-col justify-end pb-12 lg:pb-16">
        <div className="lg:grid lg:grid-cols-2 lg:items-end gap-8">
          {/* Primary Column */}
          <div>
            <AnimatedHeading
              text={'رصدٌ دقيقٌ للسماء\nومعرفةٌ بكل أحوال الطقس.'}
              className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-normal mb-4 leading-[1.2] text-white"
              initialDelay={200}
              charDelay={30}
            />

            <FadeIn delay={800} duration={1000}>
              <p className="text-base md:text-lg text-gray-300 mb-5 max-w-2xl leading-relaxed">
                نرصد لك تغيرات المناخ لحظةً بلحظة، من النهار المشمس والشمس الحارقة إلى الغيوم والأمطار والليل الصافي.
              </p>
            </FadeIn>

            <FadeIn delay={1200} duration={1000}>
              <div className="flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={onExploreWeather}
                  className="bg-white text-black px-8 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors cursor-pointer whitespace-nowrap"
                >
                  استكشف الطقس الآن
                </button>
                <button
                  type="button"
                  onClick={onExploreConditions}
                  className="liquid-glass border border-white/20 text-white px-8 py-3 rounded-lg font-medium hover:bg-white hover:text-black transition-colors cursor-pointer whitespace-nowrap"
                >
                  موسوعة الأحوال الجوية
                </button>
              </div>
            </FadeIn>
          </div>

          {/* Opposite Column - Minimal Liquid Glass Tag (click cycles weather scene) */}
          <div className="flex items-end justify-start lg:justify-end mt-8 lg:mt-0">
            <FadeIn delay={1400} duration={1000}>
              <button
                type="button"
                onClick={onCycleNextScene}
                title="اضغط لتبديل حالة الأجواء"
                className="liquid-glass border border-white/20 px-6 py-3 rounded-xl text-right hover:border-white/40 transition-colors cursor-pointer"
              >
                <span className="text-lg md:text-xl lg:text-2xl font-light text-white whitespace-nowrap">
                  {activeMeta.label} . {activeMeta.timeOfDay}.
                </span>
              </button>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  );
}
