import type {
  BadgeDefinition,
  DailyChallenge,
  Lesson,
  SubjectWorld,
} from '../../types/curriculum';
import { QIRAATI_WORLD } from './qiraati';
import { SCIENCE_WORLD } from './science';
import { MATH_WORLD } from './math';
import { ETHICS_WORLD } from './ethics';
import { ISLAMIC_WORLD } from './islamic';
import { ENGLISH_WORLD } from './english';

export const OFFICIAL_SUBJECT_WORLDS: SubjectWorld[] = [
  QIRAATI_WORLD,
  SCIENCE_WORLD,
  MATH_WORLD,
  ETHICS_WORLD,
  ISLAMIC_WORLD,
  ENGLISH_WORLD,
];

export const BADGES_CATALOG: BadgeDefinition[] = [
  {
    id: 'welcome_explorer',
    title: 'مستكشف مدرستي الأول',
    description: 'انطلق في مغامرة الصف الأول الابتدائي بشجاعة وحماس!',
    category: 'بداية المغامرة',
    xpBonus: 20,
  },
  {
    id: 'qiraati_ready',
    title: 'مستكشف التهيئة',
    description: 'أتقن أنشطة التهيئة والاتجاهات المكانية في قراءتي.',
    category: 'قراءتي',
    xpBonus: 30,
  },
  {
    id: 'madd_master',
    title: 'بطل حروف المد',
    description: 'ميز أصوات المد الطويلة الثلاثة (ا، و، ي) ببراعة.',
    category: 'قراءتي',
    xpBonus: 40,
  },
  {
    id: 'letter_ba_star',
    title: 'نجم حرف الباء',
    description: 'قرأ وكتب حرف الباء وركب كلمتي بابا وباب.',
    category: 'قراءتي',
    xpBonus: 40,
  },
  {
    id: 'qiraati_unit1_champion',
    title: 'بطل الوحدة الأولى في قراءتي',
    description: 'أكمل جميع حروف وأناشيد وحدة أسرتي بنجاح باهر.',
    category: 'قراءتي',
    xpBonus: 60,
  },
  {
    id: 'science_botanist',
    title: 'عالم النبات الصغير',
    description: 'اكتشف أسرار البذور والفسائل ونمو النباتات.',
    category: 'العلوم',
    xpBonus: 50,
  },
  {
    id: 'five_senses_hero',
    title: 'بطل الحواس الخمس',
    description: 'تعرف أعضاء جسم الإنسان وحواسه الخمس وطرق حمايتها.',
    category: 'العلوم',
    xpBonus: 50,
  },
  {
    id: 'science_champion',
    title: 'وسام عالم العلوم المبدع',
    description: 'أتم رحلة العلوم من الكائنات الحية والمادة حتى الفصول الأربعة!',
    category: 'العلوم',
    xpBonus: 80,
  },
  {
    id: 'math_add_sub_10',
    title: 'فارس الجمع والطرح',
    description: 'أتقن قصص الجمع والطرح والحقائق المترابطة حتى 20.',
    category: 'الرياضيات',
    xpBonus: 50,
  },
  {
    id: 'math_grand_champion',
    title: 'وسام عبقري الرياضيات',
    description: 'أتقن الأعداد والقيمة المكانية والجمع والطرح حتى 99!',
    category: 'الرياضيات',
    xpBonus: 90,
  },
  {
    id: 'ethics_u1_star',
    title: 'وسام التلميذ الخلوق',
    description: 'تحلى بالتحية والنظام والصدق والأمانة والاحترام.',
    category: 'التربية الأخلاقية',
    xpBonus: 60,
  },
  {
    id: 'ethics_ambassador',
    title: 'سفير الأخلاق الرفيعة',
    description: 'نشر المحبة والتعاون الأسري واقتدى بالأخلاق الفاضلة.',
    category: 'التربية الأخلاقية',
    xpBonus: 75,
  },
  {
    id: 'quran_reciter',
    title: 'قارئ السور المنير',
    description: 'حفظ وفهم معاني السور القرآنية المقررة للصف الأول.',
    category: 'التربية الإسلامية',
    xpBonus: 70,
  },
  {
    id: 'islamic_noor_star',
    title: 'وسام روضة النور والهدى',
    description: 'تعلّم السيرة النبوية العطرة وآداب المسلم وكف الأذى.',
    category: 'التربية الإسلامية',
    xpBonus: 80,
  },
  {
    id: 'english_az_small',
    title: 'بطل حروف a – z',
    description: 'أتقن الألوان والأرقام والحروف الإنكليزية الصغيرة كاملة.',
    category: 'اللغة الإنكليزية',
    xpBonus: 65,
  },
  {
    id: 'english_superstar',
    title: 'نجم اللغة الإنكليزية A–Z',
    description: 'أتم جميع وحدات English for Iraq والقاموس المصور!',
    category: 'اللغة الإنكليزية',
    xpBonus: 90,
  },
];

export const DAILY_CHALLENGES: DailyChallenge[] = [
  {
    id: 'daily-qiraati-ba',
    title: 'تحدي اليوم: مغامرة حرف الباء وكلمة بابا',
    description: 'تتبع حرف الباء وركب كلمة (بابا) مع الببغاء فصيح لتحصد نجوماً مضاعفة!',
    subjectId: 'qiraati',
    lessonId: 'qiraati-u1-ba',
    rewardXp: 45,
    rewardStars: 2,
  },
  {
    id: 'daily-math-count',
    title: 'تحدي اليوم: عدّ النجوم وإكمال النمط',
    description: 'ساعد الروبوت عدّاد في عد النجوم الذهبية واكتشاف النمط الملون!',
    subjectId: 'math',
    lessonId: 'math-ch1-patterns-1to9',
    rewardXp: 45,
    rewardStars: 2,
  },
  {
    id: 'daily-science-living',
    title: 'تحدي اليوم: الكائنات الحية في بستاننا',
    description: 'افرز الكائنات الحية عن الأشياء غير الحية مع المستكشف لبيب!',
    subjectId: 'science',
    lessonId: 'sci-u1-l1-living-nonliving',
    rewardXp: 45,
    rewardStars: 2,
  },
  {
    id: 'daily-english-hello',
    title: 'تحدي اليوم: Hello & Colours مع Robbie',
    description: 'انطق الألوان الإنكليزية وارسم الحرف (a) لكسب شارة التحدي!',
    subjectId: 'english',
    lessonId: 'eng-u1-hello-colours',
    rewardXp: 45,
    rewardStars: 2,
  },
];

export function mergeOfficialAndCustomCurriculum(
  customSubjects: SubjectWorld[],
  customLessons: Lesson[],
  includeUnpublished = false
): SubjectWorld[] {
  const worldMap = new Map<string, SubjectWorld>();

  for (const official of OFFICIAL_SUBJECT_WORLDS) {
    worldMap.set(official.id, structuredClone(official));
  }

  for (const customSubj of customSubjects) {
    worldMap.set(customSubj.id, structuredClone(customSubj));
  }

  for (const customLesson of customLessons) {
    const targetWorld = worldMap.get(customLesson.subjectId);
    if (!targetWorld) continue;

    let targetUnit = targetWorld.units.find((u) => u.id === customLesson.unitId);
    if (!targetUnit) {
      targetUnit = {
        id: customLesson.unitId,
        subjectId: targetWorld.id,
        order: targetWorld.units.length + 1,
        title: 'وحدة إضافية مخصصة',
        description: 'دروس مضافة عبر لوحة إدارة المحتوى التعليمي',
        pdfStartPage: customLesson.pdfPage || 1,
        bookStartPage: customLesson.bookPage || 1,
        lessons: [],
      };
      targetWorld.units.push(targetUnit);
    }

    const existingIdx = targetUnit.lessons.findIndex((l) => l.id === customLesson.id);
    if (existingIdx >= 0) {
      targetUnit.lessons[existingIdx] = structuredClone(customLesson);
    } else {
      targetUnit.lessons.push(structuredClone(customLesson));
    }
  }

  return Array.from(worldMap.values())
    .filter((w) => includeUnpublished || w.isPublished !== false)
    .map((w) => ({
      ...w,
      units: w.units.map((u) => ({
        ...u,
        lessons: u.lessons
          .filter((l) => includeUnpublished || l.isPublished !== false)
          .sort((a, b) => a.order - b.order),
      })),
    }))
    .sort((a, b) => a.order - b.order);
}

export function findLessonById(
  worlds: SubjectWorld[],
  lessonId: string
): { subject: SubjectWorld; lesson: Lesson } | null {
  for (const subject of worlds) {
    for (const unit of subject.units) {
      const found = unit.lessons.find((l) => l.id === lessonId);
      if (found) {
        return { subject, lesson: found };
      }
    }
  }
  return null;
}

export function calculateLevelFromXp(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
} {
  const step = 120;
  const level = Math.max(1, Math.floor(xp / step) + 1);
  const currentLevelXp = xp % step;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / step) * 100));
  return {
    level,
    currentLevelXp,
    nextLevelXp: step,
    progressPercent,
  };
}
