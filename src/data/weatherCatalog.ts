export interface CityOption {
  id: string;
  nameAr: string;
  countryAr: string;
  lat: number;
  lon: number;
  timezone: string;
}

export type WeatherIconKind =
  | 'clear-day'
  | 'clear-night'
  | 'partly-cloudy-day'
  | 'partly-cloudy-night'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'heavy-rain'
  | 'snow'
  | 'hail'
  | 'thunderstorm'
  | 'sandstorm'
  | 'wind'
  | 'heatwave';

export interface WmoDescription {
  label: string;
  shortLabel: string;
  icon: WeatherIconKind;
  severity: 'هادئ' | 'معتدل' | 'انتباه' | 'تحذير';
  advice: string;
}

export type ConditionCategory =
  | 'all'
  | 'clear-heat'
  | 'rain-clouds'
  | 'storms-wind'
  | 'special';

export interface WeatherConditionEntry {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<ConditionCategory, 'all'>;
  categoryLabel: string;
  icon: WeatherIconKind;
  severity: 'مستقر' | 'معتدل' | 'يتطلب حذراً' | 'شديد الخطورة';
  summary: string;
  scientificCause: string;
  typicalTemp: string;
  typicalWind: string;
  typicalVisibility: string;
  typicalPressure: string;
  safetyTips: string[];
  sectorImpacts: {
    driving: string;
    outdoor: string;
    marine: string;
  };
}

export const PRESET_CITIES: CityOption[] = [
  { id: 'cairo', nameAr: 'القاهرة', countryAr: 'مصر', lat: 30.0444, lon: 31.2357, timezone: 'Africa/Cairo' },
  { id: 'riyadh', nameAr: 'الرياض', countryAr: 'السعودية', lat: 24.7136, lon: 46.6753, timezone: 'Asia/Riyadh' },
  { id: 'dubai', nameAr: 'دبي', countryAr: 'الإمارات', lat: 25.2048, lon: 55.2708, timezone: 'Asia/Dubai' },
  { id: 'makkah', nameAr: 'مكة المكرمة', countryAr: 'السعودية', lat: 21.4225, lon: 39.8262, timezone: 'Asia/Riyadh' },
  { id: 'alexandria', nameAr: 'الإسكندرية', countryAr: 'مصر', lat: 31.2001, lon: 29.9187, timezone: 'Africa/Cairo' },
  { id: 'amman', nameAr: 'عمّان', countryAr: 'الأردن', lat: 31.9454, lon: 35.9284, timezone: 'Asia/Amman' },
  { id: 'doha', nameAr: 'الدوحة', countryAr: 'قطر', lat: 25.2854, lon: 51.531, timezone: 'Asia/Qatar' },
  { id: 'kuwait', nameAr: 'الكويت', countryAr: 'الكويت', lat: 29.3759, lon: 47.9774, timezone: 'Asia/Kuwait' },
  { id: 'beirut', nameAr: 'بيروت', countryAr: 'لبنان', lat: 33.8938, lon: 35.5018, timezone: 'Asia/Beirut' },
  { id: 'rabat', nameAr: 'الرباط', countryAr: 'المغرب', lat: 34.0209, lon: -6.8416, timezone: 'Africa/Casablanca' },
  { id: 'jeddah', nameAr: 'جدة', countryAr: 'السعودية', lat: 21.5433, lon: 39.1728, timezone: 'Asia/Riyadh' },
  { id: 'istanbul', nameAr: 'إسطنبول', countryAr: 'تركيا', lat: 41.0082, lon: 28.9784, timezone: 'Europe/Istanbul' },
];

export function describeWmoCode(code: number, isDay = true): WmoDescription {
  switch (code) {
    case 0:
      return {
        label: isDay ? 'سماء صافية ومشمسة' : 'سماء صافية ليلاً',
        shortLabel: 'صافٍ',
        icon: isDay ? 'clear-day' : 'clear-night',
        severity: 'هادئ',
        advice: isDay
          ? 'أجواء مثالية للأنشطة الخارجية مع استقرار تام في حركة الرياح والرؤية.'
          : 'ليلة صافية وهادئة، قد تنخفض الحرارة تدريجياً قرب ساعات الفجر.',
      };
    case 1:
      return {
        label: isDay ? 'صافٍ غالباً' : 'صافٍ غالباً ليلاً',
        shortLabel: 'صافٍ غالباً',
        icon: isDay ? 'clear-day' : 'clear-night',
        severity: 'هادئ',
        advice: 'سحب خفيفة متفرقة لا تؤثر على سطوع الشمس أو الأنشطة اليومية.',
      };
    case 2:
      return {
        label: 'غائم جزئياً',
        shortLabel: 'غائم جزئياً',
        icon: isDay ? 'partly-cloudy-day' : 'partly-cloudy-night',
        severity: 'هادئ',
        advice: 'تغطية سحابية متقطعة تلطف أشعة الشمس وتمنح أجواءً مريحة.',
      };
    case 3:
      return {
        label: 'غائم كلياً',
        shortLabel: 'غائم كلياً',
        icon: 'cloudy',
        severity: 'معتدل',
        advice: 'غيوم كثيفة تغطي الأفق بالكامل، يُنصح بمتابعة احتمالات الهطول الخفيف.',
      };
    case 45:
    case 48:
      return {
        label: code === 48 ? 'ضباب جليدي كثيف' : 'ضباب وشبورة مائية',
        shortLabel: 'ضباب',
        icon: 'fog',
        severity: 'انتباه',
        advice: 'انخفاض ملحوظ في مدى الرؤية الأفقية؛ يُرجى القيادة ببطء واستخدام أنوار الضباب.',
      };
    case 51:
    case 53:
    case 55:
      return {
        label: code === 55 ? 'رذاذ مطري كثيف' : 'رذاذ خفيف متقطع',
        shortLabel: 'رذاذ',
        icon: 'drizzle',
        severity: 'معتدل',
        advice: 'زخات رذاذ لطيفة تبلل الطرقات؛ يُفضل حمل معطف خفيف مقاوم للماء.',
      };
    case 56:
    case 57:
      return {
        label: 'رذاذ متجمد',
        shortLabel: 'رذاذ متجمد',
        icon: 'hail',
        severity: 'انتباه',
        advice: 'احتمال تكون طبقة رقيقة زلقة على الطرق؛ الحذر الشديد أثناء التنقل.',
      };
    case 61:
    case 63:
      return {
        label: code === 63 ? 'أمطار متوسطة متواصلة' : 'أمطار خفيفة',
        shortLabel: 'ماطر',
        icon: 'rain',
        severity: 'معتدل',
        advice: 'هطول مطري منتظم؛ احرص على اصطحاب مظلة وترك مسافة أمان إضافية عند القيادة.',
      };
    case 65:
      return {
        label: 'أمطار غزيرة',
        shortLabel: 'أمطار غزيرة',
        icon: 'heavy-rain',
        severity: 'تحذير',
        advice: 'غزارة في الهطول قد تؤدي لتجمعات المياه؛ يُنصح بتجنب الأودية والطرق المنخفضة.',
      };
    case 66:
    case 67:
      return {
        label: 'أمطار متجمدة',
        shortLabel: 'مطر متجمد',
        icon: 'hail',
        severity: 'تحذير',
        advice: 'ظروف انزلاق شديدة على الأسطح المكشوفة والطرق السريعة.',
      };
    case 71:
    case 73:
    case 75:
      return {
        label: code === 75 ? 'تساقط ثلوج كثيفة' : 'تساقط ثلوج',
        shortLabel: 'ثلوج',
        icon: 'snow',
        severity: code === 75 ? 'تحذير' : 'انتباه',
        advice: 'أجواء شديدة البرودة مع تراكم للثلوج؛ ارتدِ ملابس شتوية ثقيلة متعددة الطبقات.',
      };
    case 77:
      return {
        label: 'حبيبات ثلجية وبَرَد خفيف',
        shortLabel: 'بَرَد خفيف',
        icon: 'hail',
        severity: 'انتباه',
        advice: 'تساقط حبيبات جليدية صغيرة؛ يُنصح بالاحتماء في الأماكن المغطاة.',
      };
    case 80:
    case 81:
    case 82:
      return {
        label: code === 82 ? 'زخات مطرية عنيفة' : 'زخات مطرية متفرقة',
        shortLabel: 'زخات مطر',
        icon: code === 82 ? 'heavy-rain' : 'rain',
        severity: code === 82 ? 'تحذير' : 'معتدل',
        advice: 'تقلبات سريعة في شدة الهطول بين حين وآخر خلال الساعات القادمة.',
      };
    case 85:
    case 86:
      return {
        label: 'زخات ثلجية قوية',
        shortLabel: 'زخات ثلج',
        icon: 'snow',
        severity: 'انتباه',
        advice: 'تدني مؤقت في الرؤية أثناء الزخات الثلجية؛ توخَّ الحذر على المرتفعات.',
      };
    case 95:
      return {
        label: 'عواصف رعدية وبرق',
        shortLabel: 'عاصفة رعدية',
        icon: 'thunderstorm',
        severity: 'تحذير',
        advice: 'نشاط رعدي وبرق نشط؛ تجنب المساحات المكشوفة والوقوف تحت الأشجار العالية.',
      };
    case 96:
    case 99:
      return {
        label: 'عواصف رعدية مصحوبة بالبَرَد',
        shortLabel: 'رعد وبَرَد',
        icon: 'thunderstorm',
        severity: 'تحذير',
        advice: 'أحوال جوية قاسية مع تساقط لحبات البَرَد؛ التزم بالبقاء داخل المباني الآمنة.',
      };
    default:
      return {
        label: 'أجواء متقلبة',
        shortLabel: 'متقلب',
        icon: 'partly-cloudy-day',
        severity: 'معتدل',
        advice: 'تغير تدريجي في العناصر الجوية؛ تابع التحديث الساعي أولاً بأول.',
      };
  }
}

export function getWindDirectionArabic(degrees: number): string {
  const normalized = ((degrees % 360) + 360) % 360;
  const dirs = [
    'شمالية',
    'شمالية شرقية',
    'شرقية',
    'جنوبية شرقية',
    'جنوبية',
    'جنوبية غربية',
    'غربية',
    'شمالية غربية',
  ];
  return dirs[Math.round(normalized / 45) % 8];
}

export function getUvAssessment(uv: number): {
  level: string;
  guidance: string;
  tone: string;
} {
  if (uv < 3) {
    return {
      level: 'منخفض',
      guidance: 'آمن للتعرض المباشر دون إجراءات وقاية إضافية.',
      tone: 'text-emerald-300',
    };
  }
  if (uv < 6) {
    return {
      level: 'متوسط',
      guidance: 'يُنصح بنظارة شمسية والظل وقت الظهيرة.',
      tone: 'text-amber-300',
    };
  }
  if (uv < 8) {
    return {
      level: 'مرتفع',
      guidance: 'استخدم واقي شمس وتجنب التعرض الطويل بين ١١ ص و ٣ م.',
      tone: 'text-orange-300',
    };
  }
  if (uv < 11) {
    return {
      level: 'مرتفع جداً',
      guidance: 'حماية إضافية ضرورية؛ قلل البقاء تحت الشمس المباشرة.',
      tone: 'text-rose-300',
    };
  }
  return {
    level: 'شديد الخطورة',
    guidance: 'تجنب أشعة الشمس المباشرة تماماً خلال ساعات الذروة.',
    tone: 'text-red-400',
  };
}

export function getAqiAssessment(aqi: number): {
  level: string;
  guidance: string;
  tone: string;
} {
  if (aqi <= 20) {
    return {
      level: 'ممتاز ونقي',
      guidance: 'الهواء نقي تماماً ومثالي للرياضة والأنشطة المفتوحة.',
      tone: 'text-emerald-300',
    };
  }
  if (aqi <= 40) {
    return {
      level: 'جيد',
      guidance: 'جودة هواء مريحة ومناسبة لغالبية السكان دون قيود.',
      tone: 'text-sky-300',
    };
  }
  if (aqi <= 60) {
    return {
      level: 'متوسط',
      guidance: 'قد يشعر أصحاب الحساسية التنفسية بانزعاج طفيف في الخارج.',
      tone: 'text-amber-300',
    };
  }
  if (aqi <= 80) {
    return {
      level: 'ضعيف',
      guidance: 'يُفضل تقليل المجهود البدني العالي في الهواء الطلق.',
      tone: 'text-orange-300',
    };
  }
  return {
    level: 'ملوث ومغبر',
    guidance: 'يُنصح بإغلاق النوافذ وتجنب الخروج غير الضروري خاصة لمرضى الربو.',
    tone: 'text-rose-300',
  };
}

export function getPressureAssessment(hpa: number): {
  status: string;
  detail: string;
} {
  if (hpa >= 1020) {
    return {
      status: 'مرتفع جوي مستقر',
      detail: 'يعزز صفاء الأجواء وهدوء حركة الرياح السطحية.',
    };
  }
  if (hpa >= 1008) {
    return {
      status: 'ضغط اعتيادي متوازن',
      detail: 'أحوال جوية مستقرة دون تقلبات حادة متوقعة.',
    };
  }
  return {
    status: 'منخفض جوي نشط',
    detail: 'قد يصاحبه نشاط للرياح وتزايد فرص الغيوم والأمطار.',
  };
}

export function getVisibilityAssessment(meters: number): {
  kmLabel: string;
  status: string;
} {
  const km = meters / 1000;
  const kmLabel = km >= 10 ? `${Math.round(km)} كم` : `${km.toFixed(1)} كم`;
  if (km >= 10) return { kmLabel, status: 'رؤية أفقية واضحة تماماً' };
  if (km >= 5) return { kmLabel, status: 'رؤية جيدة مع عوالق خفيفة' };
  if (km >= 2) return { kmLabel, status: 'رؤية متوسطة بفعل الضباب أو الأتربة' };
  return { kmLabel, status: 'رؤية منخفضة تستدعي الحذر الشديد' };
}

export function getArabicMoonPhase(date = new Date()): {
  name: string;
  illumination: number;
} {
  // Known new moon reference: 2000-01-06 18:14 UTC
  const synodicMonth = 29.53058867;
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSince = (date.getTime() - knownNewMoon) / 86400000;
  const phase = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth;
  const ratio = phase / synodicMonth;
  const illumination = Math.round(((1 - Math.cos(ratio * 2 * Math.PI)) / 2) * 100);

  if (ratio < 0.03 || ratio > 0.97) return { name: 'محاق', illumination };
  if (ratio < 0.22) return { name: 'هلال متزايد', illumination };
  if (ratio < 0.28) return { name: 'تربيع أول', illumination };
  if (ratio < 0.47) return { name: 'أحدب متزايد', illumination };
  if (ratio < 0.53) return { name: 'بدر مكتمل', illumination };
  if (ratio < 0.72) return { name: 'أحدب متناقص', illumination };
  if (ratio < 0.78) return { name: 'تربيع أخير', illumination };
  return { name: 'هلال متناقص', illumination };
}

export function buildDailyGuidance(params: {
  tempC: number;
  windKmh: number;
  precipProb: number;
  uvMax: number;
  dust: number;
}): string {
  const notes: string[] = [];
  if (params.tempC >= 37) {
    notes.push('حرارة مرتفعة تتطلب الإكثار من شرب المياه وتجنب الشمس المباشرة وقت الظهيرة');
  } else if (params.tempC <= 12) {
    notes.push('أجواء باردة نسبياً تستدعي ارتداء معطف دافئ خصوصاً خلال المساء والصباح الباكر');
  } else {
    notes.push('درجات حرارة معتدلة وملائمة للتنقل والعمل والأنشطة المفتوحة');
  }

  if (params.precipProb >= 55) {
    notes.push('مع فرص عالية لهطول الأمطار فاحرص على اصطحاب مظلة');
  } else if (params.dust >= 60) {
    notes.push('مع وجود أتربة مثارة في الهواء يُنصح بوقاية الجهاز التنفسي');
  } else if (params.windKmh >= 35) {
    notes.push('مع نشاط ملحوظ للرياح على الطرق المفتوحة والمرتفعات');
  } else if (params.uvMax >= 8) {
    notes.push('ويُفضل استخدام واقي الشمس خلال ساعات الذروة');
  }

  return `${notes.join('، ')}.`;
}

export const CONDITION_CATEGORIES: { id: ConditionCategory; label: string }[] = [
  { id: 'all', label: 'جميع الأحوال الجوية' },
  { id: 'clear-heat', label: 'الصفاء والحرارة' },
  { id: 'rain-clouds', label: 'الأمطار والغيوم' },
  { id: 'storms-wind', label: 'العواصف والرياح' },
  { id: 'special', label: 'الظواهر الخاصة' },
];

export const ALL_WEATHER_CONDITIONS: WeatherConditionEntry[] = [
  {
    id: 'clear-sunny',
    title: 'سماء صافية ومشمسة',
    subtitle: 'استقرار تام وصفاء بصري عالٍ',
    category: 'clear-heat',
    categoryLabel: 'الصفاء والحرارة',
    icon: 'clear-day',
    severity: 'مستقر',
    summary:
      'أجواء مشرقة تخلو من السحب المؤثرة مع إشعاع شمسي مباشر واستقرار واسع في الضغط الجوي.',
    scientificCause:
      'ينتج غالباً عن سيطرة مرتفع جوي يهبط فيه الهواء نحو السطح مما يمنع تكاثف بخار الماء وتشكّل الغيوم.',
    typicalTemp: '18°م – 34°م',
    typicalWind: '5 – 18 كم/س',
    typicalVisibility: 'أكثر من 15 كم',
    typicalPressure: '1016 – 1028 هـ.ب',
    safetyTips: [
      'ارتداء نظارة شمسية في ساعات الظهيرة لحماية العينين.',
      'الحفاظ على ترطيب الجسم عند البقاء لفترات طويلة في الخارج.',
      'مراقبة مؤشر الأشعة فوق البنفسجية في الأشهر الصيفية.',
    ],
    sectorImpacts: {
      driving: 'رؤية مثالية على الطرق السريعة مع الانتباه لوهج الشمس عند الشروق والغروب.',
      outdoor: 'ظروف ممتازة للرحلات والرياضة والتصوير الفوتوغرافي.',
      marine: 'بحر هادئ وملائم تماماً للملاحة والأنشطة الساحلية.',
    },
  },
  {
    id: 'partly-cloudy',
    title: 'غائم جزئياً',
    subtitle: 'سحب متفرقة وتلطيف طبيعي للحرارة',
    category: 'rain-clouds',
    categoryLabel: 'الأمطار والغيوم',
    icon: 'partly-cloudy-day',
    severity: 'مستقر',
    summary:
      'تغطي الغيوم ما بين ربع ونصف قبة السماء، فتتناوب فترات سطوع الشمس مع ظلال السحب العابرة.',
    scientificCause:
      'تتكون بفعل تيارات حمل هوائية معتدلة أو عبور جبهات رطبة خفيفة على ارتفاعات متوسطة.',
    typicalTemp: '15°م – 29°م',
    typicalWind: '10 – 24 كم/س',
    typicalVisibility: '10 – 15 كم',
    typicalPressure: '1012 – 1018 هـ.ب',
    safetyTips: [
      'الأشعة فوق البنفسجية تخترق السحب المتفرقة؛ لا تهمل الوقاية في الصيف.',
      'متابعة النشرة الساعية لاحتمال تزايد السحب لاحقاً.',
      'أجواء مناسبة للعمل الميداني والتنقل الطويل.',
    ],
    sectorImpacts: {
      driving: 'طرق جافة ورؤية واضحة مع تباين مريح في الإضاءة.',
      outdoor: 'مثالي للمشي والأنشطة الرياضية الخارجية طوال اليوم.',
      marine: 'أمواج خفيفة إلى معتدلة ومستقرة.',
    },
  },
  {
    id: 'overcast',
    title: 'غائم كلياً',
    subtitle: 'غطاء سحابي متصل يحجب قرص الشمس',
    category: 'rain-clouds',
    categoryLabel: 'الأمطار والغيوم',
    icon: 'cloudy',
    severity: 'معتدل',
    summary:
      'طبقة متصلة من السحب الطبقية أو الركامية تغلف الأفق بالكامل، مما يقلل التباين الحراري بين النهار والليل.',
    scientificCause:
      'يحدث عند تدفق كتل هوائية رطبة واسعة بالتزامن مع اقتراب منخفض جوي أو جبهة دافئة.',
    typicalTemp: '10°م – 23°م',
    typicalWind: '12 – 30 كم/س',
    typicalVisibility: '7 – 12 كم',
    typicalPressure: '1006 – 1014 هـ.ب',
    safetyTips: [
      'الاستعداد لاحتمال تساقط رذاذ أو أمطار خفيفة مفاجئة.',
      'تشغيل أضواء المركبة مبكراً في فترات العصر والغروب.',
      'اصطحاب سترة خفيفة تحسباً لانخفاض الحرارة.',
    ],
    sectorImpacts: {
      driving: 'رؤية جيدة عموماً مع إضاءة نهارية خافتة.',
      outdoor: 'مناسب للتنزه مع التحسب لبدء هطول مطري.',
      marine: 'ارتفاع تدريجي في سرعة الرياح السطحية.',
    },
  },
  {
    id: 'fog-mist',
    title: 'ضباب وشبورة مائية',
    subtitle: 'تكاثف سطحي يقلص مدى الرؤية الأفقية',
    category: 'special',
    categoryLabel: 'الظواهر الخاصة',
    icon: 'fog',
    severity: 'يتطلب حذراً',
    summary:
      'سحابة منخفضة تلامس سطح الأرض تتشكل غالباً في ساعات الفجر والصباح الباكر بالقرب من المسطحات المائية والطرق الزراعية.',
    scientificCause:
      'يتكاثف بخار الماء قرب السطح عندما تبرد الأرض ليلاً وتصل درجة الحرارة إلى نقطة الندى مع سكون الرياح.',
    typicalTemp: '4°م – 19°م',
    typicalWind: '0 – 10 كم/س',
    typicalVisibility: 'أقل من 1 كم',
    typicalPressure: '1014 – 1024 هـ.ب',
    safetyTips: [
      'استخدام مصابيح الضباب المنخفضة وتجنب الضوء العالي لأنه ينعكس ويضعف الرؤية.',
      'مضاعفة مسافة الأمان وخفض السرعة على الطرق السريعة والجسور.',
      'تأجيل السفر المبكر حتى انقشاع الشبورة بعد شروق الشمس بساعتين.',
    ],
    sectorImpacts: {
      driving: 'حرج في ساعات الصباح الباكر؛ خطر الحوادث المتتابعة مرتفع.',
      outdoor: 'رطوبة عالية وبرودة ملموسة في الأماكن المكشوفة.',
      marine: 'تقييد مؤقت لحركة القوارب والموانئ حتى تحسن الرؤية.',
    },
  },
  {
    id: 'drizzle-light-rain',
    title: 'رذاذ وأمطار خفيفة',
    subtitle: 'هطول لطيف يبلل السطوح وينعش الهواء',
    category: 'rain-clouds',
    categoryLabel: 'الأمطار والغيوم',
    icon: 'drizzle',
    severity: 'معتدل',
    summary:
      'قطرات مطر صغيرة ومتقاربة أو زخات خفيفة متقطعة تُنقّي الغلاف الجوي من الغبار وتلطف الحرارة.',
    scientificCause:
      'تنتج من سحب طبقية منخفضة مشبعة بالرطوبة دون تيارات صاعدة عنيفة.',
    typicalTemp: '9°م – 22°م',
    typicalWind: '10 – 25 كم/س',
    typicalVisibility: '4 – 8 كم',
    typicalPressure: '1005 – 1012 هـ.ب',
    safetyTips: [
      'الانتباه لكون الدقائق الأولى من المطر تجعل الأسفلت أكثر انزلاقاً بسبب اختلاط الماء بالزيوت.',
      'فحص مساحات الزجاج واصطحاب مظلة خفيفة.',
      'تجنب استخدام الفرامل المفاجئة في المنعطفات.',
    ],
    sectorImpacts: {
      driving: 'طرق زلقة نسبياً وتحتاج تهدئة السرعة.',
      outdoor: 'ممتع للمشي القصير مع ملابس مقاومة للرذاذ.',
      marine: 'اضطراب طفيف في سطح البحر وتراجع متوسط في الرؤية.',
    },
  },
  {
    id: 'heavy-rain',
    title: 'أمطار غزيرة',
    subtitle: 'كميات هطول مرتفعة وفرص لتجمع السيول',
    category: 'rain-clouds',
    categoryLabel: 'الأمطار والغيوم',
    icon: 'heavy-rain',
    severity: 'شديد الخطورة',
    summary:
      'تساقط كثيف ومتواصل للأمطار بمعدل يتجاوز 10 ملم في الساعة، قد يؤدي إلى تشكل السيول وتجمع المياه في الأنفاق والمنخفضات.',
    scientificCause:
      'تنشأ عن منخفضات جوية عميقة وسحب ركامية مزنية محملة بكميات ضخمة من بخار الماء.',
    typicalTemp: '6°م – 24°م',
    typicalWind: '25 – 55 كم/س',
    typicalVisibility: '0.5 – 3 كم',
    typicalPressure: '994 – 1005 هـ.ب',
    safetyTips: [
      'الابتعاد تماماً عن مجاري الأودية والشعاب والأنفاق المغمورة بالمياه.',
      'عدم المجازفة بعبور تجمعات المياه العميقة بالسيارة.',
      'تأمين تصريف مياه الأسطح وفصل الأجهزة الخارجية المكشوفة.',
    ],
    sectorImpacts: {
      driving: 'خطر الانزلاق المائي وتدني الرؤية الحاد؛ يُفضل تجنب القيادة غير الضرورية.',
      outdoor: 'تعليق الأنشطة الميدانية والرحلات البرية تماماً.',
      marine: 'بحر مضطرب وأمواج مرتفعة غير صالحة للإبحار الصغير.',
    },
  },
  {
    id: 'thunderstorm',
    title: 'عواصف رعدية وبرق',
    subtitle: 'تفريغ كهربائي جوي وهبات رياح هابطة',
    category: 'storms-wind',
    categoryLabel: 'العواصف والرياح',
    icon: 'thunderstorm',
    severity: 'شديد الخطورة',
    summary:
      'سحب ركامية شاهقة تنتج ومضات برق قوية وأصوات رعد متتابعة ورياحاً هابطة مفاجئة مع أمطار غزيرة.',
    scientificCause:
      'تنشأ نتيجة عدم استقرار جوي حاد وتيارات حمل صاعدة قوية تولد شحنات كهربائية متعاكسة داخل السحابة.',
    typicalTemp: '12°م – 30°م',
    typicalWind: '40 – 85 كم/س',
    typicalVisibility: '0.5 – 4 كم',
    typicalPressure: '990 – 1004 هـ.ب',
    safetyTips: [
      'الاحتماء الفوري داخل المباني المغلقة أو المركبات المعدنية ذات النوافذ المغلقة.',
      'الابتعاد عن الأشجار المعزولة والأعمدة المعدنية والمسطحات المائية المفتوحة.',
      'فصل الأجهزة الإلكترونية الحساسة وتجنب الوقوف في الشرفات.',
    ],
    sectorImpacts: {
      driving: 'خطير جداً بسبب الهبات الجانبية المفاجئة وضعف الرؤية.',
      outdoor: 'إخلاء كامل للملاعب والحدائق والمواقع الإنشائية.',
      marine: 'تحذير ملاحي فوري وضرورة العودة للموانئ قبل وصول العاصفة.',
    },
  },
  {
    id: 'sandstorm',
    title: 'عواصف رملية وأتربة مثارة',
    subtitle: 'حبيبات رملية محمولة بالرياح وتدنٍ حاد للرؤية',
    category: 'storms-wind',
    categoryLabel: 'العواصف والرياح',
    icon: 'sandstorm',
    severity: 'شديد الخطورة',
    summary:
      'ظاهرة جوية بارزة في البيئات الصحراوية وشبه الصحراوية حيث ترفع الرياح النشطة كميات كثيفة من الرمال والغبار الدقيق.',
    scientificCause:
      'تحدث عند مرور رياح سطحية سريعة أو جبهات هوائية باردة فوق أراضٍ جافة مفككة التربة.',
    typicalTemp: '20°م – 44°م',
    typicalWind: '35 – 75 كم/س',
    typicalVisibility: 'أقل من 500 م',
    typicalPressure: '1000 – 1010 هـ.ب',
    safetyTips: [
      'إحكام إغلاق النوافذ والأبواب واستخدام منقيات الهواء داخل المنازل.',
      'ارتداء كمامة واقية ونظارة محكمة عند الاضطرار للخروج، خاصة لمرضى الربو.',
      'تجنب الوقوف المفاجئ وسط المسار السريع عند انعدام الرؤية؛ أخرج إلى كتف الطريق بأمان.',
    ],
    sectorImpacts: {
      driving: 'خطر شديد على الطرق الصحراوية السريعة مع احتمالية انعدام الرؤية.',
      outdoor: 'توقف تام للأنشطة الخارجية وأعمال البناء والرحلات البرية.',
      marine: 'انخفاض حاد للرؤية الساحلية وارتفاع موج مفاجئ.',
    },
  },
  {
    id: 'high-winds',
    title: 'رياح شديدة وعاصفة',
    subtitle: 'هبات قوية تؤثر على المنشآت والطرق المفتوحة',
    category: 'storms-wind',
    categoryLabel: 'العواصف والرياح',
    icon: 'wind',
    severity: 'يتطلب حذراً',
    summary:
      'تيارات هوائية متواصلة أو متقطعة بسرعة تتجاوز 45 كم/س، قادرة على تحريك الأجسام غير المثبتة وإثارة الأمواج.',
    scientificCause:
      'تنجم عن انحدار حاد في قيم الضغط الجوي بين مرتفع ومنخفض متجاورين.',
    typicalTemp: '8°م – 32°م',
    typicalWind: '45 – 90 كم/س',
    typicalVisibility: '5 – 12 كم',
    typicalPressure: '995 – 1008 هـ.ب',
    safetyTips: [
      'تثبيت المظلات واللوحات والأثاث الموضوع في الشرفات والأسطح.',
      'الابتعاد عن الأشجار القديمة واللوحات الإعلانية والرافعات.',
      'إحكام قبضة المقود خاصة عند قيادة الشاحنات والسيارات المرتفعة.',
    ],
    sectorImpacts: {
      driving: 'رياح جانبية قوية على الجسور والطرق المكشوفة.',
      outdoor: 'صعوبة ممارسة الأنشطة المفتوحة وخطر تطاير الأجسام.',
      marine: 'أمواج عالية واضطراب شديد يمنع القوارب الصغيرة من الإبحار.',
    },
  },
  {
    id: 'heatwave',
    title: 'موجة حر شديدة',
    subtitle: 'ارتفاع قياسي ومستمر في درجات الحرارة العظمى',
    category: 'clear-heat',
    categoryLabel: 'الصفاء والحرارة',
    icon: 'heatwave',
    severity: 'شديد الخطورة',
    summary:
      'فترة ممتدة تتجاوز فيها الحرارة المعدلات الموسمية بدرجات كبيرة مع ارتفاع الإجهاد الحراري ومؤشر الأشعة الشمسية.',
    scientificCause:
      'تتكون بفعل قبة حرارية ومرتفع جوي علوي يحبس الهواء الساخن قرب السطح لعدة أيام متتالية.',
    typicalTemp: '40°م – 50°م',
    typicalWind: '8 – 28 كم/س',
    typicalVisibility: '8 – 14 كم',
    typicalPressure: '1002 – 1012 هـ.ب',
    safetyTips: [
      'تجنب العمل أو الرياضة تحت أشعة الشمس بين الساعة 11 صباحاً و4 عصراً.',
      'الإكثار من شرب الماء والسوائل الباردة وارتداء ملابس قطنية فاتحة اللون.',
      'عدم ترك الأطفال أو الحيوانات الأليفة داخل المركبات المتوقفة ولو لدقائق.',
    ],
    sectorImpacts: {
      driving: 'التأكد من ضغط الإطارات ومستوى مبرد المحرك قبل الرحلات الطويلة.',
      outdoor: 'خطر الإجهاد الحراري وضربات الشمس مرتفع جداً.',
      marine: 'مياه دافئة مع إشعاع شمسي منعكس قوي يتطلب حماية قصوى.',
    },
  },
  {
    id: 'snow-frost',
    title: 'صقيع وثلوج',
    subtitle: 'انخفاض ما دون الصفر وتساقط بلورات الثلج',
    category: 'special',
    categoryLabel: 'الظواهر الخاصة',
    icon: 'snow',
    severity: 'يتطلب حذراً',
    summary:
      'تساقط لندف الثلج الأبيض وتجمد الرطوبة على الأسطح والمزروعات عندما تهبط الحرارة إلى الصفر المئوي أو دونه.',
    scientificCause:
      'ينتج عن تعمق كتل هوائية قطبية باردة تصاحبها رطوبة كافية لتشكل البلورات الثلجية داخل السحب.',
    typicalTemp: '-8°م – 2°م',
    typicalWind: '15 – 45 كم/س',
    typicalVisibility: '0.5 – 5 كم',
    typicalPressure: '1000 – 1022 هـ.ب',
    safetyTips: [
      'ارتداء عدة طبقات عازلة للبرد وتغطية الأطراف والرأس جيداً.',
      'الحذر من الجليد الأسود الخفي على الطرق الجبلية والمرتفعات.',
      'حماية أنابيب المياه المكشوفة والمحاصيل الزراعية من التجمد الليلي.',
    ],
    sectorImpacts: {
      driving: 'تراكمات ثلجية وانزلاق خطير يتطلب سلاسل أو إطارات شتوية.',
      outdoor: 'خطر انخفاض حرارة الجسم عند البقاء طويلاً دون تدفئة.',
      marine: 'مياه شديدة البرودة ورذاذ متجمد في المناطق الشمالية.',
    },
  },
  {
    id: 'hail-sleet',
    title: 'بَرَد وزخات جليدية',
    subtitle: 'تساقط كرات جليدية صلبة أثناء العواصف النشطة',
    category: 'special',
    categoryLabel: 'الظواهر الخاصة',
    icon: 'hail',
    severity: 'شديد الخطورة',
    summary:
      'حبيبات أو كرات من الجليد الصلب تتساقط فجأة من السحب الرعدية القوية وقد تلحق أضراراً بالمركبات والمزروعات.',
    scientificCause:
      'تحمل التيارات الصاعدة القوية قطرات الماء إلى طبقات شاهقة شديدة البرودة فتتجمد وتكبر حجماً قبل سقوطها.',
    typicalTemp: '2°م – 20°م',
    typicalWind: '35 – 70 كم/س',
    typicalVisibility: '1 – 4 كم',
    typicalPressure: '992 – 1005 هـ.ب',
    safetyTips: [
      'إيقاف السيارة تحت مظلة أو سقف متين فوراً والابتعاد عن النوافذ الزجاجية.',
      'الدخول إلى أقرب مبنى آمن لحماية الرأس من ضربات حبات البَرَد.',
      'الانتظار حتى هدوء العاصفة ثم الحذر من طبقة البَرَد الزلقة على الطرق.',
    ],
    sectorImpacts: {
      driving: 'انعدام مؤقت للرؤية وخطر تضرر الزجاج والانزلاق الشديد.',
      outdoor: 'خطر مباشر على السلامة الجسدية في الأماكن المكشوفة.',
      marine: 'ظروف عاصفة وقاسية للغاية.',
    },
  },
];
