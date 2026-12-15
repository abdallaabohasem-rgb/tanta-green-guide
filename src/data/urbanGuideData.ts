export interface GeotechnicalFact {
  id: string;
  metric: string;
  title: string;
  plainMeaning: string;
  scientificBasis: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface StreetTypology {
  id: string;
  title: string;
  subtitle: string;
  streetWidthRange: string;
  stripWidthRange: string;
  clearWalkwayNote: string;
  recommendedSpeciesIds: string[];
  patternRule: string;
  visualSpecs: {
    streetMeters: number;
    sidewalkMeters: number;
    buildingFloors: number;
    canopySpreadFactor: number;
  };
  fieldWarnings: string[];
}

export interface PlantingPitStep {
  step: number;
  title: string;
  plainDetail: string;
  technicalNote: string;
}

export const tantaGeotechnicalFacts: readonly GeotechnicalFact[] = [
  {
    id: 'clay-cap',
    metric: '٥ – ٢٠ م',
    title: 'غطاء طيني رسوبي ثقيل',
    plainMeaning: 'أرض طنطا مش رملية؛ التربة الطينية بتحتفظ بالمياه فترة أطول وبتضغط على الجذور لو مفيش حوض متهوي.',
    scientificBasis: 'غطاء طيني رسوبي في وسط وجنوب الدلتا مع نطاقات تربة طينية منتفخة (Masoud, 2015).',
    sourceLabel: 'Masoud (2015) — الغربية',
    sourceUrl: 'https://www.researchgate.net/publication/267929166_Geotechnical_evaluation_of_the_alluvial_soils_for_urban_land_management_zonation_in_Gharbiya_governorate_Egypt',
  },
  {
    id: 'water-table',
    metric: '٠٫١ – ٥٫٠٢ م',
    title: 'منسوب ماء أرضي قريب نسبيًا',
    plainMeaning: 'المياه الجوفية أحيانًا قريبة من السطح؛ ده بيساعد الشجرة الكبيرة تعيش لكن الري الزيادة ممكن يخنق جذورها.',
    scientificBasis: 'رصد ٤٧٨ بئرًا بوسط الدلتا أوضح عمق ماء أرضي يتراوح بين ٠٫١ و٥٫٠٢ م.',
    sourceLabel: 'جامعة طنطا / وسط الدلتا',
    sourceUrl: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12255816/',
  },
  {
    id: 'alkaline-ph',
    metric: 'pH ٨٫٠ – ٨٫٦',
    title: 'تربة ومياه تميل للقلوية',
    plainMeaning: 'مش كل شجرة تنفع هنا؛ بنختار أنواعًا تتحمل القلوية وتعيش في طبيعة دلتا النيل.',
    scientificBasis: 'قياسات التربة والمياه بمحافظة الغربية تقع ضمن النطاق القلوي (٨٫٠–٨٫٦).',
    sourceLabel: 'Masoud (2015)',
    sourceUrl: 'https://www.researchgate.net/publication/267929166_Geotechnical_evaluation_of_the_alluvial_soils_for_urban_land_management_zonation_in_Gharbiya_governorate_Egypt',
  },
  {
    id: 'low-permeability',
    metric: 'K < 0.1',
    title: 'صرف بطيء في الطين الثقيل',
    plainMeaning: 'الماء بيتسرّب ببطء؛ لو حوض الشجرة واطي والمياه اتجمعت، الجذور بتتعفن — والحل هو تصريف الجورة أو رفع الحوض.',
    scientificBasis: 'انخفاض معامل التوصيل الهيدروليكي في الأراضي الطينية بوسط الدلتا (CGIAR, 2020).',
    sourceLabel: 'CGIAR (2020) — الدلتا',
    sourceUrl: 'https://mel.cgiar.org/reporting/download/hash/JuHpA4bq',
  },
];

export const streetTypologies: readonly StreetTypology[] = [
  {
    id: 'narrow-commercial',
    title: 'الشوارع الضيقة والتجارية',
    subtitle: 'شوارع سكنية أو تجارية مزدحمة بأسلاك ولافتات وأرصفة محدودة',
    streetWidthRange: '٦ – ١٠ م',
    stripWidthRange: '٠٫٩١ – ١٫٢٢ م',
    clearWalkwayNote: 'الأولوية لترك ممر مشاة صافي وآمن بدون أفرع منخفضة.',
    recommendedSpeciesIds: ['bauhinia', 'ficus'],
    patternRule: 'نوع واحد موحّد على طول الشارع القصير لتسهيل التقليم والنظافة وتفادي الفوضى البصرية.',
    visualSpecs: {
      streetMeters: 9,
      sidewalkMeters: 1.8,
      buildingFloors: 5,
      canopySpreadFactor: 0.75,
    },
    fieldWarnings: [
      'خف الجمل يحتاج تربية على ساق واحدة مبكرًا حتى لا تتدلى فروعها فوق المشاة.',
      'الفيكس هنا مشروط بالتزام الحي بالتقليم المنتظم وفحص قرب المواسير والأسلاك.',
      'في الشوارع بالغة الضيق (< ٠٫٩ م)، تجنّب الأشجار العريضة واكتفِ بمظلات أو نباتات قائمة عند المدخل.',
    ],
  },
  {
    id: 'medium-residential',
    title: 'الشوارع السكنية والجامعية المتوسطة',
    subtitle: 'شوارع ذات رصيف يسمح بشريط زراعة واضح وممر مشاة مريح',
    streetWidthRange: '١٢ – ١٨ م',
    stripWidthRange: '١٫٢٢ – ١٫٨٣ م فأكثر',
    clearWalkwayNote: 'الرصيف يتسع لحوض زراعة آمن مع بقاء مسار حركة مريح للمشاة وذوي الهمم.',
    recommendedSpeciesIds: ['cassia', 'jacaranda', 'cassia-nodosa'],
    patternRule: 'مسافات غرس ٥–١٠ م (وتصل إلى ١٠–١٢ م للأشجار الأوسع تاجًا) مع رفع التاج إلى ٢٫٤ م فوق الرصيف.',
    visualSpecs: {
      streetMeters: 14,
      sidewalkMeters: 2.6,
      buildingFloors: 5,
      canopySpreadFactor: 1,
    },
    fieldWarnings: [
      'الجاكرندا تُزرع فقط في النقاط جيدة الصرف وبشريط أعرض من ١٫٨٣ م لتجنب عفن الجذور.',
      'خيار شنبر آمن الجذور ومقاوم للكسر، لكن يُمنع قرب ملاعب الأطفال بسبب سميّة بذور القرون.',
      'رفع التاج ضروري لحجب الشمس مع إبقاء اللافتات وإشارات المرور مكشوفة.',
    ],
  },
  {
    id: 'wide-arterial',
    title: 'المحاور الشريانية والجزر الوسطى الواسعة',
    subtitle: 'محاور رئيسية (على غرار شارع الجيش والمداخل الكبرى) ذات جزر وسطى أو ارتدادات عريضة',
    streetWidthRange: '٢٠ – ٣٠+ م',
    stripWidthRange: '≥ ٣٫٠٥ م عن الرصف',
    clearWalkwayNote: 'فصل كامل عن حافة الأسفلت والمرور السريع حتى لا تصبح الشجرة عائقًا مروريًا ثابتًا.',
    recommendedSpeciesIds: ['delonix', 'peltophorum', 'tipuana', 'cassia-nodosa'],
    patternRule: 'في الشوارع الطويلة يُطبّق «نظام التبادل» بين نوعين متناسقين في الارتفاع واللون (مثل البونسيانا الحمراء مع الكاسيا الوردية أو الجاكرندا).',
    visualSpecs: {
      streetMeters: 24,
      sidewalkMeters: 4,
      buildingFloors: 6,
      canopySpreadFactor: 1.35,
    },
    fieldWarnings: [
      'البونسيانا الملكية يُحظر غرسها على مسافة تقل عن ٣٫٠٥ م من الرصف والمرافق لحماية البلاط.',
      'رفع الفروع السفلية لـ ٢٫٤٤–٣٫٦٦ م (وحتى ٦ م في البونسيانا الصفراء بالمحاور المرورية) يمنع احتكاك الحافلات.',
      'تشجير الطرق يطيل العمر الافتراضي للأسفلت ٣–٥ سنوات وفق دليل وزارة البيئة (٢٠٢٥).',
    ],
  },
];

export const plantingPitSteps: readonly PlantingPitStep[] = [
  {
    step: 1,
    title: 'اختيار الموضع وفحص المرافق قبل الحفر',
    plainDetail: 'تأكد من بُعد الحوض عن مواسير المياه والصرف وكابلات الكهرباء وأعمدة الإنارة وحافة الأسفلت.',
    technicalNote: 'مراجعة خرائط المرافق بالحي وتأمين مسافة ارتداد تمنع تحول الجذع لعائق مروري ثابت.',
  },
  {
    step: 2,
    title: 'تجهيز جورة جيدة الصرف (وحوض مرتفع عند اللزوم)',
    plainDetail: 'في طين طنطا الثقيل، ما تخليش الحوض منخفض فتتجمع فيه المياه؛ في الأماكن الرطبة ارفع تربة الحوض قليلًا.',
    technicalNote: 'أسوة بتوصيات جامعة المنصورة لزراعة الأشجار على متون/أحواض مرتفعة عند اقتران الطين بماء أرضي ضحل.',
  },
  {
    step: 3,
    title: 'تثبيت الشتلة بدعامة وري تأسيسي متوازن',
    plainDetail: 'أول سنة أو سنتين، الشتلة محتاجة ري منتظم بدون إغراق ودعامة خشبية تحميها من الهواء.',
    technicalNote: 'الانتقال بعد الاستقرار لري متباعد (أو عند الجفاف الشديد فقط) لتفادي عفن الجذور في التربة بطيئة الصرف.',
  },
  {
    step: 4,
    title: 'تقليم تأسيسي مبكر لرفع التاج',
    plainDetail: 'قص الفروع السفلية بدري عشان الشجرة تكبر بشكل مستقيم وتظلل من فوق المشاة مش في وشهم.',
    technicalNote: 'إبقاء قطر الفروع الجانبية أقل من نصف قطر الجذع وتأمين ارتفاع صافٍ ٢٫٤–٣٫٦ م فوق الرصيف.',
  },
];
