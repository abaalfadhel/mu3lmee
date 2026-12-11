import { getGoogleSlidesAccessToken } from './firebase';
import type { ChildProfile, Lesson, LessonProgress, SubjectWorld } from '../types/curriculum';

export interface SlidesExportResult {
  presentationId: string;
  presentationUrl: string;
  title: string;
}

export async function exportLessonToGoogleSlides(
  subject: SubjectWorld,
  lesson: Lesson
): Promise<SlidesExportResult> {
  const accessToken = getGoogleSlidesAccessToken();
  if (!accessToken) {
    throw new Error('NEEDS_SLIDES_AUTH');
  }

  const deckTitle = `مدرستي — ${subject.name}: ${lesson.title} (صفحة ${lesson.bookPage})`;

  const createRes = await fetch('https://slides.googleapis.com/v1/presentations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title: deckTitle }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text().catch(() => '');
    throw new Error(`فشل إنشاء العرض التقديمي في Google Slides (${createRes.status}): ${errText.slice(0, 180)}`);
  }

  const created = (await createRes.json()) as {
    presentationId: string;
  };
  const presentationId = created.presentationId;

  const slide2Id = 'madrasati_explain_slide';
  const slide3Id = 'madrasati_quiz_slide';

  const requests = [
    {
      createSlide: {
        objectId: slide2Id,
        insertionIndex: 1,
        slideLayoutReference: { predefinedLayout: 'BLANK' },
      },
    },
    {
      createSlide: {
        objectId: slide3Id,
        insertionIndex: 2,
        slideLayoutReference: { predefinedLayout: 'BLANK' },
      },
    },
    {
      createShape: {
        objectId: 'explain_box_1',
        shapeType: 'TEXT_BOX',
        elementProperties: {
          pageObjectId: slide2Id,
          size: { width: { magnitude: 620, unit: 'PT' }, height: { magnitude: 320, unit: 'PT' } },
          transform: { scaleX: 1, scaleY: 1, translateX: 50, translateY: 45, unit: 'PT' },
        },
      },
    },
    {
      insertText: {
        objectId: 'explain_box_1',
        insertionIndex: 0,
        text: `${lesson.title} — صفحة الكتاب الرسمية (${lesson.bookPage})\n\nالأهداف التعليمية:\n• ${lesson.objectives.join('\n• ')}\n\nالشرح المبسط:\n${lesson.explanation.paragraphs.join('\n')}`,
      },
    },
    {
      createShape: {
        objectId: 'quiz_box_1',
        shapeType: 'TEXT_BOX',
        elementProperties: {
          pageObjectId: slide3Id,
          size: { width: { magnitude: 620, unit: 'PT' }, height: { magnitude: 320, unit: 'PT' } },
          transform: { scaleX: 1, scaleY: 1, translateX: 50, translateY: 45, unit: 'PT' },
        },
      },
    },
    {
      insertText: {
        objectId: 'quiz_box_1',
        insertionIndex: 0,
        text: `نشاط وأسئلة الدرس (${lesson.game.title})\n\nهدف اللعبة: ${lesson.game.educationalGoal}\n\nأسئلة التقييم:\n${lesson.quiz
          .map((q, idx) => `${idx + 1}. ${q.question} — الإجابة: ${q.correctAnswer}`)
          .join('\n')}`,
      },
    },
  ];

  await fetch(`https://slides.googleapis.com/v1/presentations/${presentationId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ requests }),
  });

  return {
    presentationId,
    presentationUrl: `https://docs.google.com/presentation/d/${presentationId}/edit`,
    title: deckTitle,
  };
}

export async function exportParentReportToGoogleSlides(
  child: ChildProfile,
  subjects: SubjectWorld[],
  progressMap: Record<string, LessonProgress>
): Promise<SlidesExportResult> {
  const accessToken = getGoogleSlidesAccessToken();
  if (!accessToken) {
    throw new Error('NEEDS_SLIDES_AUTH');
  }

  const deckTitle = `تقرير تقدم الطفل (${child.nickname}) — منصة مدرستي`;
  const createRes = await fetch('https://slides.googleapis.com/v1/presentations', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title: deckTitle }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text().catch(() => '');
    throw new Error(`تعذر إنشاء تقرير Google Slides (${createRes.status}): ${errText.slice(0, 180)}`);
  }

  const created = (await createRes.json()) as { presentationId: string };
  const presentationId = created.presentationId;
  const summarySlideId = 'madrasati_parent_report_slide';

  const subjectLines = subjects.map((subj) => {
    const allLessons = subj.units.flatMap((u) => u.lessons);
    const doneCount = allLessons.filter((l) => (progressMap[l.id]?.masteryLevel || 0) >= 2).length;
    return `• ${subj.name}: أتقن ${doneCount} من أصل ${allLessons.length} درساً`;
  });

  const minutesLearned = Math.max(1, Math.round((child.totalLearningSeconds || 0) / 60));

  const requests = [
    {
      createSlide: {
        objectId: summarySlideId,
        insertionIndex: 1,
        slideLayoutReference: { predefinedLayout: 'BLANK' },
      },
    },
    {
      createShape: {
        objectId: 'parent_report_box_1',
        shapeType: 'TEXT_BOX',
        elementProperties: {
          pageObjectId: summarySlideId,
          size: { width: { magnitude: 620, unit: 'PT' }, height: { magnitude: 330, unit: 'PT' } },
          transform: { scaleX: 1, scaleY: 1, translateX: 50, translateY: 40, unit: 'PT' },
        },
      },
    },
    {
      insertText: {
        objectId: 'parent_report_box_1',
        insertionIndex: 0,
        text: `بطاقة التقدم الأسبوعي — ${child.nickname}\nالمستوى: ${child.level} | النجوم: ${child.stars} ⭐ | نقاط الخبرة: ${child.xp} XP | وقت التعلم: ${minutesLearned} دقيقة\n\nملخص المواد الدراسية الرسمية:\n${subjectLines.join('\n')}`,
      },
    },
  ];

  await fetch(`https://slides.googleapis.com/v1/presentations/${presentationId}:batchUpdate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ requests }),
  });

  return {
    presentationId,
    presentationUrl: `https://docs.google.com/presentation/d/${presentationId}/edit`,
    title: deckTitle,
  };
}
