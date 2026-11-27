import React, { useEffect, useRef } from 'react';

export type AtmosphereSceneId =
  | 'sunny'
  | 'cloudy'
  | 'rainy'
  | 'scorching'
  | 'stormy'
  | 'night'
  | 'snowy'
  | 'sandstorm';

export interface AtmosphereSceneMeta {
  id: AtmosphereSceneId;
  label: string;
  shortLabel: string;
  timeOfDay: 'نهار' | 'غروب' | 'ليل';
  tagline: string;
  skyGradient: string;
  accentGlow: string;
}

export const ATMOSPHERE_SCENES: AtmosphereSceneMeta[] = [
  {
    id: 'sunny',
    label: 'نهار مشمس صافٍ',
    shortLabel: 'مشمس',
    timeOfDay: 'نهار',
    tagline: 'شمس مشرقة . سماء زرقاء . نهار صافٍ',
    skyGradient:
      'linear-gradient(180deg, #0b3b6e 0%, #1d6ca8 38%, #5ca3d6 72%, #1b3146 100%)',
    accentGlow: 'rgba(253, 224, 71, 0.35)',
  },
  {
    id: 'cloudy',
    label: 'أجواء غائمة',
    shortLabel: 'غائم',
    timeOfDay: 'نهار',
    tagline: 'غيوم كثيفة . نسيم معتدل . أفق رمادي',
    skyGradient:
      'linear-gradient(180deg, #1f2937 0%, #374151 42%, #4b5563 72%, #111827 100%)',
    accentGlow: 'rgba(209, 213, 219, 0.18)',
  },
  {
    id: 'rainy',
    label: 'أجواء ممطرة',
    shortLabel: 'ممطر',
    timeOfDay: 'نهار',
    tagline: 'أمطار متواصلة . سحب ركامية . هواء رطب',
    skyGradient:
      'linear-gradient(180deg, #0b1623 0%, #162a3d 45%, #233b52 75%, #091018 100%)',
    accentGlow: 'rgba(125, 211, 252, 0.22)',
  },
  {
    id: 'scorching',
    label: 'شمس حارقة وموجة حر',
    shortLabel: 'شمس حارقة',
    timeOfDay: 'نهار',
    tagline: 'شمس لاهبة . إشعاع قوي . حرارة مرتفعة',
    skyGradient:
      'linear-gradient(180deg, #451a03 0%, #9a3412 36%, #ea580c 68%, #291307 100%)',
    accentGlow: 'rgba(251, 146, 60, 0.45)',
  },
  {
    id: 'stormy',
    label: 'عاصفة رعدية وبرق',
    shortLabel: 'عاصفة رعدية',
    timeOfDay: 'ليل',
    tagline: 'برق ورعد . أمطار غزيرة . رياح نشطة',
    skyGradient:
      'linear-gradient(180deg, #05070b 0%, #111827 42%, #1f2937 74%, #030508 100%)',
    accentGlow: 'rgba(226, 232, 240, 0.25)',
  },
  {
    id: 'night',
    label: 'ليل صافٍ ونجوم',
    shortLabel: 'ليل صافٍ',
    timeOfDay: 'ليل',
    tagline: 'قمر مضيء . سماء مرصعة . ليل هادئ',
    skyGradient:
      'linear-gradient(180deg, #02050c 0%, #071327 45%, #0d213d 76%, #020408 100%)',
    accentGlow: 'rgba(186, 230, 253, 0.22)',
  },
  {
    id: 'snowy',
    label: 'ثلوج وصقيع',
    shortLabel: 'ثلوج',
    timeOfDay: 'نهار',
    tagline: 'ندف ثلجية . برودة قارسة . ضباب أبيض',
    skyGradient:
      'linear-gradient(180deg, #172330 0%, #2b3e52 44%, #475d73 75%, #111820 100%)',
    accentGlow: 'rgba(224, 242, 254, 0.26)',
  },
  {
    id: 'sandstorm',
    label: 'عاصفة رملية وأتربة',
    shortLabel: 'عاصفة رملية',
    timeOfDay: 'غروب',
    tagline: 'رياح محملة بالرمال . تدني الرؤية . أجواء مغبرة',
    skyGradient:
      'linear-gradient(180deg, #3b2610 0%, #784c1d 42%, #a87132 72%, #241608 100%)',
    accentGlow: 'rgba(245, 158, 11, 0.3)',
  },
];

export function mapWmoToScene(code: number, isDay: boolean, tempC: number): AtmosphereSceneId {
  if (code >= 95) return 'stormy';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snowy';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rainy';
  if (code === 45 || code === 48) return 'cloudy';
  if (!isDay) return 'night';
  if (tempC >= 37 && code <= 1) return 'scorching';
  if (code >= 2) return 'cloudy';
  return 'sunny';
}

export function mapEncyclopediaIdToScene(conditionId: string): AtmosphereSceneId {
  switch (conditionId) {
    case 'clear-sunny':
      return 'sunny';
    case 'partly-cloudy':
    case 'overcast':
    case 'fog-mist':
      return 'cloudy';
    case 'drizzle-light-rain':
    case 'heavy-rain':
      return 'rainy';
    case 'thunderstorm':
    case 'hail-sleet':
      return 'stormy';
    case 'sandstorm':
    case 'high-winds':
      return 'sandstorm';
    case 'heatwave':
      return 'scorching';
    case 'snow-frost':
      return 'snowy';
    default:
      return 'sunny';
  }
}

interface DynamicAtmosphereProps {
  scene: AtmosphereSceneId;
  particlesOnly?: boolean;
}

interface CloudPuff {
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  opacity: number;
}

interface DropParticle {
  x: number;
  y: number;
  len: number;
  speed: number;
  wind: number;
  opacity: number;
  radius: number;
  phase: number;
}

interface StarPoint {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
}

export function DynamicAtmosphere({
  scene,
  particlesOnly = false,
}: DynamicAtmosphereProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<AtmosphereSceneId>(scene);
  sceneRef.current = scene;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Pre-generate particle pools so scene switches are instant and smooth
    const rainPool: DropParticle[] = Array.from({ length: 240 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: 12 + Math.random() * 20,
      speed: 11 + Math.random() * 12,
      wind: -3.2 - Math.random() * 2.4,
      opacity: 0.22 + Math.random() * 0.45,
      radius: 1,
      phase: Math.random() * Math.PI * 2,
    }));

    const snowPool: DropParticle[] = Array.from({ length: 160 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: 0,
      speed: 0.9 + Math.random() * 1.9,
      wind: 0.4 + Math.random() * 0.8,
      opacity: 0.35 + Math.random() * 0.6,
      radius: 1.4 + Math.random() * 3.2,
      phase: Math.random() * Math.PI * 2,
    }));

    const sandPool: DropParticle[] = Array.from({ length: 220 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: 16 + Math.random() * 38,
      speed: 10 + Math.random() * 14,
      wind: 0.4 + Math.random() * 1.5,
      opacity: 0.14 + Math.random() * 0.35,
      radius: 1 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
    }));

    const stars: StarPoint[] = Array.from({ length: 170 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.72,
      r: 0.6 + Math.random() * 1.6,
      speed: 0.8 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
    }));

    const clouds: CloudPuff[] = Array.from({ length: 12 }, (_, i) => ({
      x: (i / 12) * (width + 420) - 210,
      y: 45 + (i % 4) * (height * 0.13) + Math.random() * 35,
      w: 220 + Math.random() * 260,
      h: 68 + Math.random() * 58,
      speed: 0.25 + Math.random() * 0.55,
      opacity: 0.16 + Math.random() * 0.22,
    }));

    let flashAlpha = 0;
    let nextLightningAt = performance.now() + 2600;
    let boltPoints: { x: number; y: number }[] = [];

    let shootingStar = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      nextAt: performance.now() + 3400,
    };

    const drawCloud = (c: CloudPuff, colorRgb: string, alphaBoost = 1) => {
      const grad = ctx.createRadialGradient(
        c.x,
        c.y,
        c.h * 0.12,
        c.x,
        c.y,
        c.w * 0.58
      );
      const a = Math.min(0.65, c.opacity * alphaBoost);
      grad.addColorStop(0, `rgba(${colorRgb}, ${a})`);
      grad.addColorStop(0.55, `rgba(${colorRgb}, ${a * 0.45})`);
      grad.addColorStop(1, `rgba(${colorRgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y, c.w * 0.62, c.h * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    const render = (now: number) => {
      const activeScene = sceneRef.current;
      const t = now * 0.001;
      ctx.clearRect(0, 0, width, height);

      // 1. SUNNY DAYTIME — bright golden sun rays & gentle drifting wisps
      if (activeScene === 'sunny') {
        const sunX = width * 0.2;
        const sunY = height * 0.22;

        // Rotating soft light rays
        ctx.save();
        ctx.translate(sunX, sunY);
        ctx.rotate(t * 0.04);
        for (let i = 0; i < 12; i++) {
          ctx.rotate((Math.PI * 2) / 12);
          const rayGrad = ctx.createLinearGradient(0, 0, width * 0.45, 0);
          rayGrad.addColorStop(0, 'rgba(254, 240, 138, 0.16)');
          rayGrad.addColorStop(0.5, 'rgba(254, 240, 138, 0.04)');
          rayGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(0, -10);
          ctx.lineTo(width * 0.45, -38);
          ctx.lineTo(width * 0.45, 38);
          ctx.lineTo(0, 10);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Soft bright cumulus wisps
        for (const c of clouds) {
          c.x += c.speed * 0.7;
          if (c.x - c.w > width + 100) c.x = -c.w;
          drawCloud(c, '255, 255, 255', 0.85);
        }
      }

      // 2. SCORCHING SUN — blazing solar flare, golden dust motes & shimmering heat waves
      if (activeScene === 'scorching') {
        const sunX = width * 0.22;
        const sunY = height * 0.2;

        // Intense pulsing sun flare beams
        ctx.save();
        ctx.translate(sunX, sunY);
        ctx.rotate(-t * 0.06);
        for (let i = 0; i < 16; i++) {
          ctx.rotate((Math.PI * 2) / 16);
          const grad = ctx.createLinearGradient(0, 0, width * 0.6, 0);
          grad.addColorStop(0, 'rgba(254, 215, 170, 0.26)');
          grad.addColorStop(0.45, 'rgba(251, 146, 60, 0.08)');
          grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, -8);
          ctx.lineTo(width * 0.6, -42);
          ctx.lineTo(width * 0.6, 42);
          ctx.lineTo(0, 8);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Shimmering desert heat wave ribbons across lower half
        ctx.lineWidth = 1.5;
        for (let row = 0; row < 7; row++) {
          const baseY = height * 0.46 + row * (height * 0.08);
          ctx.beginPath();
          for (let x = 0; x <= width; x += 24) {
            const waveY =
              baseY +
              Math.sin(x * 0.012 + t * 2.4 + row) * 7 +
              Math.cos(x * 0.025 - t * 1.8) * 3;
            if (x === 0) ctx.moveTo(x, waveY);
            else ctx.lineTo(x, waveY);
          }
          ctx.strokeStyle = `rgba(253, 186, 116, ${0.11 - row * 0.01})`;
          ctx.stroke();
        }

        // Rising dry amber embers/heat dust
        for (let i = 0; i < 70; i++) {
          const p = snowPool[i];
          p.y -= p.speed * 0.55;
          p.x += Math.sin(t * 2 + p.phase) * 0.6;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          ctx.fillStyle = `rgba(254, 215, 170, ${p.opacity * 0.45})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. CLOUDY — dense drifting multi-tone overcast clouds
      if (activeScene === 'cloudy') {
        for (let i = 0; i < clouds.length; i++) {
          const c = clouds[i];
          c.x += c.speed * 1.45;
          if (c.x - c.w > width + 140) c.x = -c.w;
          drawCloud(c, i % 2 === 0 ? '226, 232, 240' : '148, 163, 184', 1.55);
        }
      }

      // 4. RAINY & STORMY — dark clouds + angled falling rain + storm lightning
      if (activeScene === 'rainy' || activeScene === 'stormy') {
        const isStorm = activeScene === 'stormy';
        for (const c of clouds) {
          c.x += c.speed * (isStorm ? 2.4 : 1.5);
          if (c.x - c.w > width + 140) c.x = -c.w;
          drawCloud(c, isStorm ? '71, 85, 105' : '148, 163, 184', isStorm ? 1.7 : 1.25);
        }

        const count = isStorm ? rainPool.length : 165;
        ctx.lineCap = 'round';
        for (let i = 0; i < count; i++) {
          const r = rainPool[i];
          const speedMult = isStorm ? 1.4 : 1;
          r.x += r.wind * speedMult;
          r.y += r.speed * speedMult;
          if (r.y > height + 20) {
            r.y = -25;
            r.x = Math.random() * (width + 180);
          }
          if (r.x < -40) {
            r.x = width + 40;
          }
          ctx.strokeStyle = isStorm
            ? `rgba(226, 232, 240, ${r.opacity * 0.95})`
            : `rgba(186, 230, 253, ${r.opacity * 0.85})`;
          ctx.lineWidth = isStorm ? 1.35 : 1.05;
          ctx.beginPath();
          ctx.moveTo(r.x, r.y);
          ctx.lineTo(r.x + r.wind * 1.4, r.y + r.len * (isStorm ? 1.25 : 1));
          ctx.stroke();
        }

        if (isStorm) {
          if (now >= nextLightningAt) {
            flashAlpha = 0.55;
            nextLightningAt = now + 2600 + Math.random() * 4200;
            // Generate jagged lightning bolt path
            const startX = width * (0.2 + Math.random() * 0.6);
            boltPoints = [{ x: startX, y: 0 }];
            let cx = startX;
            let cy = 0;
            while (cy < height * 0.68) {
              cx += (Math.random() - 0.5) * 70;
              cy += 34 + Math.random() * 44;
              boltPoints.push({ x: cx, y: cy });
            }
          }

          if (flashAlpha > 0.01) {
            ctx.fillStyle = `rgba(241, 245, 249, ${flashAlpha * 0.42})`;
            ctx.fillRect(0, 0, width, height);

            if (boltPoints.length > 1) {
              ctx.save();
              ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(1, flashAlpha * 1.9)})`;
              ctx.lineWidth = 2.4;
              ctx.shadowColor = 'rgba(224, 242, 254, 0.95)';
              ctx.shadowBlur = 18;
              ctx.beginPath();
              ctx.moveTo(boltPoints[0].x, boltPoints[0].y);
              for (let j = 1; j < boltPoints.length; j++) {
                ctx.lineTo(boltPoints[j].x, boltPoints[j].y);
              }
              ctx.stroke();
              ctx.restore();
            }

            flashAlpha *= 0.86;
          }
        }
      }

      // 5. CLEAR STARRY NIGHT — twinkling stars + occasional shooting star
      if (activeScene === 'night') {
        for (const s of stars) {
          const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
          ctx.fillStyle = `rgba(255, 255, 255, ${twinkle})`;
          ctx.beginPath();
          ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        if (!shootingStar.active && now >= shootingStar.nextAt) {
          shootingStar = {
            active: true,
            x: width * (0.35 + Math.random() * 0.55),
            y: height * (0.06 + Math.random() * 0.22),
            vx: -12 - Math.random() * 6,
            vy: 4.5 + Math.random() * 3,
            life: 1,
            nextAt: now + 4500 + Math.random() * 4500,
          };
        }

        if (shootingStar.active) {
          shootingStar.x += shootingStar.vx;
          shootingStar.y += shootingStar.vy;
          shootingStar.life -= 0.032;

          if (shootingStar.life <= 0) {
            shootingStar.active = false;
          } else {
            const tailGrad = ctx.createLinearGradient(
              shootingStar.x,
              shootingStar.y,
              shootingStar.x - shootingStar.vx * 6,
              shootingStar.y - shootingStar.vy * 6
            );
            tailGrad.addColorStop(0, `rgba(255, 255, 255, ${shootingStar.life})`);
            tailGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.strokeStyle = tailGrad;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(shootingStar.x, shootingStar.y);
            ctx.lineTo(
              shootingStar.x - shootingStar.vx * 6,
              shootingStar.y - shootingStar.vy * 6
            );
            ctx.stroke();
          }
        }
      }

      // 6. SNOWY — drifting soft winter flakes & cold fog clouds
      if (activeScene === 'snowy') {
        for (const c of clouds) {
          c.x += c.speed * 0.8;
          if (c.x - c.w > width + 140) c.x = -c.w;
          drawCloud(c, '226, 232, 240', 0.9);
        }

        for (const flake of snowPool) {
          flake.y += flake.speed;
          flake.x += Math.sin(t * 1.1 + flake.phase) * 0.8 + flake.wind * 0.35;
          if (flake.y > height + 10) {
            flake.y = -10;
            flake.x = Math.random() * width;
          }
          if (flake.x > width + 10) flake.x = -10;
          ctx.fillStyle = `rgba(240, 249, 255, ${flake.opacity})`;
          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 7. SANDSTORM — fast horizontal windblown sand streaks & amber dust clouds
      if (activeScene === 'sandstorm') {
        for (const c of clouds) {
          c.x -= c.speed * 3.2;
          if (c.x + c.w < -140) c.x = width + c.w;
          drawCloud(c, '217, 155, 76', 1.35);
        }

        for (const grain of sandPool) {
          grain.x -= grain.speed;
          grain.y += grain.wind * 0.5 + Math.sin(t * 2 + grain.phase) * 0.4;
          if (grain.x < -50) {
            grain.x = width + 50;
            grain.y = Math.random() * height;
          }
          if (grain.y > height + 20) grain.y = -20;

          ctx.strokeStyle = `rgba(253, 210, 140, ${grain.opacity})`;
          ctx.lineWidth = grain.radius;
          ctx.beginPath();
          ctx.moveTo(grain.x, grain.y);
          ctx.lineTo(grain.x + grain.len, grain.y - 2);
          ctx.stroke();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  if (particlesOnly) {
    return (
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {/* Smooth cross-fading sky backgrounds for all 8 weather/time states */}
      {ATMOSPHERE_SCENES.map((item) => (
        <div
          key={item.id}
          className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
          style={{
            background: item.skyGradient,
            opacity: scene === item.id ? 1 : 0,
          }}
        />
      ))}

      {/* Celestial Body: Sunny Golden Sun */}
      <div
        className={`absolute top-[10%] left-[12%] w-32 h-32 md:w-40 md:h-40 rounded-full transition-all duration-1000 ${
          scene === 'sunny' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
        }`}
      >
        <div className="w-full h-full rounded-full animate-sun-pulse bg-radial from-amber-100 via-amber-300/75 to-transparent blur-[2px]" />
        <div className="absolute inset-6 rounded-full bg-amber-50 shadow-[0_0_80px_24px_rgba(253,224,71,0.55)]" />
      </div>

      {/* Celestial Body: Scorching Blazing Sun + Heat Corona */}
      <div
        className={`absolute top-[8%] left-[12%] w-44 h-44 md:w-56 md:h-56 rounded-full transition-all duration-1000 ${
          scene === 'scorching' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
        }`}
      >
        <div className="w-full h-full rounded-full animate-sun-pulse bg-radial from-orange-100 via-amber-400/80 to-transparent blur-sm" />
        <div className="absolute inset-8 rounded-full bg-yellow-50 shadow-[0_0_110px_40px_rgba(251,146,60,0.85)]" />
        <div className="absolute -inset-12 rounded-full animate-heat-wave bg-radial from-orange-500/35 via-amber-600/15 to-transparent" />
      </div>

      {/* Celestial Body: Luminous Night Moon */}
      <div
        className={`absolute top-[12%] left-[14%] w-20 h-20 md:w-24 md:h-24 rounded-full transition-all duration-1000 ${
          scene === 'night' ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
        }`}
      >
        <div className="w-full h-full rounded-full bg-slate-100 shadow-[0_0_60px_18px_rgba(186,230,253,0.38)] relative overflow-hidden">
          <div className="absolute top-3 right-4 w-4 h-4 rounded-full bg-slate-300/45" />
          <div className="absolute bottom-5 left-5 w-5 h-5 rounded-full bg-slate-300/35" />
          <div className="absolute top-9 left-4 w-3 h-3 rounded-full bg-slate-300/40" />
        </div>
      </div>

      {/* 60fps Canvas for Rain, Lightning, Snow, Clouds, Stars, Sandstorm & Heat Waves */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Measured contrast scrim inside weather showcase card */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.48) 55%, rgba(0,0,0,0.78) 100%)',
        }}
      />
    </div>
  );
}
