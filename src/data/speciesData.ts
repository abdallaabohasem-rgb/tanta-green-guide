import { normalizeArabicText } from '@/lib/formatters';

export const localAlAndalusSource =
  'https://sci.tanta.edu.eg/files/53-التاريخ%20والتنوع%20النباتي%20بحديقة%20الأندلس%20العامة%20بطنطا.pdf';

export interface SpeciesSourceLink {
  label: string;
  url: string;
}

export interface Species {
  id: string;
  name: string;
  scientific: string;
  tier: 'audited' | 'candidate';
  tierLabel: string;
  photo: string | null;
  author: string;
  license: 'by' | 'by-sa';
  file: string;
  canopyShape: 'umbrella' | 'vase' | 'dense' | 'spreading';
  flowerColorLabel: string;
  flowerHex: string;
  quickTakeaway: string;
  bestForPlain: string;
  height: string;
  crown: string;
  sun: string;
  minSunHours: 3 | 6;
  minSidewalkClass: 'narrow' | 'medium' | 'wide';
  minSidewalkLabel: string;
  minStripMetersLabel: string;
  rootSafety: 'safe' | 'moderate' | 'caution';
  rootSafetyLabel: string;
  droughtLevel: 'high' | 'medium';
  droughtLabel: string;
  soil: string;
  water: string;
  benefit: string;
  risk: string;
  local: string;
  study: string;
  missing: string;
  evidence: string;
  sources: SpeciesSourceLink[];
}

export interface ExcludedSpeciesCategory {
  id: string;
  title: string;
  examples: string;
  scientificExamples: string;
  whyExcluded: string;
  plainImpact: string;
  safeAlternative: string;
  sourceLabel: string;
  sourceUrl: string;
}

export const species: readonly Species[] = [
  {
    id: 'delonix',
    name: 'البونسيانا الملكية',
    scientific: 'Delonix regia',
    tier: 'audited',
    tierLabel: 'بطاقة بحثية مدققة',
    photo: 'f/f5/Delonix_regia_tree_with_red_flowers.jpg',
    author: 'Raviteja29123',
    license: 'by-sa',
    file: 'Delonix_regia_tree_with_red_flowers.jpg',
    canopyShape: 'umbrella',
    flowerColorLabel: 'أحمر برتقالي صيفي',
    flowerHex: '#D94F26',
    quickTakeaway: 'مظلة واسعة وظل صيفي ممتاز للمحاور الواسعة، لكن جذورها السطحية ترفع البلاط لو اتزرعت قريب منه.',
    bestForPlain: 'الميادين والجزر الوسطى الواسعة فقط (بعيدة عن البلاط والمواسير).',
    height: '١٠٫٧–١٢٫٢ م',
    crown: '١٢٫٢–١٨٫٣ م',
    sun: 'شمس كاملة',
    minSunHours: 6,
    minSidewalkClass: 'wide',
    minSidewalkLabel: 'محاور وجزر وسطى واسعة',
    minStripMetersLabel: 'مسافة لا تقل عن ٣٫٠٥ م عن الرصف',
    rootSafety: 'caution',
    rootSafetyLabel: 'جذور سطحية قوية (تحتاج بُعدًا)',
    droughtLevel: 'high',
    droughtLabel: 'تحمّل عالٍ بعد التأسيس',
    soil: 'تربة جيدة الصرف، وتشمل الأنواع التي تتحملها الطينية والرملية والطميية.',
    water: 'ري جيد حتى الاستقرار، ثم خلال الجفاف الشديد وفق مرجع فلوريدا. تحمّل الجفاف عالٍ.',
    benefit: 'تاج خيمي واسع وظل مصفّى وإزهار أحمر برتقالي صيفي (مايو–يوليو).',
    risk: 'جذور سطحية كبيرة قد ترفع الرصف، وأفرع قابلة للكسر وقرون خشبية متساقطة (٣٠–٦٠ سم). توصي UF/IFAS بنحو ٣٫٠٥ م عن الرصف وتقليم هيكلي مبكر.',
    local: 'مسجلة في حديقة الأندلس بطنطا. اعتمادها للرصيف يحتاج فحص المساحة والمرافق.',
    study: 'تستحق الدراسة في مساحة مشمسة واسعة تسمح بامتداد التاج والجذور دون احتكاك بالمرافق.',
    missing: 'مساحة التربة الفعلية، والمسافة من الرصف والمرافق، وبرنامج الري المحلي.',
    evidence: 'وجود موثق بحديقة الأندلس',
    sources: [
      { label: 'مرجع UF/IFAS ST228، مراجعة ٢٠١٨، ص ١–٢', url: 'https://ask.ifas.ufl.edu/publication/ST228/pdf' },
      { label: 'ملحق حديقة الأندلس بجامعة طنطا (ص ٢)', url: localAlAndalusSource },
      { label: 'سجل Kew الموثق', url: 'https://powo.science.kew.org/taxon/491231-1' },
    ],
  },
  {
    id: 'jacaranda',
    name: 'الجاكرندا',
    scientific: 'Jacaranda mimosifolia',
    tier: 'audited',
    tierLabel: 'بطاقة بحثية مدققة',
    photo: '3/39/Jacaranda_mimosifolia_tree.jpg',
    author: 'Sandhiya Rangasami',
    license: 'by',
    file: 'Jacaranda_mimosifolia_tree.jpg',
    canopyShape: 'spreading',
    flowerColorLabel: 'بنفسجي ربيعي',
    flowerHex: '#7A5AF8',
    quickTakeaway: 'تفتح بأزهار بنفسجية مبهجة وتاج مفتوح يسمح بتهوية الشارع، لكنها لا تحب المياه الراكدة.',
    bestForPlain: 'الشوارع المتوسطة والواسعة جيدة الصرف بشريط زراعة عريض.',
    height: '٧٫٦–١٢٫٢ م',
    crown: '٦–١١ م بالشوارع (١٣٫٧–١٨٫٣ م بالمفتوح)',
    sun: 'شمس كاملة',
    minSunHours: 6,
    minSidewalkClass: 'medium',
    minSidewalkLabel: 'أرصفة متوسطة وواسعة',
    minStripMetersLabel: 'شريط زراعة > ١٫٨٣ م',
    rootSafety: 'moderate',
    rootSafetyLabel: 'متوسطة الحرص (تحتاج شريطًا أعرض)',
    droughtLevel: 'high',
    droughtLabel: 'تحمّل عالٍ للجفاف',
    soil: 'تربة جيدة الصرف. الصرف السيئ أو الغدق يسبّبان عفن الجذور الفطري.',
    water: 'تتحمل الجفاف بدرجة عالية، مع تقليل الري عند النضج في تربة طنطا الطينية لتفادي عفن الجذور.',
    benefit: 'ظل خفيف مصفّى لا يحبس الهواء ليلًا وإزهار بنفسجي في الربيع والصيف.',
    risk: 'قد تكوّن جذورًا سطحية كبيرة، وأزهارها المتساقطة تحتاج كنسًا على الأرصفة الرطبة. تحتاج تقليمًا هيكليًا مبكرًا.',
    local: 'يسجل ملحق طنطا Jacaranda acutifolia. يعامل Kew الاسمين كنوعين مستقلين، ويحتاج تطابق النوع المزروع تأكيدًا نباتيًا.',
    study: 'تستحق الدراسة بموقع مشمس جيد الصرف يتسع للتاج وشريط زراعة أعرض من ١٫٨ م.',
    missing: 'تأكيد الهوية النباتية، وقياس التاج محليًا والصرف ومساحة الجذور.',
    evidence: 'الهوية المحلية تحتاج تأكيدًا',
    sources: [
      { label: 'مرجع UF/IFAS ST317، مراجعة ٢٠١٨، ص ٢–٤', url: 'https://ask.ifas.ufl.edu/publication/ST317/pdf' },
      { label: 'ملحق حديقة الأندلس بجامعة طنطا (ص ٢)', url: localAlAndalusSource },
      { label: 'Kew لنوع mimosifolia', url: 'https://powo.science.kew.org/taxon/130936-2' },
      { label: 'Kew لنوع acutifolia', url: 'https://powo.science.kew.org/taxon/109767-1' },
    ],
  },
  {
    id: 'bauhinia',
    name: 'خف الجمل',
    scientific: 'Bauhinia variegata',
    tier: 'audited',
    tierLabel: 'بطاقة بحثية مدققة',
    photo: '7/77/Bauhinia_variegata_var._variegata_50D_7059.jpg',
    author: 'SAplants',
    license: 'by-sa',
    file: 'Bauhinia_variegata_var._variegata_50D_7059.jpg',
    canopyShape: 'vase',
    flowerColorLabel: 'أبيض / وردي بنفسجي',
    flowerHex: '#E07AA8',
    quickTakeaway: 'نجمة الأرصفة الضيقة! جذورها هادئة لا تدمّر البلاط وتتحمّل الشمس أو الظل الجزئي.',
    bestForPlain: 'الأرصفة الضيقة والمتوسطة (بدءًا من شريط زراعة ٠٫٩–١٫٢ م) مع تقليم الأفرع المنخفضة.',
    height: '٦٫١–١٢٫٢ م',
    crown: '٧٫٦–١٠٫٧ م',
    sun: 'شمس كاملة إلى ظل جزئي',
    minSunHours: 3,
    minSidewalkClass: 'narrow',
    minSidewalkLabel: 'مناسبة للأرصفة الضيقة',
    minStripMetersLabel: 'شريط زراعة ٠٫٩١–١٫٢٢ م فأكثر',
    rootSafety: 'safe',
    rootSafetyLabel: 'آمنة على البلاط والرصيف',
    droughtLevel: 'high',
    droughtLabel: 'تحمّل عالٍ بعد التأسيس',
    soil: 'تحتاج تربة جيدة الصرف، وتتحمل قلوية طفيفة بحسب المرجع.',
    water: 'تحمّل الجفاف عالٍ. برنامج ري التأسيس والكميات المحلية يحتاجان مرجعًا إضافيًا.',
    benefit: 'تاج متوسط الكثافة وإزهار عطري مميز وملاءمة واضحة للأرصفة محدودة العرض.',
    risk: 'أفرع تميل للتدلي نحو المشاة إن لم تُربَّ على ساق واحدة، مع خشب قابل للكسر وتساقط قرون وبادرات كثيرة.',
    local: 'مسجلة بحديقة الأندلس بصيغة صنف أبيض (var. alba). يحتاج الصنف المزروع تثبيتًا تصنيفيًا.',
    study: 'تدخل المقارنة للمواقع محدودة شريط الزراعة بعد حساب التاج ومسار المشاة.',
    missing: 'تثبيت الصنف، وأداؤه على الرصيف، وبرنامج الصيانة والري.',
    evidence: 'سجل محلي لصنف أبيض',
    sources: [
      { label: 'مرجع UF/IFAS ST092، مراجعة ٢٠١٨، ص ١–٣', url: 'https://ask.ifas.ufl.edu/publication/ST092/pdf' },
      { label: 'ملحق حديقة الأندلس بجامعة طنطا (ص ١)', url: localAlAndalusSource },
      { label: 'سجل Kew الموثق', url: 'https://powo.science.kew.org/taxon/481756-1' },
    ],
  },
  {
    id: 'cassia',
    name: 'خيار شنبر',
    scientific: 'Cassia fistula',
    tier: 'audited',
    tierLabel: 'بطاقة بحثية مدققة',
    photo: 'f/f3/GOLDEN_SHOWER_TREE%28cassia_fistula%29.jpg',
    author: 'Gayathri8843',
    license: 'by-sa',
    file: 'GOLDEN_SHOWER_TREE(cassia_fistula).jpg',
    canopyShape: 'vase',
    flowerColorLabel: 'أصفر ذهبي متدلٍّ',
    flowerHex: '#E5A91A',
    quickTakeaway: 'عناقيد ذهبية رائعة، أفرعها قوية وجذورها آمنة على البلاط، لكن بذور قرونها سامة ولا توضع بملاعب الأطفال.',
    bestForPlain: 'الأرصفة المتوسطة (١٫٢–١٫٨ م+) بعيدًا عن أماكن لعب الأطفال غير المراقبة.',
    height: '٩٫١–١٢٫٢ م',
    crown: '٩٫١–١٢٫٢ م',
    sun: 'شمس كاملة',
    minSunHours: 6,
    minSidewalkClass: 'medium',
    minSidewalkLabel: 'أرصفة متوسطة فأوسع',
    minStripMetersLabel: 'شريط زراعة ١٫٢٢–١٫٨٣ م',
    rootSafety: 'safe',
    rootSafetyLabel: 'آمنة على البلاط ومقاومة للكسر',
    droughtLevel: 'medium',
    droughtLabel: 'تحمّل متوسط للجفاف',
    soil: 'تربة جيدة الصرف؛ تتحمل القلوية بشرط تصريف المياه الزائدة.',
    water: 'تحمّل الجفاف متوسط. كمية الري عند التأسيس وبعد الاستقرار تحتاج بيانات محلية.',
    benefit: 'تاج متوسط الكثافة وأفرع مقاومة للكسر وإزهار أصفر ذهبي لافت.',
    risk: 'قرون أسطوانية متساقطة تحتوي على بذور سامة إذا ابتُلعت (يجب جمعها وعدم الغرس قرب ملاعب الأطفال)، وحساسة للبرودة تحت التجمد.',
    local: 'يسجله Kew مُدخلًا إلى مصر وتوصي به وزارة البيئة (٢٠٢٥). إثبات وجوده في طنطا يحتاج حصرًا محليًا إضافيًا.',
    study: 'يستحق الدراسة بموقع مشمس جيد الصرف يتسع لتاجه، مع تقييم وصول الأطفال للقرون.',
    missing: 'إثبات محلي في طنطا، وأداء الشتاء، وبرنامج الري والتنظيف.',
    evidence: 'وجود بمصر لدى Kew',
    sources: [
      { label: 'مرجع UF/IFAS ST127، مراجعة ٢٠١٨، ص ١–٣', url: 'https://ask.ifas.ufl.edu/publication/ST127/pdf' },
      { label: 'سجل Kew ودليل الوجود بمصر', url: 'https://powo.science.kew.org/taxon/484507-1' },
      { label: 'الدليل الاسترشادي لوزارة البيئة ٢٠٢٥', url: 'https://www.eeaa.gov.eg/News/22415/Details' },
    ],
  },
  {
    id: 'cassia-nodosa',
    name: 'الكاسيا نودوزا',
    scientific: 'Cassia nodosa',
    tier: 'candidate',
    tierLabel: 'مرشح إضافي قيد التدقيق',
    photo: null,
    author: 'توضيح نباتي تخطيطي',
    license: 'by-sa',
    file: '',
    canopyShape: 'umbrella',
    flowerColorLabel: 'وردي مزهِر',
    flowerHex: '#E8708C',
    quickTakeaway: 'شجرة خيمية متساقطة الأوراق: تظلّل الشارع في حر الصيف وتسمح بمرور شمس الشتاء الدافئة.',
    bestForPlain: 'مناطق الانتظار والأرصفة المتوسطة والواسعة بالتناوب مع البونسيانا.',
    height: '٣–٥ م في العينات الشابة (غير محدد رقميًا للنضج بالمصادر المتاحة)',
    crown: 'تاج خيمي عريض (يتطلب قياسًا محليًا للنضج)',
    sun: 'شمس كاملة',
    minSunHours: 6,
    minSidewalkClass: 'medium',
    minSidewalkLabel: 'أرصفة متوسطة وواسعة',
    minStripMetersLabel: 'مناطق انتظار وأرصفة متوسطة',
    rootSafety: 'moderate',
    rootSafetyLabel: 'منخفض إلى متوسط المخاطر',
    droughtLevel: 'medium',
    droughtLabel: 'متأقلمة مع مناخ الدلتا',
    soil: 'تنجح في التربة الطينية الرسوبية بالدلتا معتدلة الصرف.',
    water: 'ري منتظم خلال التأسيس ومعتدل عند النضج (بيان الأراضي الطينية باللتر قيد الاستكمال).',
    benefit: 'ظل صيفي مريح وتهوية وتدفئة شتوية لتساقط أوراقها شتاءً مع أزهار وردية.',
    risk: 'تحتاج تقليم تشكيل لرفع الفروع السفلية وجمع القرون والوريقات المتساقطة شتاءً، كما تحتاج تثبيتًا تصنيفيًا مع C. javanica.',
    local: 'معرّفة علميًا بأبحاث جامعة طنطا من عينات الدلتا وموصى بها بدليل وزارة البيئة ٢٠٢٥.',
    study: 'مناسبة لتظليل أماكن الانتظار أو التبادل في الشوارع الطويلة بشرط قياس التاج المحلي.',
    missing: 'قياس رقمي موثق لعرض التاج الناضج بظروف طنطا والتدقيق التصنيفي مع C. javanica.',
    evidence: 'دراسة جامعة طنطا ودليل البيئة ٢٠٢٥',
    sources: [
      { label: 'دراسة جامعة طنطا (El-Sherbeni et al., 2014)', url: 'https://scispace.com/pdf/anti-oxidant-and-cytotoxic-activity-of-cassia-nodosa-buch-3gsv4ld0sj.pdf' },
      { label: 'الدليل الاسترشادي لوزارة البيئة ٢٠٢٥', url: 'https://www.eeaa.gov.eg/News/22415/Details' },
    ],
  },
  {
    id: 'ficus',
    name: 'الفيكس نيتيدا',
    scientific: 'Ficus microcarpa',
    tier: 'candidate',
    tierLabel: 'مرشح إضافي قيد التدقيق',
    photo: null,
    author: 'توضيح نباتي تخطيطي',
    license: 'by-sa',
    file: '',
    canopyShape: 'dense',
    flowerColorLabel: 'دائمة الخضرة (ظل كثيف)',
    flowerHex: '#1F6B4E',
    quickTakeaway: 'أقوى تبريد نهاري وتحمّل لعوادم المرور، لكنه يحتاج تقليمًا دوريًا جادًا حتى لا يضغط جذره على البلاط أو يحجب الهواء ليلًا.',
    bestForPlain: 'الشوارع المشمسة التي تلتزم ببرنامج تقليم بلدي منتظم (وليس في الأخاديد الضيقة بلا تهوية).',
    height: '≥ ١٥٫٢ م حرًا (قابل للقص الهندسي)',
    crown: '≥ ١٥٫٢ م عند النمو الحر',
    sun: 'شمس كاملة إلى نصف ظل',
    minSunHours: 3,
    minSidewalkClass: 'narrow',
    minSidewalkLabel: 'قابل للتشكيل في الشوارع الضيقة عند القص',
    minStripMetersLabel: 'شريط يتناسب مع التزام القص الدوري',
    rootSafety: 'caution',
    rootSafetyLabel: 'جذور قوية عند النمو الحر (خطر مرافق)',
    droughtLevel: 'high',
    droughtLabel: 'متحمل لظروف تربة الدلتا',
    soil: 'يتحمل تربة الدلتا الطينية والقلوية والتلوث المروري العالي.',
    water: 'ري منتظم عند التأسيس ومتوسط عند النضج دون إفراط.',
    benefit: 'مستديم الخضرة ويحقق أعلى حجب للإشعاع الشمسي نهارًا، ويتحمل القص تحت الأسلاك الهوائية.',
    risk: 'جذور قوية قد تضر المرافق والرصيف عند تركه دون قص، وكثافته المستمرة قد تحبس الحرارة ليلًا في الشوارع الضيقة؛ مع متابعة آفة التربس.',
    local: 'مسجل بحديقة الأندلس بطنطا (كـ F. retusa / F. microcarpa) وأبحاث جامعتي طنطا وكفر الشيخ ودليل البيئة ٢٠٢٥.',
    study: 'يتطلب تقييمًا مستقلًا لخطر الجذور على المواسير القريبة وخطة تقليم بلدي مضمونة.',
    missing: 'حسم التسمية التصنيفية في الميدان وخطة صيانة وتقليم معتمدة من الحي.',
    evidence: 'مسجل بطنطا ودليل البيئة ٢٠٢٥',
    sources: [
      { label: 'ملحق حديقة الأندلس بجامعة طنطا', url: localAlAndalusSource },
      { label: 'موضوع UF/IFAS Cuban Laurel', url: 'https://ask.ifas.ufl.edu/topics/cuban_laurel' },
      { label: 'دليل وزارة البيئة ٢٠٢٥', url: 'https://www.eeaa.gov.eg/News/22415/Details' },
    ],
  },
  {
    id: 'tipuana',
    name: 'أبو المكارم',
    scientific: 'Tipuana tipu',
    tier: 'candidate',
    tierLabel: 'مرشح إضافي قيد التدقيق',
    photo: null,
    author: 'توضيح نباتي تخطيطي',
    license: 'by-sa',
    file: '',
    canopyShape: 'spreading',
    flowerColorLabel: 'أصفر صيفي',
    flowerHex: '#D99B26',
    quickTakeaway: 'شجرة ظل بقولية ضخمة ومثبتة بحديقة الأندلس بطنطا، تناسب المحاور الواسعة والجزر الوسطى الكبيرة.',
    bestForPlain: 'المداخل الرئيسية والجزر الوسطى الواسعة فقط (غير مناسب للأرصفة السكنية الضيقة).',
    height: 'شجرة ظل عالية (يتطلب قياسًا محليًا)',
    crown: 'تاج خيمي واسع (غير محدد رقميًا بالمصادر المتاحة)',
    sun: 'شمس كاملة',
    minSunHours: 6,
    minSidewalkClass: 'wide',
    minSidewalkLabel: 'محاور رئيسية وجزر وسطى عريضة',
    minStripMetersLabel: 'جزر وسطى ومساحات تربة واسعة',
    rootSafety: 'moderate',
    rootSafetyLabel: 'متوسطة (تتطلب مساحة جذور واسعة)',
    droughtLevel: 'high',
    droughtLabel: 'متحملة لظروف الدلتا',
    soil: 'تتحمل الظروف الحضرية في الدلتا مع تجنب الغدق الدائم.',
    water: 'ري منتظم عند التأسيس، ثم تعتمد على رطوبة التربة العميقة عند النضج.',
    benefit: 'ظل واسع وارتفاع يسمح بمرور الحركة تحت التاج في المحاور الشريانية.',
    risk: 'يحتاج مساحة تربة واسعة ولا يصلح للأرصفة الضيقة؛ تنقصه بطاقة قياسات رقمية مفصلة في المراجع المتاحة حاليًا.',
    local: 'مسجلة في حديقة الأندلس بطنطا كشجرة ظل وزينة من الفصيلة البقولية.',
    study: 'بطاقة مستقلة عن Peltophorum؛ تحتاج رفع أبعاد أشجارها الناضجة في طنطا قبل التوسع.',
    missing: 'نطاق عرض التاج والارتفاع بالأمتار ومواصفات مسافة الجذور عن الرصف.',
    evidence: 'وجود موثق بحديقة الأندلس',
    sources: [
      { label: 'ملحق حديقة الأندلس بجامعة طنطا', url: localAlAndalusSource },
    ],
  },
  {
    id: 'peltophorum',
    name: 'البونسيانا الصفراء',
    scientific: 'Peltophorum pterocarpum',
    tier: 'candidate',
    tierLabel: 'مرشح إضافي قيد التدقيق',
    photo: null,
    author: 'توضيح نباتي تخطيطي',
    license: 'by-sa',
    file: '',
    canopyShape: 'umbrella',
    flowerColorLabel: 'أصفر ذهبي',
    flowerHex: '#C98A12',
    quickTakeaway: 'شجرة ظل عالية جدًا بجذع نظيف يسمح برؤية السيارات واللافتات، تناسب الشوارع الرئيسية الواسعة.',
    bestForPlain: 'المحاور الشريانية الواسعة والجزر الوسطى العريضة مع تربية مبكرة لتوحيد شكل التاج.',
    height: '١٥–٢٠ م (جذع صافٍ حتى ٦ م)',
    crown: '٩٫١–١٦ م (١٢–١٦ م بـ ENVI-met مصر)',
    sun: 'شمس كاملة',
    minSunHours: 6,
    minSidewalkClass: 'wide',
    minSidewalkLabel: 'محاور شريانية وجزر وسطى',
    minStripMetersLabel: 'مساحات واسعة وجزر وسطى',
    rootSafety: 'moderate',
    rootSafetyLabel: 'متوسطة (تحتاج جزيرة وسطى أو ارتدادًا واسعًا)',
    droughtLevel: 'high',
    droughtLabel: 'تتحمل انخفاض الرطوبة السطحية',
    soil: 'تنجح في التربة الحضرية المصرية مع صرف معتدل.',
    water: 'ري منتظم عند التأسيس وتقليل الري عند النضج.',
    benefit: 'ارتفاع الجذع الصافي يترك مجال رؤية واضحًا للسيارات والمشاة مع ظل تاجي واسع.',
    risk: 'تاجها متباين الشكل طبيعيًا ويحتاج تقليمًا وتربية في المشتل والشارع لتوحيده.',
    local: 'موثقة في دراسات المحاكاة الحرارية للشوارع المصرية (القاهرة وأسوان) وتحتاج توثيقًا ميدانيًا بطنطا.',
    study: 'مقترحة للمحاور الواسعة كبديل متنوّع مع البونسيانا الحمراء.',
    missing: 'رصد عينات ناضجة محليًا في طنطا ومقارنة أدائها مع طين الدلتا.',
    evidence: 'موثقة بدراسات شوارع مصر',
    sources: [
      { label: 'دراسة المحاكاة الحرارية بمصر (Fahmy & Sharples)', url: 'https://eprints.whiterose.ac.uk/id/eprint/10253/1/Sharples_10253.pdf' },
      { label: 'ملف UF/IFAS Poinciana', url: 'https://ask.ifas.ufl.edu/topics/poinciana' },
    ],
  },
];

export const excludedStreetSpecies: readonly ExcludedSpeciesCategory[] = [
  {
    id: 'roots-infrastructure',
    title: 'أشجار ذات جذور مدمّرة للمرافق والأرصفة',
    examples: 'الكونوكاربس والكافور',
    scientificExamples: 'Conocarpus spp. · Eucalyptus spp.',
    whyExcluded:
      'جذورها شديدة القوة والانتشار وتخترق مواسير مياه الشرب والصرف الصحي وترفع بلاط الأرصفة، ويتضاعف الضرر في تربة طنطا الطينية ذات المنسوب الأرضي الضحل.',
    plainImpact: 'تكسير البلاط بعد سنوات قليلة وانسداد أو تلف مواسير الصرف في الشارع.',
    safeAlternative: 'يُقصر استخدامها على الغابات الشجرية المعالجة ومصدات الرياح خارج العمران.',
    sourceLabel: 'الدليل الاسترشادي لوزارة البيئة ٢٠٢٥',
    sourceUrl: 'https://www.eeaa.gov.eg/News/22415/Details',
  },
  {
    id: 'toxic-thorny',
    title: 'نباتات وشجيرات سامة أو شوكية',
    examples: 'الدفلة والإيفوربيا والأنواع الشوكية',
    scientificExamples: 'Nerium oleander · Euphorbia spp.',
    whyExcluded:
      'تحتوي على عصارة لبنية سامة أو أشواك حادة تشكل خطرًا مباشرًا على الأطفال والمارة عند ملامسة الأوراق أو الأفرع المكسورة.',
    plainImpact: 'خطر التسمم أو جروح العين والجلد خصوصًا قرب المدارس وممرات المشي.',
    safeAlternative: 'تقتصر على الجزر المعزولة بالطرق السريعة بعيدًا عن المشاة والأطفال.',
    sourceLabel: 'الدليل الاسترشادي لوزارة البيئة ٢٠٢٥',
    sourceUrl: 'https://www.eeaa.gov.eg/News/22415/Details',
  },
  {
    id: 'urban-fruit-pollution',
    title: 'الأشجار المثمرة التي تؤكل ثمارها مباشرة بالشوارع المزدحمة',
    examples: 'التوت والجوافة والزيتون على حافة الأسفلت',
    scientificExamples: 'Morus alba · Psidium guajava · Olea europaea',
    whyExcluded:
      'ثمارها المكشوفة تمتص ملوثات عوادم السيارات والعناصر الثقيلة في الشوارع المرورية، كما توثق أبحاث مجلة البحوث الزراعية بجامعة طنطا تراكم المعادن بأشجار الشوارع.',
    plainImpact: 'الثمار قد تكون ملوثة بعوادم السيارات، وتساقطها يلوّث الرصيف ويزلّق المارة.',
    safeAlternative: 'تُزرع داخل الحدائق المغلقة والمناطق الريفية والمدن الجديدة بعيدًا عن العوادم.',
    sourceLabel: 'تقرير الفاو / جامعة طنطا ووزارة البيئة ٢٠٢٥',
    sourceUrl: 'https://www.fao.org/4/x3994f/X3994F07.htm',
  },
];

export const sunOptions = ['الكل', ...Array.from(new Set(species.map(tree => tree.sun)))];

export function matchesSpeciesSearch(tree: Species, query: string): boolean {
  const normQuery = normalizeArabicText(query);
  if (!normQuery) return true;

  const normName = normalizeArabicText(tree.name);
  const normSci = normalizeArabicText(tree.scientific);
  const normPlain = normalizeArabicText(tree.quickTakeaway);

  if (normName.includes(normQuery) || normSci.includes(normQuery) || normPlain.includes(normQuery)) {
    return true;
  }

  const tokens = normQuery.split(/\s+/).filter(Boolean);
  return tokens.every(token => {
    if (normName.includes(token) || normSci.includes(token) || normPlain.includes(token)) {
      return true;
    }

    if (token.startsWith('ال') && token.length > 3) {
      const stripped = token.slice(2);
      if (normName.includes(stripped) || normSci.includes(stripped)) return true;
    }

    if (token.length > 3) {
      const stem = token.replace(/[اه]$/, '');
      if (normName.includes(stem)) return true;
    }

    return false;
  });
}
