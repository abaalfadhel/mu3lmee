import { useState } from 'react';
import {
  ArrowRight,
  Atom,
  BookOpen,
  CheckCircle2,
  FileSpreadsheet,
  Gamepad2,
  Info,
  Lock,
  Play,
  Star,
  Unlock,
  Volume2,
} from 'lucide-react';
import type {
  ChildProfile,
  Lesson,
  LessonProgress,
  SubjectWorld,
} from '../../types/curriculum';
import { audioService } from '../../services/audioService';

interface SubjectWorldViewProps {
  subject: SubjectWorld;
  child: ChildProfile;
  progressMap: Record<string, LessonProgress>;
  onBackToWorld: () => void;
  onOpenBookReader: (initialPdfPage?: number, initialLesson?: Lesson) => void;
  onStartLessonJourney: (lesson: Lesson, startAtStage?: number) => void;
  onOpenBioLab: (initialMoleculeId?: string) => void;
  onExportLessonSlides: (lesson: Lesson) => void;
}

export function SubjectWorldView({
  subject,
  child,
  progressMap,
  onBackToWorld,
  onOpenBookReader,
  onStartLessonJourney,
  onOpenBioLab,
  onExportLessonSlides,
}: SubjectWorldViewProps) {
  const [freeExploreUnlocked, setFreeExploreUnlocked] = useState(false);

  const flatLessons = subject.units.flatMap((u) => u.lessons);
  const completedCount = flatLessons.filter(
    (l) => (progressMap[l.id]?.masteryLevel || 0) >= 2
  ).length;

  return (
    <div className="min-h-screen w-full bg-sky-50 text-slate-900 pb-24" dir="rtl">
      {/* Subject World Hero Header */}
      <header
        className="border-b-4 border-slate-900/10 text-white shadow-lg"
        style={{
          background: `linear-gradient(135deg, ${subject.accentHex}, #0f172a)`,
        }}
      >
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToWorld}
              className="min-h-12 inline-flex items-center gap-2 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-extrabold px-4 py-2.5 border border-white/30 transition cursor-pointer"
            >
              <ArrowRight className="h-5 w-5" />
              <span>خريطة الجزر ثلاثية الأبعاد</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenBookReader(1)}
                className="min-h-12 inline-flex items-center gap-2 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-5 py-2.5 shadow-md border-2 border-amber-100 transition active:scale-95 cursor-pointer"
              >
                <BookOpen className="h-5 w-5" />
                <span>افتح الكتاب الرقمي التفاعلي ({subject.totalPdfPages} ص)</span>
              </button>

              {subject.id === 'science' && (
                <button
                  type="button"
                  onClick={() => onOpenBioLab('water_h2o')}
                  className="min-h-12 inline-flex items-center gap-2 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold px-4 py-2.5 shadow-md border-2 border-emerald-100 transition active:scale-95 cursor-pointer"
                >
                  <Atom className="h-5 w-5" />
                  <span>مختبر الجزيئات 3D</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            <div className="lg:col-span-2 space-y-2">
              <p className="text-xs sm:text-sm font-bold text-amber-200">
                {subject.officialBookTitle} • {subject.editionYear}
              </p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                {subject.worldName} ({subject.name})
              </h1>
              <p className="text-sm sm:text-base text-sky-100 leading-relaxed max-w-2xl">
                {subject.worldThemeDescription}
              </p>
            </div>

            {/* Speaking Helper Character Card */}
            <div className="rounded-3xl bg-slate-950/55 border-2 border-white/25 p-4 flex items-start gap-3.5">
              <button
                type="button"
                onClick={() => void audioService.speak(subject.helperCharacter.greeting)}
                className="h-14 w-14 shrink-0 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-md hover:bg-amber-300 transition cursor-pointer"
                title="اسمع ترحيب الشخصية المرافقة"
              >
                <Volume2 className="h-7 w-7" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base text-amber-300">
                    {subject.helperCharacter.name}
                  </span>
                  <span className="text-xs text-sky-200 font-semibold">
                    ({subject.helperCharacter.roleTitle})
                  </span>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-white/95 leading-relaxed">
                  «{subject.helperCharacter.greeting}»
                </p>
              </div>
            </div>
          </div>

          {/* Progress Strip & Free Teacher Exploration Toggle */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/20 text-xs sm:text-sm">
            <div className="flex items-center gap-4 font-bold tabular-nums">
              <span>
                إتقان البطل {child.nickname}: {completedCount} من {flatLessons.length} دروس
              </span>
              <span className="text-amber-300">★ النجوم الكلية: {child.stars}</span>
            </div>
            <button
              type="button"
              onClick={() => setFreeExploreUnlocked((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3 py-1.5 font-bold transition cursor-pointer"
            >
              {freeExploreUnlocked ? <Unlock className="h-4 w-4 text-amber-300" /> : <Lock className="h-4 w-4" />}
              <span>
                {freeExploreUnlocked
                  ? 'وضع التصفح الحر للمعلم والأهل: مفتوح'
                  : 'فتح جميع المراحل للمراجعة الحرة'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
        {/* Curriculum Coverage Honesty Note (Displayed clearly for Qiraati New Curriculum) */}
        {subject.coverageNote && (
          <div className="rounded-3xl bg-amber-50 border-2 border-amber-300 p-4 sm:p-5 flex items-start gap-3.5 text-amber-950 shadow-sm">
            <Info className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-sm leading-relaxed">
              <p className="font-extrabold">توثيق المنهج الرسمي المرفق:</p>
              <p className="mt-1 font-medium">{subject.coverageNote}</p>
            </div>
          </div>
        )}

        {/* Units & Progressive Stage Map */}
        {subject.units.map((unit, uIdx) => (
          <section
            key={unit.id}
            className="rounded-3xl bg-white border-2 border-slate-200 p-5 sm:p-6 shadow-sm space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-sky-700">
                  المرحلة {uIdx + 1} • يبدأ من صفحة الكتاب {unit.bookStartPage}
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                  {unit.title}
                </h2>
                <p className="text-sm text-slate-600 mt-1">{unit.description}</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenBookReader(unit.pdfStartPage)}
                className="min-h-11 inline-flex items-center gap-2 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold px-4 py-2 text-sm transition cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
                <span>افتح صفحة {unit.bookStartPage} في الكتاب</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {unit.lessons.map((lesson) => {
                const globalIndex = flatLessons.findIndex((x) => x.id === lesson.id);
                const prevLesson = globalIndex > 0 ? flatLessons[globalIndex - 1] : null;
                const prevMastered =
                  !prevLesson || (progressMap[prevLesson.id]?.masteryLevel || 0) >= 1;
                const isUnlocked = freeExploreUnlocked || globalIndex === 0 || prevMastered;

                const prog = progressMap[lesson.id];
                const stars = prog?.starsEarned || 0;

                return (
                  <article
                    key={lesson.id}
                    className={`rounded-3xl border-2 p-5 transition flex flex-col justify-between gap-4 ${
                      isUnlocked
                        ? 'bg-slate-50/70 border-slate-200 hover:border-sky-400 shadow-sm'
                        : 'bg-slate-100/80 border-slate-200 opacity-80'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-xl bg-slate-900 text-amber-300 px-3 py-1 text-xs font-extrabold tabular-nums">
                          صفحة الكتاب {lesson.bookPage} (PDF ص{lesson.pdfPage})
                        </span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`h-5 w-5 ${
                                s <= stars
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                        {lesson.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {lesson.subtitle}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {lesson.keyConcepts.slice(0, 3).map((concept) => (
                          <span
                            key={concept}
                            className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700"
                          >
                            {concept}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200/80 flex flex-wrap items-center gap-2">
                      {isUnlocked ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onStartLessonJourney(lesson, 1)}
                            className="flex-1 min-h-12 inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-4 py-2.5 text-sm shadow-sm transition active:scale-95 cursor-pointer"
                          >
                            {stars > 0 ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : (
                              <Play className="h-4 w-4 fill-white" />
                            )}
                            <span>{stars > 0 ? 'إعادة رحلة الدرس' : 'ابدأ رحلة الدرس (7 مراحل)'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onStartLessonJourney(lesson, 5)}
                            className="min-h-12 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-3.5 py-2.5 text-sm transition cursor-pointer"
                            title="العب اللعبة التفاعلية المرتبطة بالدرس"
                          >
                            <Gamepad2 className="h-4 w-4" />
                            <span>اللعبة</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenBookReader(lesson.pdfPage, lesson)}
                            className="min-h-12 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold px-3.5 py-2.5 text-sm transition cursor-pointer"
                            title="افتح صفحة الدرس في الكتاب الرقمي"
                          >
                            <BookOpen className="h-4 w-4" />
                            <span>الكتاب</span>
                          </button>

                          {lesson.scienceMoleculeId && (
                            <button
                              type="button"
                              onClick={() => onOpenBioLab(lesson.scienceMoleculeId)}
                              className="min-h-12 inline-flex items-center justify-center gap-1.5 rounded-2xl bg-teal-100 hover:bg-teal-200 text-teal-900 font-bold px-3 py-2.5 text-sm transition cursor-pointer"
                              title="استكشف الجزيء ثلاثي الأبعاد المرتبط بالدرس"
                            >
                              <Atom className="h-4 w-4" />
                              <span>3D</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onExportLessonSlides(lesson)}
                            className="min-h-12 inline-flex items-center justify-center rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 px-3 py-2.5 text-sm transition cursor-pointer"
                            title="تصدير الدرس إلى شرائح Google Slides للمعلم والأهل"
                          >
                            <FileSpreadsheet className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <div className="w-full min-h-12 rounded-2xl bg-slate-200 text-slate-600 px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm font-bold">
                          <span className="inline-flex items-center gap-2">
                            <Lock className="h-4 w-4" />
                            أكمل الدرس السابق لفتح هذه المغامرة!
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenBookReader(lesson.pdfPage, lesson)}
                            className="text-sky-700 underline cursor-pointer"
                          >
                            تصفح بالكتاب
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
