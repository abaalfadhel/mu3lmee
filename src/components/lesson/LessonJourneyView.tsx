import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Headphones,
  Music,
  Play,
  RotateCcw,
  Square,
  Star,
  Volume2,
} from 'lucide-react';
import {
  JourneyStageId,
  type Lesson,
  type LessonProgress,
  type SubjectWorld,
} from '../../types/curriculum';
import { audioService } from '../../services/audioService';
import { GameEngine } from '../games/GameEngine';

interface LessonJourneyViewProps {
  subject: SubjectWorld;
  lesson: Lesson;
  existingProgress?: LessonProgress;
  initialStage?: number;
  onBackToSubject: () => void;
  onOpenBookAtLesson: (pdfPage: number, lesson: Lesson) => void;
  onSaveProgressAndReward: (payload: {
    completedStages: number[];
    scorePercent: number;
    starsEarned: 1 | 2 | 3;
    masteredSkills: string[];
    mistakeTags: string[];
    xpEarned: number;
    badgeId?: string;
  }) => void;
  onNextLesson?: () => void;
}

const STAGE_META: Array<{ id: JourneyStageId; title: string; emoji: string }> = [
  { id: JourneyStageId.DISCOVER, title: '1. اكتشف', emoji: '🔍' },
  { id: JourneyStageId.LISTEN, title: '2. استمع', emoji: '🎧' },
  { id: JourneyStageId.LEARN, title: '3. تعلم', emoji: '🦜' },
  { id: JourneyStageId.EXAMPLE, title: '4. شاهد المثال', emoji: '📖' },
  { id: JourneyStageId.PLAY, title: '5. العب', emoji: '🎮' },
  { id: JourneyStageId.QUIZ, title: '6. اختبر نفسك', emoji: '🌟' },
  { id: JourneyStageId.REWARD, title: '7. المكافأة', emoji: '🏆' },
];

export function LessonJourneyView({
  subject,
  lesson,
  existingProgress,
  initialStage = 1,
  onBackToSubject,
  onOpenBookAtLesson,
  onSaveProgressAndReward,
  onNextLesson,
}: LessonJourneyViewProps) {
  const [stage, setStage] = useState<JourneyStageId>(
    (Math.min(7, Math.max(1, initialStage)) as JourneyStageId) || JourneyStageId.DISCOVER
  );
  const [completedStages, setCompletedStages] = useState<number[]>(
    existingProgress?.completedStages || [1]
  );

  // Stage 1: Discover revealed cards
  const [revealedCardIds, setRevealedCardIds] = useState<string[]>([]);

  // Stage 3: Inline comprehension check
  const [inlineAnswerIdx, setInlineAnswerIdx] = useState<number | null>(null);

  // Stage 5: Game score
  const [gameScore, setGameScore] = useState<number>(85);

  // Stage 6: Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [rewardSaved, setRewardSaved] = useState<boolean>(false);

  useEffect(() => {
    setCompletedStages((prev) => Array.from(new Set([...prev, stage])));
  }, [stage]);

  // Trigger confetti & save progress upon entering Stage 7 (Reward)
  useEffect(() => {
    if (stage !== JourneyStageId.REWARD || rewardSaved) return;
    setRewardSaved(true);

    try {
      void confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // Safe fallback
    }

    const totalQ = Math.max(1, lesson.quiz.length);
    const correctQ = lesson.quiz.filter((q) => quizAnswers[q.id] === q.correctAnswer).length;
    const quizPercent = Math.round((correctQ / totalQ) * 100);
    const combinedScore = Math.round(gameScore * 0.5 + quizPercent * 0.5);
    const starsEarned: 1 | 2 | 3 =
      combinedScore >= 85 ? 3 : combinedScore >= 65 ? 2 : 1;

    const masteredSkills: string[] = [];
    const mistakeTags: string[] = [];
    lesson.quiz.forEach((q) => {
      if (quizAnswers[q.id] === q.correctAnswer) {
        masteredSkills.push(q.skillTag);
      } else {
        mistakeTags.push(q.skillTag);
      }
    });
    if (gameScore >= 80) {
      masteredSkills.push(lesson.game.skillTag);
    }

    onSaveProgressAndReward({
      completedStages: [1, 2, 3, 4, 5, 6, 7],
      scorePercent: combinedScore,
      starsEarned,
      masteredSkills: Array.from(new Set(masteredSkills)),
      mistakeTags: Array.from(new Set(mistakeTags)),
      xpEarned: lesson.reward.xp,
      badgeId: lesson.reward.badgeId,
    });
  }, [stage, rewardSaved, lesson, quizAnswers, gameScore, onSaveProgressAndReward]);

  const advanceStage = () => {
    audioService.stopSpeech();
    audioService.playSfx('click');
    if (stage < JourneyStageId.REWARD) {
      setStage((s) => (s + 1) as JourneyStageId);
    }
  };

  return (
    <div className="min-h-screen w-full bg-sky-50 text-slate-900 pb-24" dir="rtl">
      {/* Top Lesson Header & 7-Stage Stepper */}
      <header className="bg-slate-900 text-white border-b-4 border-amber-400 shadow-lg">
        <div className="mx-auto max-w-5xl px-4 py-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                audioService.stopSpeech();
                onBackToSubject();
              }}
              className="min-h-11 inline-flex items-center gap-2 rounded-2xl bg-slate-800 hover:bg-slate-700 px-3.5 py-2 text-xs sm:text-sm font-extrabold cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
              <span>العودة إلى {subject.name}</span>
            </button>

            <div className="text-center">
              <h1 className="text-base sm:text-xl font-extrabold text-amber-300">
                {lesson.title}
              </h1>
              <p className="text-xs text-slate-300 tabular-nums">
                صفحة الكتاب الرسمية: {lesson.bookPage} • ملف PDF صفحة: {lesson.pdfPage}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenBookAtLesson(lesson.pdfPage, lesson)}
              className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-3.5 py-2 text-xs sm:text-sm cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              <span>افتح صفحة الكتاب</span>
            </button>
          </div>

          {/* 7-Stage Interactive Progress Bar */}
          <nav className="grid grid-cols-7 gap-1.5">
            {STAGE_META.map((st) => {
              const active = stage === st.id;
              const done = completedStages.includes(st.id);
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    audioService.stopSpeech();
                    setStage(st.id);
                  }}
                  className={`rounded-2xl px-1.5 py-2 text-center transition cursor-pointer border-2 ${
                    active
                      ? 'bg-amber-400 text-slate-950 border-white font-extrabold scale-[1.03]'
                      : done
                      ? 'bg-emerald-600/40 text-emerald-100 border-emerald-400/50 font-bold'
                      : 'bg-slate-800 text-slate-400 border-slate-700 font-semibold'
                  }`}
                >
                  <div className="text-base sm:text-lg">{st.emoji}</div>
                  <div className="text-[10px] sm:text-xs truncate mt-0.5">{st.title}</div>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Active Stage Workspace */}
      <main className="mx-auto max-w-4xl px-4 py-8 space-y-6">
        {/* STAGE 1: DISCOVER (اكتشف) */}
        {stage === JourneyStageId.DISCOVER && (
          <section className="space-y-5">
            <div className="rounded-3xl bg-white border-2 border-slate-200 p-6 shadow-sm space-y-3">
              <h2 className="text-2xl font-extrabold text-slate-900">
                🔍 المرحلة ١: اكتشف أسرار الدرس!
              </h2>
              <p className="text-base text-slate-600">
                اضغط على كل بطاقة مفاجئة لتكشف المعلومة وتسمع نطقها الصوتي:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {lesson.discoverCards.map((card) => {
                  const revealed = revealedCardIds.includes(card.id);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        if (!revealed) {
                          setRevealedCardIds((prev) => [...prev, card.id]);
                        }
                        void audioService.speak(card.speechText);
                      }}
                      className={`min-h-44 rounded-3xl p-6 text-center border-3 transition cursor-pointer flex flex-col items-center justify-center gap-3 ${
                        revealed
                          ? 'bg-amber-50 border-amber-400 shadow-md'
                          : 'bg-sky-600 hover:bg-sky-500 text-white border-sky-800 shadow-lg'
                      }`}
                    >
                      <span className="text-5xl">{card.frontVisual}</span>
                      <span className="text-xl font-extrabold">{card.frontTitle}</span>
                      {revealed ? (
                        <p className="text-sm sm:text-base font-bold text-slate-800 leading-relaxed">
                          {card.revealText} 🔊
                        </p>
                      ) : (
                        <span className="text-xs font-bold text-sky-100">
                          اضغط لاكتشاف السر وسماع الصوت!
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* STAGE 2: LISTEN (استمع) */}
        {stage === JourneyStageId.LISTEN && (
          <section className="rounded-3xl bg-white border-2 border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-13 w-13 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <Headphones className="h-7 w-7" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  🎧 المرحلة ٢: {lesson.listenPassage.title}
                </h2>
                <p className="text-sm text-slate-500 font-bold">
                  استمع بتركيز وردد مع الشخصية المرافقة ({subject.helperCharacter.name})
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-amber-50 border-2 border-amber-200 p-6 text-xl sm:text-2xl font-extrabold text-slate-900 leading-loose text-center">
              {lesson.listenPassage.text}
            </div>

            {lesson.listenPassage.rhythmLines && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {lesson.listenPassage.rhythmLines.map((line) => (
                  <button
                    key={line}
                    type="button"
                    onClick={() => void audioService.speak(line)}
                    className="rounded-2xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-200 p-4 text-base sm:text-lg font-extrabold text-sky-950 cursor-pointer"
                  >
                    🎵 {line}
                  </button>
                ))}
              </div>
            )}

            {/* Full Voice Controls: Play / Stop / Replay + Melody */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => void audioService.speak(lesson.listenPassage.text)}
                className="min-h-12 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-6 py-3 shadow cursor-pointer"
              >
                <Play className="h-5 w-5 fill-white" />
                <span>تشغيل القراءة الصوتية</span>
              </button>

              <button
                type="button"
                onClick={() => audioService.stopSpeech()}
                className="min-h-12 inline-flex items-center gap-2 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-extrabold px-5 py-3 cursor-pointer"
              >
                <Square className="h-4 w-4 fill-slate-800" />
                <span>إيقاف الصوت</span>
              </button>

              <button
                type="button"
                onClick={() => void audioService.speak(lesson.listenPassage.text)}
                className="min-h-12 inline-flex items-center gap-2 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold px-5 py-3 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>إعادة الاستماع</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioService.playCheerfulMelody();
                }}
                className="min-h-12 inline-flex items-center gap-2 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-extrabold px-5 py-3 cursor-pointer"
              >
                <Music className="h-4 w-4" />
                <span>نغمة النشيد</span>
              </button>
            </div>
          </section>
        )}

        {/* STAGE 3: LEARN (تعلم مع الشخصية الكرتونية) */}
        {stage === JourneyStageId.LEARN && (
          <section className="space-y-5">
            <div className="rounded-3xl bg-white border-2 border-slate-200 p-6 sm:p-7 shadow-sm space-y-5">
              <div className="flex items-start justify-between gap-3 rounded-3xl bg-slate-900 text-white p-5">
                <div className="space-y-1">
                  <span className="text-xs font-extrabold text-amber-300">
                    شرح {subject.helperCharacter.name} المبسط:
                  </span>
                  <p className="text-base sm:text-lg font-extrabold leading-relaxed">
                    «{lesson.explanation.characterGreeting}»
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void audioService.speak(
                      `${lesson.explanation.characterGreeting}. ${lesson.explanation.paragraphs.join(' ')}`
                    )
                  }
                  className="h-12 w-12 shrink-0 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center justify-center cursor-pointer"
                  title="اسمع الشرح الكامل"
                >
                  <Volume2 className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-3">
                {lesson.explanation.paragraphs.map((p, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-sky-50/80 border border-sky-200 p-4 text-lg font-bold text-slate-800 leading-relaxed"
                  >
                    {p}
                  </div>
                ))}
              </div>

              {/* Vocabulary Pronunciation Cards */}
              <div className="pt-2">
                <h3 className="text-sm font-extrabold text-slate-500 mb-2.5">
                  المفردات والكلمات المفتاحية (اضغط لسماع النطق):
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {lesson.vocabulary.map((v) => (
                    <button
                      key={v.word}
                      type="button"
                      onClick={() => void audioService.speak(v.word)}
                      className="rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-300 p-4 text-right flex items-center justify-between gap-3 transition cursor-pointer"
                    >
                      <div>
                        <p className="text-xl font-extrabold text-slate-950">{v.word}</p>
                        <p className="text-xs font-bold text-slate-600 mt-0.5">{v.meaning}</p>
                      </div>
                      <Volume2 className="h-5 w-5 text-amber-700 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Inline Comprehension Check */}
              <div className="rounded-3xl bg-emerald-50 border-2 border-emerald-200 p-5 space-y-3">
                <p className="text-base font-extrabold text-emerald-950">
                  سؤال ذكي سريع: {lesson.explanation.inlineCheck.question}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {lesson.explanation.inlineCheck.options.map((opt, idx) => {
                    const chosen = inlineAnswerIdx === idx;
                    const isRight = idx === lesson.explanation.inlineCheck.correctIndex;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setInlineAnswerIdx(idx);
                          if (isRight) {
                            audioService.playSfx('success');
                          } else {
                            audioService.playSfx('hint');
                          }
                        }}
                        className={`min-h-12 rounded-2xl px-4 py-2.5 text-sm font-extrabold border-2 transition cursor-pointer ${
                          chosen && isRight
                            ? 'bg-emerald-600 text-white border-emerald-700'
                            : chosen && !isRight
                            ? 'bg-amber-200 text-slate-900 border-amber-500'
                            : 'bg-white hover:bg-emerald-100 text-slate-900 border-emerald-300'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {inlineAnswerIdx !== null && (
                  <p className="text-xs sm:text-sm font-extrabold text-emerald-900">
                    {inlineAnswerIdx === lesson.explanation.inlineCheck.correctIndex
                      ? lesson.explanation.inlineCheck.encouragement
                      : lesson.explanation.inlineCheck.hint}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* STAGE 4: EXAMPLE (شاهد المثال التطبيقي) */}
        {stage === JourneyStageId.EXAMPLE && (
          <section className="rounded-3xl bg-white border-2 border-slate-200 p-6 shadow-sm space-y-5">
            <h2 className="text-2xl font-extrabold text-slate-900">
              📖 المرحلة ٤: شاهد الأمثلة المصورة والمنطوقة
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {lesson.examples.map((ex) => (
                <div
                  key={ex.id}
                  className="rounded-3xl bg-slate-50 border-2 border-slate-200 p-6 flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 text-center sm:text-right">
                    <div className="h-20 w-20 rounded-3xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-4xl shrink-0">
                      {ex.visualSymbol}
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs font-extrabold text-sky-700">{ex.title}</span>
                      <p className="text-2xl sm:text-3xl font-extrabold text-slate-950">
                        {ex.arabicText}
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-slate-600">
                        💡 {ex.highlightNote}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void audioService.speak(ex.speechText)}
                    className="min-h-12 inline-flex items-center gap-2 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-extrabold px-5 py-2.5 text-sm shrink-0 cursor-pointer"
                  >
                    <Volume2 className="h-5 w-5" />
                    <span>اسمع المثال</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* STAGE 5: PLAY (العب) */}
        {stage === JourneyStageId.PLAY && (
          <section className="space-y-4">
            <GameEngine
              config={lesson.game}
              accentHex={subject.accentHex}
              onComplete={({ scorePercent }) => {
                setGameScore(scorePercent);
              }}
            />
          </section>
        )}

        {/* STAGE 6: QUIZ (اختبر نفسك) */}
        {stage === JourneyStageId.QUIZ && (
          <section className="rounded-3xl bg-white border-2 border-slate-200 p-6 shadow-sm space-y-5">
            <h2 className="text-2xl font-extrabold text-slate-900">
              🌟 المرحلة ٦: اختبر نفسك يا بطل!
            </h2>

            <div className="space-y-4">
              {lesson.quiz.map((q, qIdx) => {
                const picked = quizAnswers[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-3xl bg-slate-50 border-2 border-slate-200 p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-base sm:text-lg font-extrabold text-slate-900">
                        {qIdx + 1}. {q.question}
                      </p>
                      <button
                        type="button"
                        onClick={() => void audioService.speak(q.audioText || q.question)}
                        className="h-10 w-10 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center shrink-0 cursor-pointer"
                        title="اسمع السؤال"
                      >
                        <Volume2 className="h-5 w-5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {q.options.map((opt) => {
                        const isPicked = picked === opt;
                        const isCorrect = opt === q.correctAnswer;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: opt }));
                              audioService.playSfx('click');
                            }}
                            className={`min-h-13 rounded-2xl px-4 py-2.5 text-sm sm:text-base font-extrabold border-2 transition cursor-pointer ${
                              quizSubmitted && isCorrect
                                ? 'bg-emerald-600 text-white border-emerald-700'
                                : quizSubmitted && isPicked && !isCorrect
                                ? 'bg-amber-200 text-slate-950 border-amber-500'
                                : isPicked
                                ? 'bg-sky-600 text-white border-sky-800'
                                : 'bg-white hover:bg-sky-50 text-slate-900 border-slate-300'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && picked !== q.correctAnswer && (
                      <p className="text-xs font-extrabold text-amber-800">
                        💡 تلميح لطيف: {q.hint}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {!quizSubmitted ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuizSubmitted(true);
                    audioService.playSfx('celebrate');
                  }}
                  className="min-h-13 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-8 py-3 text-base shadow-md cursor-pointer"
                >
                  تأكيد الإجابات واستلام النجوم 🌟
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStage(JourneyStageId.REWARD)}
                  className="min-h-13 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-8 py-3 text-base shadow-md cursor-pointer"
                >
                  افتح صندوق المكافأة والأوسمة 🏆
                </button>
              )}
            </div>
          </section>
        )}

        {/* STAGE 7: REWARD (المكافأة) */}
        {stage === JourneyStageId.REWARD && (
          <section className="rounded-3xl bg-gradient-to-b from-amber-50 to-white border-4 border-amber-400 p-8 text-center shadow-xl space-y-5">
            <div className="flex items-center justify-center gap-3">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className="h-12 w-12 text-amber-400 fill-amber-400 drop-shadow"
                />
              ))}
            </div>

            <h2 className="text-3xl font-extrabold text-slate-900">
              مبارك يا بطل مدرستي! 🎉
            </h2>
            <p className="text-base sm:text-lg font-bold text-slate-700">
              أكملت رحلة درس «{lesson.title}» وحصدت +{lesson.reward.xp} نقطة خبرة (XP)!
            </p>

            {lesson.reward.badgeTitle && (
              <div className="inline-flex items-center gap-2.5 rounded-2xl bg-violet-100 border-2 border-violet-300 px-5 py-3 text-violet-950 font-extrabold">
                <Award className="h-6 w-6 text-violet-600" />
                <span>وسام جديد مكتسب: {lesson.reward.badgeTitle}</span>
              </div>
            )}

            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              {onNextLesson && (
                <button
                  type="button"
                  onClick={onNextLesson}
                  className="min-h-13 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-7 py-3 text-base shadow-md cursor-pointer"
                >
                  <span>انطلق إلى الدرس التالي</span>
                  <ArrowLeft className="h-5 w-5" />
                </button>
              )}
              <button
                type="button"
                onClick={onBackToSubject}
                className="min-h-13 inline-flex items-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold px-6 py-3 text-base cursor-pointer"
              >
                <CheckCircle2 className="h-5 w-5 text-amber-400" />
                <span>العودة لجزيرة {subject.name}</span>
              </button>
            </div>
          </section>
        )}

        {/* Bottom Prev / Next Stage Navigation */}
        {stage < JourneyStageId.REWARD && (
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={stage <= JourneyStageId.DISCOVER}
              onClick={() => {
                audioService.stopSpeech();
                setStage((s) => Math.max(1, s - 1) as JourneyStageId);
              }}
              className="min-h-12 inline-flex items-center gap-2 rounded-2xl bg-white hover:bg-slate-100 disabled:opacity-40 border-2 border-slate-300 px-5 py-2.5 text-sm font-extrabold text-slate-800 cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
              <span>المرحلة السابقة</span>
            </button>

            <button
              type="button"
              onClick={advanceStage}
              className="min-h-12 inline-flex items-center gap-2 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white px-6 py-2.5 text-sm sm:text-base font-extrabold shadow-md cursor-pointer"
            >
              <span>المرحلة التالية</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
