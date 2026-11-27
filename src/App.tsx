import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CityOption, PRESET_CITIES } from './data/weatherCatalog';
import {
  CitySnapshot,
  CompleteWeatherBundle,
  fetchArabCitiesSnapshot,
  fetchCompleteWeather,
} from './services/weatherApi';
import { HeroSection } from './components/HeroSection';
import { LiveWeatherSection } from './components/LiveWeatherSection';
import { ForecastSection } from './components/ForecastSection';
import { WeatherConditionsEncyclopedia } from './components/WeatherConditionsEncyclopedia';
import { ArabCitiesBoard } from './components/ArabCitiesBoard';
import {
  ATMOSPHERE_SCENES,
  AtmosphereSceneId,
  mapEncyclopediaIdToScene,
  mapWmoToScene,
} from './components/DynamicAtmosphere';

const FEATURED_BOARD_CITIES = PRESET_CITIES.slice(0, 8);
const AUTO_CYCLE_INTERVAL_MS = 6500;

export default function App() {
  const [selectedCity, setSelectedCity] = useState<CityOption>(PRESET_CITIES[0]);
  const [unit, setUnit] = useState<'C' | 'F'>('C');
  const [bundle, setBundle] = useState<CompleteWeatherBundle | null>(null);
  const [snapshots, setSnapshots] = useState<CitySnapshot[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [locating, setLocating] = useState<boolean>(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [atmosphereScene, setAtmosphereScene] = useState<AtmosphereSceneId>('sunny');
  const [autoCycle, setAutoCycle] = useState<boolean>(true);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const loadCityWeather = useCallback(async (city: CityOption) => {
    setLoading(true);
    setLocationError(null);
    const data = await fetchCompleteWeather(city);
    setBundle(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadCityWeather(selectedCity);
  }, [selectedCity, loadCityWeather]);

  useEffect(() => {
    let active = true;
    fetchArabCitiesSnapshot(FEATURED_BOARD_CITIES).then((items) => {
      if (active) setSnapshots(items);
    });
    return () => {
      active = false;
    };
  }, []);

  // Automatically cycle the sky through Sunny -> Cloudy -> Rainy -> Scorching -> Stormy -> Night -> Snowy -> Sandstorm
  useEffect(() => {
    if (!autoCycle) return;
    const timer = window.setInterval(() => {
      setAtmosphereScene((prev) => {
        const idx = ATMOSPHERE_SCENES.findIndex((s) => s.id === prev);
        const nextIdx = (idx + 1) % ATMOSPHERE_SCENES.length;
        return ATMOSPHERE_SCENES[nextIdx].id;
      });
    }, AUTO_CYCLE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [autoCycle]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectScene = (scene: AtmosphereSceneId) => {
    setAutoCycle(false);
    setAtmosphereScene(scene);
  };

  const handleSyncWithCity = () => {
    if (!bundle?.current) return;
    setAutoCycle(false);
    const matched = mapWmoToScene(
      bundle.current.weatherCode,
      bundle.current.isDay,
      bundle.current.temperature
    );
    setAtmosphereScene(matched);
  };

  const handleCycleNextScene = () => {
    setAutoCycle(false);
    setAtmosphereScene((prev) => {
      const idx = ATMOSPHERE_SCENES.findIndex((s) => s.id === prev);
      return ATMOSPHERE_SCENES[(idx + 1) % ATMOSPHERE_SCENES.length].id;
    });
  };

  const handlePreviewEncyclopediaCondition = (conditionId: string) => {
    setAutoCycle(false);
    setAtmosphereScene(mapEncyclopediaIdToScene(conditionId));
    scrollToSection('live-weather');
  };

  const handleFocusSearch = () => {
    scrollToSection('live-weather');
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 450);
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('المتصفح الحالي لا يدعم خدمة تحديد الموقع الجغرافي.');
      return;
    }

    setLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const customCity: CityOption = {
          id: `gps-${pos.coords.latitude.toFixed(2)}-${pos.coords.longitude.toFixed(2)}`,
          nameAr: 'موقعك الحالي',
          countryAr: 'رصد جغرافي مباشر',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          timezone: 'auto',
        };
        setSelectedCity(customCity);
        setLocating(false);
      },
      () => {
        setLocationError(
          'تعذّر الوصول إلى موقعك الحالي؛ يرجى السماح بصلاحية الموقع أو اختيار مدينتك من البحث.'
        );
        setLocating(false);
      },
      { timeout: 8000 }
    );
  };

  const handleBoardSelectCity = (city: CityOption) => {
    setSelectedCity(city);
    scrollToSection('live-weather');
  };

  return (
    <div id="top" className="min-h-screen bg-black text-white">
      <HeroSection
        scene={atmosphereScene}
        onCycleNextScene={handleCycleNextScene}
        onFocusSearch={handleFocusSearch}
        onExploreWeather={() => scrollToSection('live-weather')}
        onExploreConditions={() => scrollToSection('conditions')}
      />

      <main>
        <LiveWeatherSection
          bundle={bundle}
          selectedCity={selectedCity}
          unit={unit}
          loading={loading}
          locating={locating}
          locationError={locationError}
          atmosphereScene={atmosphereScene}
          autoCycle={autoCycle}
          searchInputRef={searchInputRef}
          onSelectCity={setSelectedCity}
          onToggleUnit={setUnit}
          onUseMyLocation={handleUseMyLocation}
          onRefresh={() => void loadCityWeather(selectedCity)}
          onSelectScene={handleSelectScene}
          onToggleAutoCycle={() => setAutoCycle((prev) => !prev)}
          onSyncWithCity={handleSyncWithCity}
        />

        {bundle && (
          <ForecastSection
            hourly={bundle.hourly}
            daily={bundle.daily}
            unit={unit}
            cityName={selectedCity.nameAr}
          />
        )}

        <WeatherConditionsEncyclopedia
          onPreviewCondition={handlePreviewEncyclopediaCondition}
        />

        {snapshots.length > 0 && (
          <ArabCitiesBoard
            snapshots={snapshots}
            selectedCityId={selectedCity.id}
            unit={unit}
            onSelectCity={handleBoardSelectCity}
          />
        )}
      </main>

      <footer className="bg-black border-t border-white/15 py-12 px-6 md:px-12 lg:px-16">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <a href="#top" className="text-2xl font-extrabold text-white">
              سحاب
            </a>
            <p className="text-sm text-gray-400 mt-1">
              المرصد الجوي العربي الشامل لجميع الأحوال الجوية والتوقعات اليومية والأسبوعية.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-gray-300">
            <a href="#live-weather" className="hover:text-white transition-colors">
              الطقس الآن
            </a>
            <a href="#forecasts" className="hover:text-white transition-colors">
              التوقعات
            </a>
            <a href="#conditions" className="hover:text-white transition-colors">
              موسوعة الظواهر
            </a>
            <a href="#cities" className="hover:text-white transition-colors">
              المدن العربية
            </a>
          </div>

          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} سحاب · بيانات الأرصاد المباشرة عبر Open-Meteo
          </p>
        </div>
      </footer>
    </div>
  );
}
