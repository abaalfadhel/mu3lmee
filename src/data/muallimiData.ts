const publicAsset = (path: string) =>
  `${import.meta.env.BASE_URL}${path.startsWith('/') ? path.slice(1) : path}`;

export type MuallimiScreenId =
  | 'welcome'
  | 'student-login'
  | 'parent-otp'
  | 'parent-dashboard'
  | 'child-request'
  | 'world-map'
  | 'qiraati-map'
  | 'syllable-train'
  | 'taa-marbuta'
  | 'tanween-rockets'
  | 'letter-baskets'
  | 'shadda-hammer'
  | 'sun-moon-gate'
  | 'unit1-balloons-colors'
  | 'level-path'
  | 'letter-balloons'
  | 'letter-fishing'
  | 'word-train'
  | 'number-factory'
  | 'volcano-lab'
  | 'mosque-garden'
  | 'ethics-village'
  | 'abc-balloon-pop'
  | 'english-flight'
  | 'annual-exam'
  | 'certificate';

export interface ScreenCatalogItem {
  id: MuallimiScreenId;
  titleAr: string;
  categoryAr: string;
  imagePath: string;
}

/**
 * Full-screen vertical sky-to-space archipelago backdrop & 8 transparent floating island sprites
 */
export const ARCHIPELAGO_BACKDROP =
  publicAsset('/assets/aistudio/1796778654344_cc1fc3e3.jpg');

export const ISLAND_SPRITES = {
  start: publicAsset('/assets/islands/start-island.png'),
  lettersTree: publicAsset('/assets/islands/letters-tree.png'),
  numbersObservatory: publicAsset('/assets/islands/numbers-observatory.png'),
  mosqueGarden: publicAsset('/assets/islands/mosque-garden.png'),
  discoveryForest: publicAsset('/assets/islands/discovery-forest.png'),
  roboticsPark: publicAsset('/assets/islands/robotics-park.png'),
  ethicsVillage: publicAsset('/assets/islands/ethics-village.png'),
  annualExam: publicAsset('/assets/islands/annual-exam.png'),
} as const;

/**
 * Exact 1-to-1 registry of all attached Mu'allimi artwork screens.
 */
export const MUALLIMI_ASSETS: Record<MuallimiScreenId, string> = {
  welcome: ARCHIPELAGO_BACKDROP,
  'parent-otp': publicAsset('/assets/aistudio/1796687501864_49ee4b6e.jpg'),
  'parent-dashboard': publicAsset('/assets/aistudio/1796687506925_e42ea016.jpg'),
  'child-request': publicAsset('/assets/aistudio/1796687512867_e99a92e5.jpg'),
  'student-login': publicAsset('/assets/aistudio/1796687518567_bfe6868d.jpg'),
  'world-map': ARCHIPELAGO_BACKDROP,
  'qiraati-map': publicAsset('/assets/aistudio/1796874778922_c2deb42f.jpg'),
  'syllable-train': publicAsset('/assets/aistudio/1796939467067_ce513c09.jpg'),
  'taa-marbuta': publicAsset('/assets/aistudio/1796939476066_d4a94604.jpg'),
  'tanween-rockets': publicAsset('/assets/aistudio/1796939481922_92e35259.jpg'),
  'letter-baskets': publicAsset('/assets/aistudio/1796939487578_450aace8.jpg'),
  'shadda-hammer': publicAsset('/assets/aistudio/1796939495144_bfc9761d.jpg'),
  'sun-moon-gate': publicAsset('/assets/aistudio/1796939501953_0c1c7da7.jpg'),
  'unit1-balloons-colors': publicAsset('/assets/aistudio/1796940235046_bec2d079.jpg'),
  'level-path': publicAsset('/assets/aistudio/1796687529393_547abf3c.jpg'),
  'letter-balloons': publicAsset('/assets/aistudio/1796687534573_a1e310d7.jpg'),
  'annual-exam': publicAsset('/assets/aistudio/1796687539081_b5fdf236.jpg'),
  certificate: publicAsset('/assets/aistudio/1796687550591_465359ae.jpg'),
  'letter-fishing': publicAsset('/assets/aistudio/1796687676309_68cfa439.jpg'),
  'word-train': publicAsset('/assets/aistudio/1796687680531_bf44edce.jpg'),
  'abc-balloon-pop': publicAsset('/assets/aistudio/1796687685828_62a32e4b.jpg'),
  'english-flight': publicAsset('/assets/aistudio/1796687689299_2a34e6c1.jpg'),
  'number-factory': publicAsset('/assets/aistudio/1796687857340_faa91d3b.jpg'),
  'mosque-garden': publicAsset('/assets/aistudio/1796687866226_e0c4b560.jpg'),
  'volcano-lab': publicAsset('/assets/aistudio/1796687870997_30c28b0a.jpg'),
  'ethics-village': publicAsset('/assets/aistudio/1796687879148_7cad623b.jpg'),
};

export const ALL_SCREENS_CATALOG: ScreenCatalogItem[] = [
  { id: 'welcome', titleAr: 'الواجهة الرئيسية — مُعلمي', categoryAr: 'البوابات والحسابات', imagePath: MUALLIMI_ASSETS.welcome },
  { id: 'world-map', titleAr: 'خريطة الأرخبيل التفاعلية الكاملة', categoryAr: 'العوالم والخرائط', imagePath: MUALLIMI_ASSETS['world-map'] },
  { id: 'qiraati-map', titleAr: 'عالم الحروف — قراءتي (6 مراحل)', categoryAr: 'العوالم والخرائط', imagePath: MUALLIMI_ASSETS['qiraati-map'] },
  { id: 'syllable-train', titleAr: '1. أسرتي — قطار المقاطع', categoryAr: 'مراحل قراءتي التفاعلية', imagePath: MUALLIMI_ASSETS['syllable-train'] },
  { id: 'taa-marbuta', titleAr: '2. مدرستي — التاء المربوطة', categoryAr: 'مراحل قراءتي التفاعلية', imagePath: MUALLIMI_ASSETS['taa-marbuta'] },
  { id: 'tanween-rockets', titleAr: '3. وطني — صواريخ التنوين', categoryAr: 'مراحل قراءتي التفاعلية', imagePath: MUALLIMI_ASSETS['tanween-rockets'] },
  { id: 'letter-baskets', titleAr: '4. صحتي وبيئتي — سلال الحروف وتقطيع الكلمات', categoryAr: 'مراحل قراءتي التفاعلية', imagePath: MUALLIMI_ASSETS['letter-baskets'] },
  { id: 'shadda-hammer', titleAr: '5. هواياتي وألعابي — مطرقة الشدة', categoryAr: 'مراحل قراءتي التفاعلية', imagePath: MUALLIMI_ASSETS['shadda-hammer'] },
  { id: 'sun-moon-gate', titleAr: '6. العالم من حولي — بوابة الشمس والقمر', categoryAr: 'مراحل قراءتي التفاعلية', imagePath: MUALLIMI_ASSETS['sun-moon-gate'] },
  { id: 'unit1-balloons-colors', titleAr: 'Unit 1: Hello! بالونات الحروف والألوان', categoryAr: 'اللغة الإنجليزية', imagePath: MUALLIMI_ASSETS['unit1-balloons-colors'] },
  { id: 'abc-balloon-pop', titleAr: 'ABC Balloon Pop', categoryAr: 'اللغة الإنجليزية', imagePath: MUALLIMI_ASSETS['abc-balloon-pop'] },
  { id: 'english-flight', titleAr: 'English Word Flight', categoryAr: 'اللغة الإنجليزية', imagePath: MUALLIMI_ASSETS['english-flight'] },
  { id: 'level-path', titleAr: 'مستوى 1 — شجرة الحروف (كلاسيكي)', categoryAr: 'العوالم والخرائط', imagePath: MUALLIMI_ASSETS['level-path'] },
  { id: 'letter-balloons', titleAr: 'بالونات الحروف', categoryAr: 'ألعاب اللغة العربية الإضافية', imagePath: MUALLIMI_ASSETS['letter-balloons'] },
  { id: 'letter-fishing', titleAr: 'صيد الحروف', categoryAr: 'ألعاب اللغة العربية الإضافية', imagePath: MUALLIMI_ASSETS['letter-fishing'] },
  { id: 'word-train', titleAr: 'قطار الكلمات', categoryAr: 'ألعاب اللغة العربية الإضافية', imagePath: MUALLIMI_ASSETS['word-train'] },
  { id: 'number-factory', titleAr: 'مرصد ومصنع الأرقام', categoryAr: 'الرياضيات والعلوم', imagePath: MUALLIMI_ASSETS['number-factory'] },
  { id: 'volcano-lab', titleAr: 'غابة الاستكشاف ومختبر البركان', categoryAr: 'الرياضيات والعلوم', imagePath: MUALLIMI_ASSETS['volcano-lab'] },
  { id: 'mosque-garden', titleAr: 'حديقة المسجد', categoryAr: 'الإسلامية والأخلاق', imagePath: MUALLIMI_ASSETS['mosque-garden'] },
  { id: 'ethics-village', titleAr: 'قرية الأخلاق', categoryAr: 'الإسلامية والأخلاق', imagePath: MUALLIMI_ASSETS['ethics-village'] },
  { id: 'annual-exam', titleAr: 'الامتحان السنوي — قلعة التتويج', categoryAr: 'الامتحان والشهادة', imagePath: MUALLIMI_ASSETS['annual-exam'] },
  { id: 'certificate', titleAr: 'شهادة تقدير مُعلمي', categoryAr: 'الامتحان والشهادة', imagePath: MUALLIMI_ASSETS.certificate },
  { id: 'student-login', titleAr: 'دخول الطالب', categoryAr: 'البوابات والحسابات', imagePath: MUALLIMI_ASSETS['student-login'] },
  { id: 'parent-otp', titleAr: 'تأكيد رقم الهاتف', categoryAr: 'ولي الأمر', imagePath: MUALLIMI_ASSETS['parent-otp'] },
  { id: 'parent-dashboard', titleAr: 'لوحة تحكم ولي الأمر', categoryAr: 'ولي الأمر', imagePath: MUALLIMI_ASSETS['parent-dashboard'] },
  { id: 'child-request', titleAr: 'حالة طلب إضافة ابن', categoryAr: 'ولي الأمر', imagePath: MUALLIMI_ASSETS['child-request'] },
];

export type SubjectKey =
  | 'arabic'
  | 'math'
  | 'islamic'
  | 'science'
  | 'english'
  | 'ethics';

export interface MuallimiStudent {
  id: string;
  name: string;
  grade: string;
  accountCode: string;
  avatarVariant: 'boy' | 'girl';
  progressPercent: number;
  level: number;
  stars: number;
  presentToday: boolean;
  subjectStars: Record<SubjectKey, number>; // 1..3 stars per subject
  completedGames: MuallimiScreenId[];
  examPassed: boolean;
}

export interface EnrollmentRequest {
  orderNumber: number;
  childName: string;
  grade: string;
  avatarVariant: 'boy' | 'girl';
  feeIqd: number;
  status: 'awaiting_payment' | 'under_review' | 'approved';
  generatedAccountCode?: string;
}

export interface IslandDefinition {
  key: SubjectKey;
  islandNameAr: string;
  subjectNameAr: string;
  bookSubjectId: string;
  targetScreen: MuallimiScreenId;
  secondaryScreen?: MuallimiScreenId;
  accentColor: string;
  mapPosition: { top: string; left: string };
  gamesSummary: string;
}

export interface ArchipelagoNode {
  id: string;
  subjectKey?: SubjectKey;
  titleAr: string;
  subtitleAr: string;
  spritePath: string;
  bookSubjectId?: string;
  targetScreen: MuallimiScreenId;
  secondaryActions?: Array<{ labelAr: string; screen: MuallimiScreenId }>;
  /** Coordinates in percentage on the vertical full-screen Archipelago canvas (top=0% space .. 100% coast) */
  xPct: number;
  yPct: number;
  zone: 'space' | 'sky' | 'coast';
  glowColor: string;
  descriptionAr: string;
  stepNumber: number;
}

/**
 * 8 Interactive Floating Islands rising from the Coastline up through the Sky into Deep Space
 */
export const ARCHIPELAGO_NODES: ArchipelagoNode[] = [
  {
    id: 'annual-exam',
    titleAr: 'الامتحان السنوي',
    subtitleAr: 'قلعة التتويج والشهادة الكبرى',
    spritePath: ISLAND_SPRITES.annualExam,
    targetScreen: 'annual-exam',
    secondaryActions: [{ labelAr: 'شهادة التقدير', screen: 'certificate' }],
    xPct: 50,
    yPct: 12,
    zone: 'space',
    glowColor: '#FACC15',
    descriptionAr: 'تحدَّ نفسك في أسئلة الجزر الست لتتوج بشهادة تقدير مُعلمي الذهبية!',
    stepNumber: 8,
  },
  {
    id: 'ethics-village',
    subjectKey: 'ethics',
    titleAr: 'قرية الأخلاق',
    subtitleAr: 'التربية الأخلاقية والقيم',
    spritePath: ISLAND_SPRITES.ethicsVillage,
    bookSubjectId: 'ethics',
    targetScreen: 'ethics-village',
    xPct: 26,
    yPct: 24,
    zone: 'space',
    glowColor: '#FB7185',
    descriptionAr: 'مواقف حياتية جميلة لتعلم الاحترام والتعاون والسلوك الطيب.',
    stepNumber: 7,
  },
  {
    id: 'robotics-park',
    subjectKey: 'english',
    titleAr: 'حديقة الروبوتات',
    subtitleAr: 'اللغة الإنجليزية والتقنية',
    spritePath: ISLAND_SPRITES.roboticsPark,
    bookSubjectId: 'english',
    targetScreen: 'unit1-balloons-colors',
    secondaryActions: [
      { labelAr: 'ABC Pop', screen: 'abc-balloon-pop' },
      { labelAr: 'Word Flight', screen: 'english-flight' },
    ],
    xPct: 74,
    yPct: 35,
    zone: 'sky',
    glowColor: '#38BDF8',
    descriptionAr: 'Unit 1: Hello! بالونات الحروف والألوان، وطيران الكلمات الإنجليزية.',
    stepNumber: 6,
  },
  {
    id: 'discovery-forest',
    subjectKey: 'science',
    titleAr: 'غابة الاستكشاف',
    subtitleAr: 'العلوم والطبيعة الحية',
    spritePath: ISLAND_SPRITES.discoveryForest,
    bookSubjectId: 'science',
    targetScreen: 'volcano-lab',
    xPct: 27,
    yPct: 47,
    zone: 'sky',
    glowColor: '#4ADE80',
    descriptionAr: 'استكشف الكائنات الحية والأشياء غير الحية في رحلة الطبيعة ومختبر البركان.',
    stepNumber: 5,
  },
  {
    id: 'mosque-garden',
    subjectKey: 'islamic',
    titleAr: 'حديقة المسجد',
    subtitleAr: 'القرآن الكريم والتربية الإسلامية',
    spritePath: ISLAND_SPRITES.mosqueGarden,
    bookSubjectId: 'islamic',
    targetScreen: 'mosque-garden',
    xPct: 73,
    yPct: 58,
    zone: 'sky',
    glowColor: '#2DD4BF',
    descriptionAr: 'بطاقات العقيدة والقبلة والصلاة والقرآن الكريم بأسلوب هادئ وممتع.',
    stepNumber: 4,
  },
  {
    id: 'numbers-observatory',
    subjectKey: 'math',
    titleAr: 'مرصد الأرقام',
    subtitleAr: 'الرياضيات والعدّ والجمع',
    spritePath: ISLAND_SPRITES.numbersObservatory,
    bookSubjectId: 'math',
    targetScreen: 'number-factory',
    xPct: 28,
    yPct: 69,
    zone: 'sky',
    glowColor: '#F59E0B',
    descriptionAr: 'تلسكوب الأرقام ومصنع الجمع السريع على خط الإنتاج التفاعلي.',
    stepNumber: 3,
  },
  {
    id: 'letters-tree',
    subjectKey: 'arabic',
    titleAr: 'شجرة الحروف',
    subtitleAr: 'عالم الحروف — قراءتي (6 مراحل)',
    spritePath: ISLAND_SPRITES.lettersTree,
    bookSubjectId: 'qiraati',
    targetScreen: 'qiraati-map',
    secondaryActions: [
      { labelAr: 'خريطة قراءتي (6 مراحل)', screen: 'qiraati-map' },
      { labelAr: 'شجرة الحروف الكلاسيكية', screen: 'level-path' },
    ],
    xPct: 71,
    yPct: 79,
    zone: 'coast',
    glowColor: '#22C55E',
    descriptionAr: 'قطار المقاطع، التاء المربوطة، صواريخ التنوين، سلال الحروف، مطرقة الشدة وبوابة الشمس والقمر!',
    stepNumber: 2,
  },
  {
    id: 'start-island',
    titleAr: 'جزيرة البداية',
    subtitleAr: 'ميناء الانطلاق مع الهدهد',
    spritePath: ISLAND_SPRITES.start,
    targetScreen: 'qiraati-map',
    secondaryActions: [
      { labelAr: 'ابدأ بعالم الحروف', screen: 'qiraati-map' },
      { labelAr: 'العودة للواجهة الرئيسية', screen: 'welcome' },
    ],
    xPct: 36,
    yPct: 90,
    zone: 'coast',
    glowColor: '#F97316',
    descriptionAr: 'نقطة انطلاق أبطال الصف الأول! افتح حقيبة الأبطال أو ابدأ رحلتك نحو النجوم.',
    stepNumber: 1,
  },
];

export const MUALLIMI_ISLANDS: IslandDefinition[] = [
  {
    key: 'arabic',
    islandNameAr: 'شجرة الحروف',
    subjectNameAr: 'اللغة العربية — قراءتي',
    bookSubjectId: 'qiraati',
    targetScreen: 'qiraati-map',
    secondaryScreen: 'level-path',
    accentColor: '#16A34A',
    mapPosition: { top: '24%', left: '31%' },
    gamesSummary: 'قطار المقاطع · التاء المربوطة · التنوين · الشدة · الشمسية والقمرية',
  },
  {
    key: 'math',
    islandNameAr: 'مرصد الأرقام',
    subjectNameAr: 'الرياضيات',
    bookSubjectId: 'math',
    targetScreen: 'number-factory',
    accentColor: '#F59E0B',
    mapPosition: { top: '36%', left: '72%' },
    gamesSummary: 'عدّ التفاحات والجمع على خط المصنع',
  },
  {
    key: 'islamic',
    islandNameAr: 'حديقة المسجد',
    subjectNameAr: 'التربية الإسلامية',
    bookSubjectId: 'islamic',
    targetScreen: 'mosque-garden',
    accentColor: '#0D9488',
    mapPosition: { top: '48%', left: '28%' },
    gamesSummary: 'بطاقات العقيدة والصلاة والقرآن الكريم',
  },
  {
    key: 'science',
    islandNameAr: 'غابة الاستكشاف',
    subjectNameAr: 'العلوم',
    bookSubjectId: 'science',
    targetScreen: 'volcano-lab',
    accentColor: '#EA580C',
    mapPosition: { top: '57%', left: '72%' },
    gamesSummary: 'تصنيف الكائنات الحية والأشياء غير الحية',
  },
  {
    key: 'english',
    islandNameAr: 'حديقة الروبوتات',
    subjectNameAr: 'اللغة الإنجليزية',
    bookSubjectId: 'english',
    targetScreen: 'unit1-balloons-colors',
    secondaryScreen: 'english-flight',
    accentColor: '#DC2626',
    mapPosition: { top: '70%', left: '27%' },
    gamesSummary: 'Unit 1: Hello! · ABC Balloon Pop · English Word Flight',
  },
  {
    key: 'ethics',
    islandNameAr: 'قرية الأخلاق',
    subjectNameAr: 'الأخلاق والقيم',
    bookSubjectId: 'ethics',
    targetScreen: 'ethics-village',
    accentColor: '#0284C7',
    mapPosition: { top: '76%', left: '74%' },
    gamesSummary: 'الاحترام والتعاون والسلوك الطيب',
  },
];

export const INITIAL_STUDENTS: MuallimiStudent[] = [
  {
    id: 'student-ahmed',
    name: 'أحمد',
    grade: 'الصف الأول',
    accountCode: '313-10482026',
    avatarVariant: 'boy',
    progressPercent: 78,
    level: 4,
    stars: 245,
    presentToday: true,
    subjectStars: {
      arabic: 3,
      math: 3,
      islamic: 3,
      science: 3,
      english: 3,
      ethics: 3,
    },
    completedGames: ['letter-balloons', 'number-factory'],
    examPassed: true,
  },
  {
    id: 'student-fatima',
    name: 'فاطمة',
    grade: 'الصف الأول',
    accountCode: '313-10482027',
    avatarVariant: 'girl',
    progressPercent: 62,
    level: 3,
    stars: 110,
    presentToday: true,
    subjectStars: {
      arabic: 3,
      math: 2,
      islamic: 3,
      science: 2,
      english: 2,
      ethics: 3,
    },
    completedGames: ['mosque-garden'],
    examPassed: false,
  },
];

export const INITIAL_ENROLLMENT_REQUEST: EnrollmentRequest = {
  orderNumber: 1048,
  childName: 'علي',
  grade: 'الصف الأول',
  avatarVariant: 'boy',
  feeIqd: 15000,
  status: 'awaiting_payment',
};

export const WEEKLY_PROGRESS_DATA = [
  { day: 'الأحد', minutes: 28, stars: 35, color: 'teal' as const },
  { day: 'الإثنين', minutes: 18, stars: 22, color: 'orange' as const },
  { day: 'الثلاثاء', minutes: 24, stars: 30, color: 'teal' as const },
  { day: 'الأربعاء', minutes: 42, stars: 54, color: 'orange' as const },
  { day: 'الخميس', minutes: 31, stars: 40, color: 'teal' as const },
];

export function toArabicDigits(num: number | string): string {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/\d/g, (d) => map[Number(d)]);
}

/* ============================================================================
 * PLAYABLE GAME ROUNDS (Faithful to the Iraqi 1st Grade Curriculum & Mockups)
 * ============================================================================ */

export interface LetterBalloonRound {
  targetLetter: string;
  targetName: string;
  options: Array<{ letter: string; color: string; creatureEmoji: string }>;
}

export const LETTER_BALLOON_ROUNDS: LetterBalloonRound[] = [
  {
    targetLetter: 'ب',
    targetName: 'حرف الباء',
    options: [
      { letter: 'أ', color: '#F59E0B', creatureEmoji: '🐣' },
      { letter: 'ج', color: '#8B5CF6', creatureEmoji: '🦋' },
      { letter: 'ب', color: '#EC4899', creatureEmoji: '🐰' },
      { letter: 'د', color: '#EA580C', creatureEmoji: '🐻' },
      { letter: 'ت', color: '#14B8A6', creatureEmoji: '🐨' },
    ],
  },
  {
    targetLetter: 'أ',
    targetName: 'حرف الألف',
    options: [
      { letter: 'م', color: '#0284C7', creatureEmoji: '🐳' },
      { letter: 'أ', color: '#F59E0B', creatureEmoji: '🦁' },
      { letter: 'ر', color: '#10B981', creatureEmoji: '🐸' },
      { letter: 'ب', color: '#EC4899', creatureEmoji: '🐰' },
      { letter: 'ن', color: '#8B5CF6', creatureEmoji: '🦉' },
    ],
  },
  {
    targetLetter: 'ت',
    targetName: 'حرف التاء',
    options: [
      { letter: 'د', color: '#EA580C', creatureEmoji: '🦊' },
      { letter: 'و', color: '#6366F1', creatureEmoji: '🐥' },
      { letter: 'ت', color: '#14B8A6', creatureEmoji: '🐢' },
      { letter: 'ب', color: '#F43F5E', creatureEmoji: '🐝' },
      { letter: 'ج', color: '#A855F7', creatureEmoji: '🦋' },
    ],
  },
  {
    targetLetter: 'ج',
    targetName: 'حرف الجيم',
    options: [
      { letter: 'ج', color: '#8B5CF6', creatureEmoji: '🐪' },
      { letter: 'م', color: '#F59E0B', creatureEmoji: '🐣' },
      { letter: 'د', color: '#10B981', creatureEmoji: '🐸' },
      { letter: 'ر', color: '#0EA5E9', creatureEmoji: '🐬' },
      { letter: 'ب', color: '#EC4899', creatureEmoji: '🐰' },
    ],
  },
];

export interface LetterFishingRound {
  targetLetter: string;
  targetTitle: string;
  baskets: string[];
  riverLetters: Array<{ id: string; letter: string; color: string; x: number; y: number }>;
}

export const LETTER_FISHING_ROUNDS: LetterFishingRound[] = [
  {
    targetLetter: 'ج',
    targetTitle: 'اصطد حرف الجيم! (ج)',
    baskets: ['ج', 'د', 'م'],
    riverLetters: [
      { id: 'r1', letter: 'ج', color: '#F59E0B', x: 24, y: 42 },
      { id: 'r2', letter: 'ب', color: '#EF4444', x: 46, y: 60 },
      { id: 'r3', letter: 'ج', color: '#0EA5E9', x: 64, y: 38 },
      { id: 'r4', letter: 'م', color: '#14B8A6', x: 78, y: 65 },
      { id: 'r5', letter: 'د', color: '#22C55E', x: 35, y: 74 },
      { id: 'r6', letter: 'ج', color: '#A855F7', x: 56, y: 72 },
    ],
  },
  {
    targetLetter: 'د',
    targetTitle: 'اصطد حرف الدال! (د)',
    baskets: ['د', 'ب', 'ر'],
    riverLetters: [
      { id: 'd1', letter: 'د', color: '#22C55E', x: 26, y: 50 },
      { id: 'd2', letter: 'ر', color: '#F97316', x: 45, y: 38 },
      { id: 'd3', letter: 'د', color: '#F59E0B', x: 62, y: 64 },
      { id: 'd4', letter: 'ب', color: '#EC4899', x: 76, y: 46 },
      { id: 'd5', letter: 'د', color: '#0284C7', x: 38, y: 74 },
    ],
  },
  {
    targetLetter: 'م',
    targetTitle: 'اصطد حرف الميم! (م)',
    baskets: ['م', 'ن', 'ب'],
    riverLetters: [
      { id: 'm1', letter: 'ن', color: '#8B5CF6', x: 25, y: 46 },
      { id: 'm2', letter: 'م', color: '#F59E0B', x: 48, y: 56 },
      { id: 'm3', letter: 'م', color: '#10B981', x: 68, y: 42 },
      { id: 'm4', letter: 'ب', color: '#EF4444', x: 34, y: 72 },
      { id: 'm5', letter: 'م', color: '#0EA5E9', x: 74, y: 70 },
    ],
  },
];

export interface WordTrainRound {
  word: string;
  displayWord: string;
  emoji: string;
  letters: string[];
  prefilledIndices: number[];
  trayLetters: string[];
}

export const WORD_TRAIN_ROUNDS: WordTrainRound[] = [
  {
    word: 'دار',
    displayWord: 'دَار',
    emoji: '🏠',
    letters: ['د', 'ا', 'ر'],
    prefilledIndices: [0, 2],
    trayLetters: ['ر', 'ا', 'ب', 'د', 'م'],
  },
  {
    word: 'باب',
    displayWord: 'بَاب',
    emoji: '🚪',
    letters: ['ب', 'ا', 'ب'],
    prefilledIndices: [0],
    trayLetters: ['م', 'ب', 'ا', 'د', 'ر'],
  },
  {
    word: 'دور',
    displayWord: 'دُور',
    emoji: '🏘️',
    letters: ['د', 'و', 'ر'],
    prefilledIndices: [0],
    trayLetters: ['و', 'د', 'ر', 'ب', 'ن'],
  },
  {
    word: 'ماما',
    displayWord: 'مَامَا',
    emoji: '👩‍👧',
    letters: ['م', 'ا', 'م', 'ا'],
    prefilledIndices: [0, 2],
    trayLetters: ['ا', 'م', 'د', 'ر', 'ب'],
  },
  {
    word: 'بان',
    displayWord: 'بَان',
    emoji: '👧',
    letters: ['ب', 'ا', 'ن'],
    prefilledIndices: [],
    trayLetters: ['ب', 'ن', 'ا', 'م', 'د'],
  },
];

export interface NumberFactoryRound {
  redApples: number;
  greenApples: number;
  answer: number;
  choices: number[];
  questionAr: string;
}

export const NUMBER_FACTORY_ROUNDS: NumberFactoryRound[] = [
  { redApples: 4, greenApples: 2, answer: 6, choices: [6, 5, 4], questionAr: 'كم عدد التفاحات؟' },
  { redApples: 3, greenApples: 2, answer: 5, choices: [4, 5, 7], questionAr: 'كم عدد التفاحات؟' },
  { redApples: 5, greenApples: 3, answer: 8, choices: [9, 8, 6], questionAr: 'اجمع التفاحات الحمراء والخضراء!' },
  { redApples: 2, greenApples: 2, answer: 4, choices: [3, 4, 5], questionAr: 'كم عدد كل التفاحات في القطار؟' },
  { redApples: 4, greenApples: 3, answer: 7, choices: [8, 7, 6], questionAr: 'أحسنت! كم مجموع التفاحات الآن؟' },
];

export interface VolcanoSpecimen {
  id: string;
  nameAr: string;
  emoji: string;
  category: 'living' | 'nonliving';
  explanationAr: string;
}

export const VOLCANO_SPECIMENS: VolcanoSpecimen[] = [
  { id: 'v1', nameAr: 'نخلة', emoji: '🌴', category: 'living', explanationAr: 'النخلة كائن حي لأنها تنمو وتشرب الماء وتثمر التمر!' },
  { id: 'v2', nameAr: 'سيارة', emoji: '🚗', category: 'nonliving', explanationAr: 'السيارة شيء غير حي لأنها لا تنمو ولا تتنفس.' },
  { id: 'v3', nameAr: 'قطة', emoji: '🐱', category: 'living', explanationAr: 'القطة كائن حي لأنها تأكل وتتنفس وتكبر!' },
  { id: 'v4', nameAr: 'حجر', emoji: '🪨', category: 'nonliving', explanationAr: 'الحجر شيء غير حي لأنه لا يحتاج إلى غذاء أو هواء.' },
  { id: 'v5', nameAr: 'زهرة عباد الشمس', emoji: '🌻', category: 'living', explanationAr: 'الزهرة كائن حي تنمو بأشعة الشمس والماء!' },
  { id: 'v6', nameAr: 'كرة قدم', emoji: '⚽', category: 'nonliving', explanationAr: 'الكرة شيء غير حي لا تتكاثر ولا تنمو.' },
];

export interface MosqueQuestion {
  promptAr: string;
  cards: Array<{ id: string; titleAr: string; emoji: string; isCorrect: boolean }>;
  praiseAr: string;
}

export const MOSQUE_QUESTIONS: MosqueQuestion[] = [
  {
    promptAr: 'ما هو الكتاب المقدس الذي أنزله الله علينا؟',
    cards: [
      { id: 'c1', titleAr: 'الكعبة قبلتنا', emoji: '🕋', isCorrect: false },
      { id: 'c2', titleAr: 'القرآن كتابنا', emoji: '📖', isCorrect: true },
      { id: 'c3', titleAr: 'الصلاة عمود الدين', emoji: '🌙', isCorrect: false },
    ],
    praiseAr: 'بارك الله فيك! القرآن الكريم هو كتابنا العظيم.',
  },
  {
    promptAr: 'إلى أين يتجه المسلمون في صلاتهم كل يوم؟',
    cards: [
      { id: 'c1', titleAr: 'الكعبة قبلتنا', emoji: '🕋', isCorrect: true },
      { id: 'c2', titleAr: 'القرآن كتابنا', emoji: '📖', isCorrect: false },
      { id: 'c3', titleAr: 'الصلاة عمود الدين', emoji: '🌙', isCorrect: false },
    ],
    praiseAr: 'أحسنت يا بطل! الكعبة المشرفة هي قبلتنا.',
  },
  {
    promptAr: 'ما هي العبادة التي نؤديها خمس مرات وهي عمود الدين؟',
    cards: [
      { id: 'c1', titleAr: 'الكعبة قبلتنا', emoji: '🕋', isCorrect: false },
      { id: 'c2', titleAr: 'القرآن كتابنا', emoji: '📖', isCorrect: false },
      { id: 'c3', titleAr: 'الصلاة عمود الدين', emoji: '🕌', isCorrect: true },
    ],
    praiseAr: 'ما شاء الله! الصلاة عمود الدين وهي نور للمسلم.',
  },
];

export interface EthicsScenario {
  questionAr: string;
  sceneTitleAr: string;
  sceneEmoji: string;
  sceneDescriptionAr: string;
  choices: Array<{ id: string; labelAr: string; emoji: string; isCorrect: boolean }>;
  praiseAr: string;
}

export const ETHICS_SCENARIOS: EthicsScenario[] = [
  {
    questionAr: 'ما هو السلوك الطيب هنا؟',
    sceneTitleAr: 'مساعدة الجد الكبير في المشي بالحديقة',
    sceneEmoji: '👦🤝👴',
    sceneDescriptionAr: 'يمسك الطفل بيد جده بلطف ليساعده على السير بأمان.',
    choices: [
      { id: 'respect', labelAr: 'الاحترام', emoji: '🫶', isCorrect: true },
      { id: 'coop', labelAr: 'التعاون', emoji: '🌱', isCorrect: false },
      { id: 'happy', labelAr: 'السعادة', emoji: '😊', isCorrect: false },
    ],
    praiseAr: 'رائع! احترام ومساعدة كبار السن من أجمل الأخلاق.',
  },
  {
    questionAr: 'ما هو السلوك الطيب هنا؟',
    sceneTitleAr: 'زراعة شجرة جميلة مع الأصدقاء',
    sceneEmoji: '👧🌱👦',
    sceneDescriptionAr: 'يعمل أحمد وفاطمة معاً ليزرعا شجرة جديدة في الحديقة.',
    choices: [
      { id: 'respect', labelAr: 'الاحترام', emoji: '🫶', isCorrect: false },
      { id: 'coop', labelAr: 'التعاون', emoji: '🤝', isCorrect: true },
      { id: 'happy', labelAr: 'السعادة', emoji: '☀️', isCorrect: false },
    ],
    praiseAr: 'أحسنت! بالتعاون ننجز الأعمال الجميلة بسرعة ومحبة.',
  },
  {
    questionAr: 'ما هو السلوك الطيب هنا؟',
    sceneTitleAr: 'الابتسامة الطيبة والترحيب بالزملاء',
    sceneEmoji: '😄🌈👋',
    sceneDescriptionAr: 'يبتسم الطفل بوجه صديقه الجديد في الصف ليشعر بالراحة.',
    choices: [
      { id: 'respect', labelAr: 'الاحترام', emoji: '❤️', isCorrect: false },
      { id: 'coop', labelAr: 'التعاون', emoji: '🌱', isCorrect: false },
      { id: 'happy', labelAr: 'السعادة', emoji: '😊', isCorrect: true },
    ],
    praiseAr: 'ممتاز! نشر البسمة والسعادة يجعل مدرستنا أجمل مكان.',
  },
];

export interface AbcBalloonRound {
  letter: string;
  word: string;
  emoji: string;
  balloons: Array<{ letter: string; color: string; emoji: string }>;
}

export const ABC_BALLOON_ROUNDS: AbcBalloonRound[] = [
  {
    letter: 'A',
    word: 'APPLE',
    emoji: '🍎',
    balloons: [
      { letter: 'E', color: '#F97316', emoji: '🥚' },
      { letter: 'B', color: '#3B82F6', emoji: '🐦' },
      { letter: 'A', color: '#EF4444', emoji: '🍎' },
      { letter: 'C', color: '#FACC15', emoji: '🐱' },
      { letter: 'D', color: '#FB923C', emoji: '🐶' },
      { letter: 'F', color: '#A855F7', emoji: '🐟' },
    ],
  },
  {
    letter: 'B',
    word: 'BIRD',
    emoji: '🐦',
    balloons: [
      { letter: 'A', color: '#EF4444', emoji: '🍎' },
      { letter: 'B', color: '#3B82F6', emoji: '🐦' },
      { letter: 'C', color: '#FACC15', emoji: '🐱' },
      { letter: 'D', color: '#FB923C', emoji: '🐶' },
      { letter: 'E', color: '#10B981', emoji: '🥚' },
    ],
  },
  {
    letter: 'C',
    word: 'CAT',
    emoji: '🐱',
    balloons: [
      { letter: 'F', color: '#A855F7', emoji: '🐟' },
      { letter: 'A', color: '#EF4444', emoji: '🍎' },
      { letter: 'C', color: '#FACC15', emoji: '🐱' },
      { letter: 'B', color: '#3B82F6', emoji: '🐦' },
      { letter: 'D', color: '#FB923C', emoji: '🐶' },
    ],
  },
  {
    letter: 'D',
    word: 'DOG',
    emoji: '🐶',
    balloons: [
      { letter: 'B', color: '#3B82F6', emoji: '🐦' },
      { letter: 'D', color: '#FB923C', emoji: '🐶' },
      { letter: 'E', color: '#10B981', emoji: '🥚' },
      { letter: 'A', color: '#EF4444', emoji: '🍎' },
      { letter: 'C', color: '#FACC15', emoji: '🐱' },
    ],
  },
];

export interface EnglishFlightRound {
  word: string;
  emoji: string;
  arabicHint: string;
  decoyLetters: string[];
}

export const ENGLISH_FLIGHT_ROUNDS: EnglishFlightRound[] = [
  { word: 'CAT', emoji: '🐱', arabicHint: 'قطة', decoyLetters: ['B', 'M'] },
  { word: 'DOG', emoji: '🐶', arabicHint: 'كلب', decoyLetters: ['P', 'S'] },
  { word: 'SUN', emoji: '☀️', arabicHint: 'شمس', decoyLetters: ['K', 'B'] },
  { word: 'BUS', emoji: '🚌', arabicHint: 'حافلة', decoyLetters: ['T', 'L'] },
];

export interface AnnualExamQuestion {
  subjectKey: SubjectKey;
  islandNameAr: string;
  questionAr: string;
  options: Array<{ label: string; emoji: string; isCorrect: boolean }>;
}

export const ANNUAL_EXAM_QUESTIONS: AnnualExamQuestion[] = [
  {
    subjectKey: 'arabic',
    islandNameAr: 'شجرة الحروف — اللغة العربية',
    questionAr: 'ما هي الكلمة التي تتكون من الحروف ( د + ا + ر )؟',
    options: [
      { label: 'دَار', emoji: '🏠', isCorrect: true },
      { label: 'بَاب', emoji: '🚪', isCorrect: false },
      { label: 'مَامَا', emoji: '👩', isCorrect: false },
    ],
  },
  {
    subjectKey: 'math',
    islandNameAr: 'مصنع الأرقام — الرياضيات',
    questionAr: 'لدينا ٤ تفاحات حمراء + ٢ تفاحة خضراء، كم المجموع؟',
    options: [
      { label: '٥', emoji: '🍎', isCorrect: false },
      { label: '٦', emoji: '✨', isCorrect: true },
      { label: '٤', emoji: '🍏', isCorrect: false },
    ],
  },
  {
    subjectKey: 'islamic',
    islandNameAr: 'حديقة المسجد — التربية الإسلامية',
    questionAr: 'إلى أين نتجه عندما نصلي لله تعالى؟',
    options: [
      { label: 'الكعبة قبلتنا', emoji: '🕋', isCorrect: true },
      { label: 'المدرسة', emoji: '🏫', isCorrect: false },
      { label: 'الحديقة', emoji: '🌳', isCorrect: false },
    ],
  },
  {
    subjectKey: 'science',
    islandNameAr: 'مختبر البركان — العلوم',
    questionAr: 'أي مما يلي يُعد «كائناً حياً» ينمو ويحتاج إلى ماء؟',
    options: [
      { label: 'حجر', emoji: '🪨', isCorrect: false },
      { label: 'سيارة', emoji: '🚗', isCorrect: false },
      { label: 'نخلة', emoji: '🌴', isCorrect: true },
    ],
  },
  {
    subjectKey: 'english',
    islandNameAr: 'منارة الميناء — اللغة الإنجليزية',
    questionAr: 'أي حرف يبدأ به اسم التفاحة (Apple)؟',
    options: [
      { label: 'A — Apple', emoji: '🍎', isCorrect: true },
      { label: 'C — Cat', emoji: '🐱', isCorrect: false },
      { label: 'B — Bird', emoji: '🐦', isCorrect: false },
    ],
  },
  {
    subjectKey: 'ethics',
    islandNameAr: 'قرية الأخلاق — الأخلاق والقيم',
    questionAr: 'مساعدة الجد الكبير في المشي تعبر عن خُلق:',
    options: [
      { label: 'الاحترام', emoji: '🫶', isCorrect: true },
      { label: 'الإهمال', emoji: '🌧️', isCorrect: false },
      { label: 'الغضب', emoji: '⚡', isCorrect: false },
    ],
  },
];

/* ============================================================================
 * NEW 6-STAGE QIRAATI WORLD MAP + 7 NEW INTERACTIVE GAMES DATASETS
 * ============================================================================ */

export interface QiraatiStageStation {
  number: number;
  titleAr: string;
  lettersHintAr: string;
  gameTitleAr: string;
  screen: MuallimiScreenId;
  /** Exact percentage hotspot on 1796874778922_c2deb42f.jpg */
  xPct: number;
  yPct: number;
  emoji: string;
}

export const QIRAATI_STAGES: QiraatiStageStation[] = [
  {
    number: 1,
    titleAr: '1. أسرتي',
    lettersHintAr: 'ب م د ف',
    gameTitleAr: 'قطار المقاطع',
    screen: 'syllable-train',
    xPct: 34,
    yPct: 85.5,
    emoji: '🚂',
  },
  {
    number: 2,
    titleAr: '2. مدرستي',
    lettersHintAr: 'ـة / ة',
    gameTitleAr: 'التاء المربوطة',
    screen: 'taa-marbuta',
    xPct: 44.5,
    yPct: 82.5,
    emoji: '🏫',
  },
  {
    number: 3,
    titleAr: '3. وطني',
    lettersHintAr: 'و ي ق ل',
    gameTitleAr: 'صواريخ التنوين',
    screen: 'tanween-rockets',
    xPct: 51,
    yPct: 74,
    emoji: '🚀',
  },
  {
    number: 4,
    titleAr: '4. صحتي وبيئتي',
    lettersHintAr: 'ج ش ز ح',
    gameTitleAr: 'سلال الحروف وتقطيع الكلمات',
    screen: 'letter-baskets',
    xPct: 42.5,
    yPct: 60.5,
    emoji: '🧺',
  },
  {
    number: 5,
    titleAr: '5. هواياتي وألعابي',
    lettersHintAr: 'أ ض خ ث',
    gameTitleAr: 'مطرقة الشدة',
    screen: 'shadda-hammer',
    xPct: 30.5,
    yPct: 53,
    emoji: '🔨',
  },
  {
    number: 6,
    titleAr: '6. العالم من حولي',
    lettersHintAr: 'غ هـ ذ ظ',
    gameTitleAr: 'بوابة الشمس والقمر',
    screen: 'sun-moon-gate',
    xPct: 35,
    yPct: 43,
    emoji: '☀️',
  },
];

/* Stage 1: قطار المقاطع */
export interface SyllableTrainRound {
  word: string;
  emoji: string;
  pictureLabel: string;
  syllables: string[];
  prefilledIndex?: number;
  tray: string[];
  referenceCards: Array<{ label: string; emoji: string }>;
}

export const SYLLABLE_TRAIN_ROUNDS: SyllableTrainRound[] = [
  {
    word: 'بَابَا',
    emoji: '👨‍👧',
    pictureLabel: 'بَابَا',
    syllables: ['بَا', 'بَا'],
    prefilledIndex: 0,
    tray: ['بَا', 'مَا', 'دَا', 'فَا', 'بِي'],
    referenceCards: [
      { label: 'بَقَرَة', emoji: '🐄' },
      { label: 'بَاب', emoji: '🚪' },
    ],
  },
  {
    word: 'مَامَا',
    emoji: '👩‍👧',
    pictureLabel: 'مَامَا',
    syllables: ['مَا', 'مَا'],
    prefilledIndex: 0,
    tray: ['مَا', 'بَا', 'دَا', 'فِي', 'بِي'],
    referenceCards: [
      { label: 'مَوز', emoji: '🍌' },
      { label: 'مَاء', emoji: '💧' },
    ],
  },
  {
    word: 'دَادَا',
    emoji: '👶',
    pictureLabel: 'دَادَا',
    syllables: ['دَا', 'دَا'],
    prefilledIndex: 0,
    tray: ['دَا', 'بَا', 'مَا', 'فَا', 'رَا'],
    referenceCards: [
      { label: 'دَار', emoji: '🏠' },
      { label: 'دُب', emoji: '🐻' },
    ],
  },
  {
    word: 'فَادِي',
    emoji: '👦',
    pictureLabel: 'فَادِي',
    syllables: ['فَا', 'دِي'],
    tray: ['فَا', 'دِي', 'مَا', 'بَا', 'بِي'],
    referenceCards: [
      { label: 'فَرَاشَة', emoji: '🦋' },
      { label: 'فِيل', emoji: '🐘' },
    ],
  },
];

/* Stage 2: التاء المربوطة */
export interface TaaMarbutaItem {
  id: string;
  stem: string;
  correctTile: 'ـة' | 'ة';
  fullWord: string;
  tanweenWord: string;
  emoji: string;
  hintAr: string;
}

export const TAA_MARBUTA_ROUNDS: TaaMarbutaItem[][] = [
  [
    {
      id: 't1',
      stem: 'سَفِينـ',
      correctTile: 'ـة',
      fullWord: 'سَفِينَة',
      tanweenWord: 'سَفِينَةٌ',
      emoji: '⛵',
      hintAr: 'حرف النون يتصل بما بعده فنختار (ـة)',
    },
    {
      id: 't2',
      stem: 'وَرْدَ',
      correctTile: 'ة',
      fullWord: 'وَرْدَة',
      tanweenWord: 'وَرْدَةٌ',
      emoji: '🌹',
      hintAr: 'حرف الدال لا يتصل بما بعده فنختار (ة) المنفصلة',
    },
    {
      id: 't3',
      stem: 'مَدْرَسَـ',
      correctTile: 'ـة',
      fullWord: 'مَدْرَسَة',
      tanweenWord: 'مَدْرَسَةٌ',
      emoji: '🏫',
      hintAr: 'حرف السين يتصل بما بعده فنختار (ـة)',
    },
  ],
  [
    {
      id: 't4',
      stem: 'كُرَ',
      correctTile: 'ة',
      fullWord: 'كُرَة',
      tanweenWord: 'كُرَةٌ',
      emoji: '⚽',
      hintAr: 'حرف الراء لا يتصل بما بعده فنختار (ة) المنفصلة',
    },
    {
      id: 't5',
      stem: 'حَقِيبَـ',
      correctTile: 'ـة',
      fullWord: 'حَقِيبَة',
      tanweenWord: 'حَقِيبَةٌ',
      emoji: '🎒',
      hintAr: 'حرف الباء يتصل بما بعده فنختار (ـة)',
    },
    {
      id: 't6',
      stem: 'شَجَرَ',
      correctTile: 'ة',
      fullWord: 'شَجَرَة',
      tanweenWord: 'شَجَرَةٌ',
      emoji: '🌳',
      hintAr: 'حرف الراء لا يتصل بما بعده فنختار (ة) المنفصلة',
    },
  ],
];

/* Stage 3: صواريخ التنوين */
export interface TanweenRocketRound {
  sentencePrefix: string;
  sceneCaptionAr: string;
  sceneEmoji: string;
  correctWord: string;
  rockets: Array<{ word: string; emoji: string; color: string }>;
}

export const TANWEEN_ROCKET_ROUNDS: TanweenRocketRound[] = [
  {
    sentencePrefix: 'رَفَعَ عَامِرٌ',
    sceneCaptionAr: 'عامر يرفع علم العراق في ساحة المدرسة',
    sceneEmoji: '🇮🇶👦',
    correctWord: 'عَلَمًا',
    rockets: [
      { word: 'عَلَمًا', emoji: '🇮🇶', color: '#E11D48' },
      { word: 'وَرْدَةً', emoji: '🌹', color: '#16A34A' },
      { word: 'بَيْتًا', emoji: '🏠', color: '#0284C7' },
      { word: 'قَلَمًا', emoji: '✏️', color: '#EA580C' },
    ],
  },
  {
    sentencePrefix: 'شَمَّتْ زَيْنَبُ',
    sceneCaptionAr: 'زينب تشم زهرة جميلة في حديقة الوطن',
    sceneEmoji: '👧🌹',
    correctWord: 'وَرْدَةً',
    rockets: [
      { word: 'عَلَمًا', emoji: '🇮🇶', color: '#E11D48' },
      { word: 'وَرْدَةً', emoji: '🌹', color: '#16A34A' },
      { word: 'بَيْتًا', emoji: '🏠', color: '#0284C7' },
      { word: 'قَلَمًا', emoji: '✏️', color: '#EA580C' },
    ],
  },
  {
    sentencePrefix: 'بَنَى الْعَامِلُ',
    sceneCaptionAr: 'العامل يبني بيتاً جميلاً في بغداد',
    sceneEmoji: '👷🏠',
    correctWord: 'بَيْتًا',
    rockets: [
      { word: 'عَلَمًا', emoji: '🇮🇶', color: '#E11D48' },
      { word: 'وَرْدَةً', emoji: '🌹', color: '#16A34A' },
      { word: 'بَيْتًا', emoji: '🏠', color: '#0284C7' },
      { word: 'قَلَمًا', emoji: '✏️', color: '#EA580C' },
    ],
  },
  {
    sentencePrefix: 'أَمْسَكَ التِّلْمِيذُ',
    sceneCaptionAr: 'التلميذ يكتب درسه بقلم جديد',
    sceneEmoji: '👦✏️',
    correctWord: 'قَلَمًا',
    rockets: [
      { word: 'عَلَمًا', emoji: '🇮🇶', color: '#E11D48' },
      { word: 'وَرْدَةً', emoji: '🌹', color: '#16A34A' },
      { word: 'بَيْتًا', emoji: '🏠', color: '#0284C7' },
      { word: 'قَلَمًا', emoji: '✏️', color: '#EA580C' },
    ],
  },
];

/* Stage 4: سلال الحروف + تقطيع الكلمات */
export interface LetterBasketCard {
  id: string;
  word: string;
  targetLetter: 'ح' | 'ش' | 'ز' | 'ج';
  emoji: string;
}

export const LETTER_BASKET_CARDS: LetterBasketCard[] = [
  { id: 'lb1', word: 'حَلِيبٌ', targetLetter: 'ح', emoji: '🥛' },
  { id: 'lb2', word: 'مِشْمِشٌ', targetLetter: 'ش', emoji: '🍑' },
  { id: 'lb3', word: 'زَيْتُونٌ', targetLetter: 'ز', emoji: '🫒' },
  { id: 'lb4', word: 'جَزَرٌ', targetLetter: 'ج', emoji: '🥕' },
];

export interface SliceableWord {
  word: string;
  emoji: string;
  parts: string[];
}

export const SLICEABLE_WORDS: SliceableWord[] = [
  { word: 'نَرْجِسُ', emoji: '🌼', parts: ['نَرْ', 'جِـ', 'سُ'] },
  { word: 'مِشْمِشُ', emoji: '🍑', parts: ['مِشْ', 'مِـ', 'شُ'] },
  { word: 'زَيْتُونُ', emoji: '🫒', parts: ['زَيْـ', 'تُو', 'نُ'] },
];

/* Stage 5: مطرقة الشدة */
export interface ShaddaForgeRound {
  word: string;
  emoji: string;
  firstBlock: string;
  secondBlock: string;
  forgedBlock: string;
  explanationAr: string;
}

export const SHADDA_FORGE_ROUNDS: ShaddaForgeRound[] = [
  {
    word: 'بِطِّيخُ',
    emoji: '🍉',
    firstBlock: 'طْ',
    secondBlock: 'طِ',
    forgedBlock: 'طّ',
    explanationAr: 'ندمج (طْ + طِ) بضربة المطرقة فتصبح طاءً مشددة (طّ)!',
  },
  {
    word: 'قِطَّةٌ',
    emoji: '🐱',
    firstBlock: 'طْ',
    secondBlock: 'طَ',
    forgedBlock: 'طّ',
    explanationAr: 'الطاء الساكنة مع الطاء المفتوحة تصبح (طّ) في كلمة قِطَّةٌ!',
  },
  {
    word: 'سَيَّارَةٌ',
    emoji: '🚗',
    firstBlock: 'يْ',
    secondBlock: 'يَ',
    forgedBlock: 'يّ',
    explanationAr: 'الياء الساكنة مع الياء المفتوحة تصبح (يّ) في سَيَّارَةٌ!',
  },
  {
    word: 'دَرَّاجَةٌ',
    emoji: '🚲',
    firstBlock: 'رْ',
    secondBlock: 'رَ',
    forgedBlock: 'رّ',
    explanationAr: 'الراء الساكنة مع الراء المفتوحة تصبح (رّ) في دَرَّاجَةٌ!',
  },
];

/* Stage 6: بوابة الشمس والقمر */
export interface SunMoonWordItem {
  id: string;
  word: string;
  emoji: string;
  portal: 'sun' | 'moon';
  hintAr: string;
}

export const SUN_MOON_WORDS: SunMoonWordItem[] = [
  { id: 'sm1', word: 'الشَّمْسُ', emoji: '☀️', portal: 'sun', hintAr: 'اللام الشمسية تُكتب ولا تُنطق والحرف بعدها مشدد!' },
  { id: 'sm2', word: 'الْقَمَرُ', emoji: '🌙', portal: 'moon', hintAr: 'اللام القمرية تُكتب وتُنطق وعليها سكون!' },
  { id: 'sm3', word: 'السَّمَاءُ', emoji: '☁️', portal: 'sun', hintAr: 'السين حرف شمسي مشدد في السَّمَاءُ!' },
  { id: 'sm4', word: 'الْأَرْضُ', emoji: '🌍', portal: 'moon', hintAr: 'الألف حرف قمري نُنطق فيه اللام بوضوح!' },
  { id: 'sm5', word: 'النَّجْمُ', emoji: '⭐', portal: 'sun', hintAr: 'النون حرف شمسي مشدد في النَّجْمُ!' },
  { id: 'sm6', word: 'الْكِتَابُ', emoji: '📖', portal: 'moon', hintAr: 'الكاف حرف قمري في الْكِتَابُ!' },
];

/* English Unit 1: Hello! Balloons & Colors */
export interface Unit1BalloonPair {
  letter: string;
  word: string;
  arabicMeaning: string;
  emoji: string;
  colorName: string;
  colorHex: string;
  gradient: string;
}

export const UNIT1_BALLOON_PAIRS: Unit1BalloonPair[] = [
  { letter: 'a', word: 'apple', arabicMeaning: 'تفاحة', emoji: '🍎', colorName: 'Red', colorHex: '#EF4444', gradient: 'from-[#F87171] to-[#DC2626]' },
  { letter: 'b', word: 'ball', arabicMeaning: 'كرة', emoji: '⚽', colorName: 'Blue', colorHex: '#3B82F6', gradient: 'from-[#60A5FA] to-[#2563EB]' },
  { letter: 'c', word: 'car', arabicMeaning: 'سيارة', emoji: '🚗', colorName: 'Yellow', colorHex: '#FACC15', gradient: 'from-[#FDE047] to-[#EAB308]' },
  { letter: 'd', word: 'duck', arabicMeaning: 'بطة', emoji: '🦆', colorName: 'Green', colorHex: '#22C55E', gradient: 'from-[#4ADE80] to-[#16A34A]' },
  { letter: 'e', word: 'egg', arabicMeaning: 'بيضة', emoji: '🥚', colorName: 'Purple', colorHex: '#A855F7', gradient: 'from-[#C084FC] to-[#9333EA]' },
  { letter: 'f', word: 'flower', arabicMeaning: 'زهرة', emoji: '🌸', colorName: 'Orange', colorHex: '#F97316', gradient: 'from-[#FB923C] to-[#EA580C]' },
];

