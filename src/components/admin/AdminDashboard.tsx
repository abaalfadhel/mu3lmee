import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  BarChart3,
  BookPlus,
  CheckCircle2,
  Eye,
  FolderPlus,
  GitBranch,
  Play,
  Save,
  Trash2,
} from 'lucide-react';
import {
  type CurriculumVersionSnapshot,
  GameType,
  type Lesson,
  type LessonProgress,
  type SubjectWorld,
} from '../../types/curriculum';
import { buildLesson, makeQuiz } from '../../data/curriculum/lessonBuilder';
import {
  getCurriculumVersions,
  saveCurriculumVersion,
} from '../../services/offlineSyncService';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../services/firebase';

interface AdminDashboardProps {
  user: User | null;
  subjects: SubjectWorld[];
  progressMap: Record<string, LessonProgress>;
  onClose: () => void;
  onSaveSubject: (subject: SubjectWorld) => Promise<void>;
  onDeleteSubject: (subjectId: string) => Promise<void>;
  onSaveLesson: (lesson: Lesson) => Promise<void>;
  onDeleteLesson: (lessonId: string) => Promise<void>;
  onPreviewLesson: (subject: SubjectWorld, lesson: Lesson) => void;
}

const GAME_TYPE_LABELS: Array<{ type: GameType; label: string }> = [
  { type: GameType.DRAG_DROP, label: '1. السحب والإفلات (Drag & Drop)' },
  { type: GameType.MATCHING, label: '2. المطابقة (Matching)' },
  { type: GameType.MEMORY_CARDS, label: '3. بطاقات الذاكرة (Memory Cards)' },
  { type: GameType.MULTIPLE_CHOICE, label: '4. الاختيار من متعدد (Multiple Choice)' },
  { type: GameType.LETTER_TRACING, label: '5. تتبع الحروف والأرقام (Canvas Tracing)' },
  { type: GameType.NUMBER_COUNTING, label: '6. عدّ الأرقام (Number Counting)' },
  { type: GameType.WORD_BUILDING, label: '7. تركيب الكلمات والمقاطع (Word Building)' },
  { type: GameType.PUZZLE, label: '8. الأحجية المصورة (Puzzle)' },
  { type: GameType.AUDIO_RECOGNITION, label: '9. التمييز السمعي (Audio Recognition)' },
  { type: GameType.ORDERING, label: '10. الترتيب المتسلسل (Ordering)' },
  { type: GameType.CLASSIFICATION, label: '11. التصنيف في مجموعات (Classification)' },
  { type: GameType.INTERACTIVE_STORY, label: '12. القصة التفاعلية (Interactive Story)' },
];

export function AdminDashboard({
  user,
  subjects,
  progressMap,
  onClose,
  onSaveSubject,
  onDeleteSubject,
  onSaveLesson,
  onDeleteLesson,
  onPreviewLesson,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<'lessons' | 'subjects' | 'versions' | 'stats'>('lessons');
  const [saveBanner, setSaveBanner] = useState<string | null>(null);

  // Lesson Visual Editor State
  const [targetSubjectId, setTargetSubjectId] = useState<string>(
    subjects[0]?.id || 'qiraati'
  );
  const selectedSubject =
    subjects.find((s) => s.id === targetSubjectId) || subjects[0];
  const [targetUnitId, setTargetUnitId] = useState<string>(
    selectedSubject?.units[0]?.id || 'qiraati-unit-1-family'
  );

  const [lessonId, setLessonId] = useState<string>('');
  const [lessonTitle, setLessonTitle] = useState<string>('درس جديد: حرف الراء (ر)');
  const [lessonSubtitle, setLessonSubtitle] = useState<string>(
    'قراءة وكتابة حرف الراء مع المدود (را، رو، ري)'
  );
  const [pdfPage, setPdfPage] = useState<number>(26);
  const [bookPage, setBookPage] = useState<number>(30);
  const [explanationText, setExplanationText] = useState<string>(
    'حرف الراء يشبه الهلال الجميل وينزل طرفه تحت السطر، ونقرأ به: را، رو، ري.'
  );
  const [vocabWord, setVocabWord] = useState<string>('رُمَّان');
  const [vocabMeaning, setVocabMeaning] = useState<string>('فاكهة عراقية لذيذة تبدأ بحرف الراء');
  const [gameType, setGameType] = useState<GameType>(GameType.LETTER_TRACING);
  const [gameTitle, setGameTitle] = useState<string>('نشاط حرف الراء التفاعلي');
  const [tracingGlyphChar, setTracingGlyphChar] = useState<string>('ر');
  const [quizQuestion, setQuizQuestion] = useState<string>('بأي حرف تبدأ كلمة (رُمَّان)؟');
  const [quizCorrect, setQuizCorrect] = useState<string>('ر');
  const [quizWrong1, setQuizWrong1] = useState<string>('ب');
  const [quizWrong2, setQuizWrong2] = useState<string>('م');
  const [isPublished, setIsPublished] = useState<boolean>(true);

  // Subject Creator State
  const [newSubjName, setNewSubjName] = useState<string>('');
  const [newSubjWorld, setNewSubjWorld] = useState<string>('');
  const [newSubjHelper, setNewSubjHelper] = useState<string>('المعلم الحكيم');
  const [newSubjColor, setNewSubjColor] = useState<string>('#0EA5E9');

  // Curriculum Versions State
  const [versions, setVersions] = useState<CurriculumVersionSnapshot[]>([]);
  const [versionTagInput, setVersionTagInput] = useState<string>('2026.2');
  const [versionNotesInput, setVersionNotesInput] = useState<string>(
    'إضافة دروس إثرائية ومراجعة شاملة للفصل الدراسي'
  );

  useEffect(() => {
    void getCurriculumVersions().then(setVersions);
  }, []);

  useEffect(() => {
    if (selectedSubject?.units[0]) {
      setTargetUnitId(selectedSubject.units[0].id);
    }
  }, [targetSubjectId, selectedSubject]);

  const notifySaved = (msg: string) => {
    setSaveBanner(msg);
    window.setTimeout(() => setSaveBanner(null), 3500);
  };

  const constructLessonObject = (): Lesson => {
    const id = lessonId.trim() || `custom-${targetSubjectId}-${Date.now()}`;
    const baseLesson = buildLesson({
      id,
      subjectId: targetSubjectId,
      unitId: targetUnitId,
      order: 99,
      title: lessonTitle.trim() || 'درس مخصص',
      subtitle: lessonSubtitle.trim(),
      pdfPage: Math.max(1, Number(pdfPage) || 1),
      bookPage: Math.max(1, Number(bookPage) || 1),
      objectives: [lessonSubtitle.trim() || lessonTitle.trim()],
      keyConcepts: [vocabWord.trim() || lessonTitle.trim()],
      vocabulary: [
        {
          word: vocabWord.trim() || 'كلمة الدرس',
          meaning: vocabMeaning.trim() || 'معنى مبسط للطفل',
        },
      ],
      discoverCards: [
        {
          id: `${id}-dc1`,
          frontTitle: vocabWord.trim() || lessonTitle,
          frontVisual: '🌟',
          revealText: vocabMeaning.trim() || explanationText,
          speechText: `${vocabWord}. ${vocabMeaning}`,
        },
      ],
      listenPassage: {
        title: `استمع إلى درس: ${lessonTitle}`,
        text: explanationText,
      },
      explanation: {
        characterGreeting: `أهلاً يا بطل! اليوم نتعلم معاً: ${lessonTitle}`,
        paragraphs: [explanationText],
        inlineCheck: {
          question: quizQuestion,
          options: [quizCorrect, quizWrong1, quizWrong2],
          correctIndex: 0,
          encouragement: 'أحسنت الإجابة يا بطل!',
          hint: 'راجع الكلمة المفتاحية في البطاقة أعلاه!',
        },
      },
      examples: [
        {
          id: `${id}-ex1`,
          title: 'مثال الدرس التطبيقي',
          visualSymbol: '📘',
          arabicText: `${vocabWord} — ${vocabMeaning}`,
          speechText: `${vocabWord}. ${vocabMeaning}`,
          highlightNote: `مرتبط بصفحة الكتاب ${bookPage}`,
        },
      ],
      game: {
        type: gameType,
        title: gameTitle,
        instructions: 'اتبع التعليمات الصوتية وأكمل التحدي لكسب النجوم!',
        educationalGoal: lessonSubtitle || lessonTitle,
        hintText: 'تأمل المثال جيداً وحاول بهدوء!',
        skillTag: lessonTitle,
        pairs: [
          { id: 'cp1', left: vocabWord, right: vocabMeaning },
          { id: 'cp2', left: quizQuestion, right: quizCorrect },
        ],
        multipleChoiceItems: [
          {
            id: 'cmc1',
            prompt: quizQuestion,
            audioPrompt: quizQuestion,
            options: [quizCorrect, quizWrong1, quizWrong2],
            correctOption: quizCorrect,
            hint: vocabMeaning,
          },
        ],
        tracingGlyph: {
          glyph: tracingGlyphChar || 'أ',
          wordExample: vocabWord,
          wordMeaning: vocabMeaning,
          directionHint: 'تتبّع الحرف على السطر بوضوح',
        },
        countingChallenge: {
          itemLabel: 'نجمة تعليمية',
          itemSymbol: '⭐',
          targetCount: 5,
          options: [3, 4, 5, 6],
        },
        wordBuilding: {
          targetWord: vocabWord,
          meaning: vocabMeaning,
          visual: '✨',
          syllables: [vocabWord.slice(0, 2) || 'با', vocabWord.slice(2) || 'با'],
          distractors: ['فو', 'مي'],
        },
        orderingItems: {
          prompt: 'رتّب خطوات الدرس بالترتيب الصحيح:',
          correctSequence: [
            { id: 'co1', label: `١. ${vocabWord}` },
            { id: 'co2', label: `٢. ${vocabMeaning}` },
            { id: 'co3', label: `٣. ${quizCorrect}` },
          ],
        },
        classification: {
          buckets: [
            { id: 'b1', label: 'إجابة صحيحة ✅' },
            { id: 'b2', label: 'خيار آخر 🔄' },
          ],
          items: [
            { id: 'ci1', label: quizCorrect, bucketId: 'b1' },
            { id: 'ci2', label: quizWrong1, bucketId: 'b2' },
          ],
        },
        puzzleGrid: {
          title: lessonTitle,
          gridSize: 2,
          tiles: [
            { id: 'pt1', order: 1, label: '١. اكتشف', color: '#0284C7' },
            { id: 'pt2', order: 2, label: '٢. تعلم', color: '#10B981' },
            { id: 'pt3', order: 3, label: '٣. العب', color: '#F59E0B' },
            { id: 'pt4', order: 4, label: '٤. تفوق', color: '#8B5CF6' },
          ],
        },
        storyNodes: [
          {
            id: 'sn1',
            speaker: 'المرشد فصيح',
            sceneVisual: '🦜📖',
            narrative: explanationText,
            question: quizQuestion,
            choices: [
              { label: quizCorrect, isCorrect: true, feedback: 'أحسنت الاختيار!' },
              { label: quizWrong1, isCorrect: false, feedback: 'جرّب الخيار الصحيح الآخر!' },
            ],
          },
        ],
      },
      quiz: makeQuiz(id, lessonTitle, [
        {
          question: quizQuestion,
          options: [quizCorrect, quizWrong1, quizWrong2],
          correctAnswer: quizCorrect,
          hint: vocabMeaning,
        },
      ]),
    });

    return {
      ...baseLesson,
      isPublished,
    };
  };

  const isCloudAdmin = user?.email === BOOTSTRAPPED_ADMIN_EMAIL;
  const totalLessonsCount = subjects.reduce(
    (acc, s) => acc + s.units.reduce((uAcc, u) => uAcc + u.lessons.length, 0),
    0
  );

  return (
    <div dir="rtl" className="min-h-screen w-full bg-slate-50 text-slate-900 pb-24">
      <header className="bg-slate-900 text-white border-b-4 border-amber-400">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-slate-800 hover:bg-slate-700 px-4 py-2 text-sm font-extrabold cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
              <span>العودة للعالم ثلاثي الأبعاد</span>
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-amber-300">
                لوحة إدارة المحتوى التعليمي والمناهج (CMS)
              </h1>
              <p className="text-xs text-slate-300">
                إضافة وتعديل المواد والوحدات والدروس والألعاب الـ 12 وإصدارات المنهج دون تعديل الكود
              </p>
            </div>
          </div>

          <span className="rounded-xl bg-slate-800 border border-slate-700 px-3 py-1.5 text-xs font-bold text-sky-300">
            {isCloudAdmin
              ? `مشرف سحابي معتمد (${user?.email})`
              : 'وضع التحرير والمعاينة الفورية (محفوظ محلياً)'}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
        {saveBanner && (
          <div className="rounded-2xl bg-emerald-600 text-white px-4 py-3 text-sm font-extrabold flex items-center gap-2 shadow">
            <CheckCircle2 className="h-5 w-5" />
            <span>{saveBanner}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <nav className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => setTab('lessons')}
            className={`min-h-12 rounded-2xl px-4 py-2.5 text-sm font-extrabold flex items-center justify-center gap-2 border-2 cursor-pointer ${
              tab === 'lessons'
                ? 'bg-slate-900 text-amber-300 border-slate-900'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            <BookPlus className="h-4 w-4" />
            <span>محرر الدروس والألعاب</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('subjects')}
            className={`min-h-12 rounded-2xl px-4 py-2.5 text-sm font-extrabold flex items-center justify-center gap-2 border-2 cursor-pointer ${
              tab === 'subjects'
                ? 'bg-slate-900 text-amber-300 border-slate-900'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            <FolderPlus className="h-4 w-4" />
            <span>إدارة المواد والعوالم</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('versions')}
            className={`min-h-12 rounded-2xl px-4 py-2.5 text-sm font-extrabold flex items-center justify-center gap-2 border-2 cursor-pointer ${
              tab === 'versions'
                ? 'bg-slate-900 text-amber-300 border-slate-900'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            <GitBranch className="h-4 w-4" />
            <span>إصدارات المنهج</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('stats')}
            className={`min-h-12 rounded-2xl px-4 py-2.5 text-sm font-extrabold flex items-center justify-center gap-2 border-2 cursor-pointer ${
              tab === 'stats'
                ? 'bg-slate-900 text-amber-300 border-slate-900'
                : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>الإحصائيات والتغطية</span>
          </button>
        </nav>

        {/* TAB 1: VISUAL LESSON & 12-GAME BUILDER */}
        {tab === 'lessons' && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-3xl bg-white border-2 border-slate-200 p-6 space-y-4 shadow-sm">
              <h2 className="text-lg font-extrabold text-slate-900">
                إنشاء أو تعديل درس تفاعلي متكامل (دون كود)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-extrabold text-slate-600 mb-1">
                    المادة الدراسية:
                  </label>
                  <select
                    value={targetSubjectId}
                    onChange={(e) => setTargetSubjectId(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-sm font-bold"
                  >
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-600 mb-1">
                    الوحدة / الفصل:
                  </label>
                  <select
                    value={targetUnitId}
                    onChange={(e) => setTargetUnitId(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-sm font-bold"
                  >
                    {selectedSubject?.units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-600 mb-1">
                    عنوان الدرس:
                  </label>
                  <input
                    type="text"
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-600 mb-1">
                    وصف / هدف الدرس:
                  </label>
                  <input
                    type="text"
                    value={lessonSubtitle}
                    onChange={(e) => setLessonSubtitle(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-600 mb-1">
                    رقم صفحة ملف PDF:
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={pdfPage}
                    onChange={(e) => setPdfPage(Number(e.target.value))}
                    className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-sm font-bold tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-600 mb-1">
                    رقم صفحة الكتاب المطبوع:
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={bookPage}
                    onChange={(e) => setBookPage(Number(e.target.value))}
                    className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-sm font-bold tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-600 mb-1">
                  نص الشرح الصوتي المبسط للشخصية المرافقة:
                </label>
                <textarea
                  rows={2}
                  value={explanationText}
                  onChange={(e) => setExplanationText(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 border border-slate-300 p-3 text-sm font-bold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-slate-600 mb-1">
                    الكلمة المفتاحية:
                  </label>
                  <input
                    type="text"
                    value={vocabWord}
                    onChange={(e) => setVocabWord(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-sm font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-extrabold text-slate-600 mb-1">
                    معنى الكلمة للطفل:
                  </label>
                  <input
                    type="text"
                    value={vocabMeaning}
                    onChange={(e) => setVocabMeaning(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-sm font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-extrabold text-slate-600 mb-1">
                    اختر نمط اللعبة التعليمية (من المحرك ذي الـ 12 نمطاً):
                  </label>
                  <select
                    value={gameType}
                    onChange={(e) => setGameType(e.target.value as GameType)}
                    className="w-full rounded-xl bg-amber-50 border border-amber-300 px-3 py-2.5 text-sm font-extrabold"
                  >
                    {GAME_TYPE_LABELS.map((g) => (
                      <option key={g.type} value={g.type}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-600 mb-1">
                    الحرف/الرمز للتتبع:
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={tracingGlyphChar}
                    onChange={(e) => setTracingGlyphChar(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2.5 text-sm font-extrabold text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-extrabold text-slate-600 mb-1">
                    سؤال التقييم القصير:
                  </label>
                  <input
                    type="text"
                    value={quizQuestion}
                    onChange={(e) => setQuizQuestion(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-emerald-700 mb-1">
                    الإجابة الصحيحة:
                  </label>
                  <input
                    type="text"
                    value={quizCorrect}
                    onChange={(e) => setQuizCorrect(e.target.value)}
                    className="w-full rounded-xl bg-emerald-50 border border-emerald-300 px-3 py-2 text-sm font-bold"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-extrabold text-slate-600 mb-1">
                      بديل خاطئ ١:
                    </label>
                    <input
                      type="text"
                      value={quizWrong1}
                      onChange={(e) => setQuizWrong1(e.target.value)}
                      className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-slate-600 mb-1">
                      بديل خاطئ ٢:
                    </label>
                    <input
                      type="text"
                      value={quizWrong2}
                      onChange={(e) => setQuizWrong2(e.target.value)}
                      className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3 py-2 text-sm font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
                <label className="inline-flex items-center gap-2 text-sm font-extrabold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <span>نشر الدرس فوراً في عالم الطفل (إلغاء التحديد يحفظه كمسودة)</span>
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedSubject) return;
                      const draft = constructLessonObject();
                      onPreviewLesson(selectedSubject, draft);
                    }}
                    className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold px-4 py-2 text-xs sm:text-sm cursor-pointer"
                  >
                    <Eye className="h-4 w-4" />
                    <span>معاينة الدرس قبل النشر</span>
                  </button>

                  <button
                    type="button"
                    onClick={async () => {
                      const built = constructLessonObject();
                      setLessonId(built.id);
                      await onSaveLesson(built);
                      notifySaved(`تم حفظ الدرس «${built.title}» بنجاح!`);
                    }}
                    className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-5 py-2 text-xs sm:text-sm shadow cursor-pointer"
                  >
                    <Save className="h-4 w-4" />
                    <span>حفظ ونشر الدرس</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Existing Lessons in Selected Subject for Quick Edit / Preview / Unpublish */}
            <div className="rounded-3xl bg-white border-2 border-slate-200 p-5 space-y-3 max-h-[75vh] overflow-y-auto">
              <h3 className="text-base font-extrabold text-slate-900">
                دروس {selectedSubject?.name} الحالية
              </h3>
              {selectedSubject?.units.flatMap((u) => u.lessons).map((l) => {
                const isCustom = l.id.startsWith('custom-');
                return (
                  <div
                    key={l.id}
                    className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">{l.title}</p>
                        <p className="text-[11px] font-bold text-slate-500 tabular-nums">
                          ص الكتاب {l.bookPage} • لعبة: {l.game.type} •{' '}
                          {l.isPublished === false ? 'مسودة مخفية' : 'منشور'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPreviewLesson(selectedSubject, l)}
                        className="rounded-xl bg-sky-600 text-white px-3 py-1.5 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Play className="h-3 w-3 fill-white" />
                        <span>معاينة</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setLessonId(l.id);
                          setLessonTitle(l.title);
                          setLessonSubtitle(l.subtitle);
                          setPdfPage(l.pdfPage);
                          setBookPage(l.bookPage);
                          setExplanationText(l.explanation.paragraphs.join(' '));
                          setGameType(l.game.type);
                          setGameTitle(l.game.title);
                          setIsPublished(l.isPublished !== false);
                        }}
                        className="rounded-xl bg-amber-100 text-amber-950 px-3 py-1.5 text-xs font-extrabold cursor-pointer"
                      >
                        تحرير في النموذج
                      </button>

                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => void onDeleteLesson(l.id)}
                          className="rounded-xl bg-rose-100 text-rose-700 p-1.5 cursor-pointer"
                          title="حذف الدرس المخصص"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 2: MANAGE SUBJECT WORLDS */}
        {tab === 'subjects' && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newSubjName.trim()) return;
                const id = `custom-subj-${Date.now()}`;
                const created: SubjectWorld = {
                  id,
                  order: subjects.length + 1,
                  name: newSubjName.trim(),
                  officialBookTitle: newSubjName.trim(),
                  editionYear: '2026 — إصدار مخصص',
                  worldName: newSubjWorld.trim() || `جزيرة ${newSubjName.trim()}`,
                  worldThemeDescription: 'عالم تعليمي إضافي أُنشئ عبر لوحة إدارة المحتوى.',
                  helperCharacter: {
                    id: 'custom_helper',
                    name: newSubjHelper.trim() || 'المرشد الأمين',
                    roleTitle: 'مرافق المادة التعليمية',
                    greeting: `أهلاً بك في عالم ${newSubjName.trim()}!`,
                    primaryColor: newSubjColor,
                  },
                  accentHex: newSubjColor,
                  secondaryHex: '#E0F2FE',
                  pdfPath: subjects[0]?.pdfPath || '',
                  totalPdfPages: subjects[0]?.totalPdfPages || 26,
                  bookPageOffset: 0,
                  isPublished: true,
                  versionTag: '2026.1',
                  units: [
                    {
                      id: `${id}-u1`,
                      subjectId: id,
                      order: 1,
                      title: 'الوحدة الأولى',
                      description: 'وحدة تعليمية مخصصة قابلة لإضافة الدروس',
                      pdfStartPage: 1,
                      bookStartPage: 1,
                      lessons: [],
                    },
                  ],
                };
                await onSaveSubject(created);
                setNewSubjName('');
                setNewSubjWorld('');
                notifySaved(`تمت إضافة جزيرة المادة «${created.name}» إلى خريطة العالم!`);
              }}
              className="rounded-3xl bg-white border-2 border-slate-200 p-6 space-y-4"
            >
              <h2 className="text-lg font-extrabold text-slate-900">
                إضافة عالم مادة تعليمية جديدة إلى الخريطة ثلاثية الأبعاد
              </h2>
              <div>
                <label className="block text-xs font-extrabold text-slate-600 mb-1">
                  اسم المادة:
                </label>
                <input
                  type="text"
                  value={newSubjName}
                  onChange={(e) => setNewSubjName(e.target.value)}
                  placeholder="مثال: التربية الفنية والمهارات"
                  className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-600 mb-1">
                  اسم الجزيرة الكرتونية:
                </label>
                <input
                  type="text"
                  value={newSubjWorld}
                  onChange={(e) => setNewSubjWorld(e.target.value)}
                  placeholder="مثال: جزيرة الألوان والإبداع"
                  className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-sm font-bold"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-slate-600 mb-1">
                    اسم الشخصية المساعدة:
                  </label>
                  <input
                    type="text"
                    value={newSubjHelper}
                    onChange={(e) => setNewSubjHelper(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-600 mb-1">
                    لون الجزيرة المميز:
                  </label>
                  <input
                    type="color"
                    value={newSubjColor}
                    onChange={(e) => setNewSubjColor(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-300 cursor-pointer"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="min-h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-6 py-2.5 text-sm cursor-pointer"
              >
                إضافة العالم الجديد
              </button>
            </form>

            <div className="rounded-3xl bg-white border-2 border-slate-200 p-6 space-y-3">
              <h3 className="text-lg font-extrabold text-slate-900">
                العوالم التعليمية المسجلة ({subjects.length})
              </h3>
              {subjects.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-extrabold text-slate-900">
                      {s.name} — <span className="text-sky-700">{s.worldName}</span>
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {s.officialBookTitle} • {s.totalPdfPages} صفحة PDF
                    </p>
                  </div>
                  {s.id.startsWith('custom-subj-') && (
                    <button
                      type="button"
                      onClick={() => void onDeleteSubject(s.id)}
                      className="rounded-xl bg-rose-100 text-rose-700 p-2 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: CURRICULUM VERSIONING */}
        {tab === 'versions' && (
          <section className="rounded-3xl bg-white border-2 border-slate-200 p-6 space-y-5">
            <h2 className="text-lg font-extrabold text-slate-900">
              إدارة إصدارات المنهج السنوية (إضافة طبعات جديدة دون إعادة بناء التطبيق)
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const snap: CurriculumVersionSnapshot = {
                  id: `ver-${Date.now()}`,
                  versionTag: versionTagInput.trim() || '2026.2',
                  createdAtIso: new Date().toISOString(),
                  notes: versionNotesInput.trim(),
                  subjectCount: subjects.length,
                  lessonCount: totalLessonsCount,
                };
                await saveCurriculumVersion(snap);
                const list = await getCurriculumVersions();
                setVersions(list);
                notifySaved(`تم توثيق وحفظ إصدار المنهج (${snap.versionTag}) بنجاح!`);
              }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-extrabold text-slate-600 mb-1">
                  رقم إصدار المنهج:
                </label>
                <input
                  type="text"
                  value={versionTagInput}
                  onChange={(e) => setVersionTagInput(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-sm font-bold font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-600 mb-1">
                  ملاحظات التحديث المنهجي:
                </label>
                <input
                  type="text"
                  value={versionNotesInput}
                  onChange={(e) => setVersionNotesInput(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-sm font-bold"
                />
              </div>
              <button
                type="submit"
                className="min-h-11 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-extrabold px-5 py-2.5 text-sm cursor-pointer"
              >
                حفظ لقطة إصدار جديدة
              </button>
            </form>

            <div className="space-y-2.5 pt-2">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between">
                <div>
                  <span className="font-mono font-extrabold text-emerald-900">v2026.1 (الإصدار المرجعي الرسمي)</span>
                  <p className="text-xs font-bold text-emerald-800 mt-0.5">
                    مناهج الصف الأول الابتدائي العراقي المرفقة (6 كتب رسمية موثقة الصفحات)
                  </p>
                </div>
                <span className="text-xs font-extrabold text-emerald-700">نشط</span>
              </div>

              {versions.map((v) => (
                <div
                  key={v.id}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between"
                >
                  <div>
                    <span className="font-mono font-extrabold text-slate-900">v{v.versionTag}</span>
                    <p className="text-xs text-slate-600 mt-0.5">{v.notes}</p>
                  </div>
                  <span className="text-xs font-bold text-slate-500 tabular-nums">
                    {v.subjectCount} مواد • {v.lessonCount} درساً
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: PLATFORM & CURRICULUM COVERAGE STATS */}
        {tab === 'stats' && (
          <section className="rounded-3xl bg-white border-2 border-slate-200 p-6 space-y-5">
            <h2 className="text-lg font-extrabold text-slate-900">
              تقرير فحص وتغطية الكتب المدرسية الرسمية المرفقة
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4">
                <span className="text-xs font-bold text-sky-800">إجمالي العوالم الدراسية</span>
                <p className="text-3xl font-extrabold text-slate-900 tabular-nums mt-1">
                  {subjects.length}
                </p>
              </div>
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
                <span className="text-xs font-bold text-amber-900">إجمالي الدروس التفاعلية</span>
                <p className="text-3xl font-extrabold text-slate-900 tabular-nums mt-1">
                  {totalLessonsCount}
                </p>
              </div>
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
                <span className="text-xs font-bold text-emerald-900">سجلات التقدم النشطة</span>
                <p className="text-3xl font-extrabold text-slate-900 tabular-nums mt-1">
                  {Object.keys(progressMap).length}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-sm border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-slate-600">
                    <th className="py-2.5 px-3">المادة</th>
                    <th className="py-2.5 px-3">الكتاب الرسمي</th>
                    <th className="py-2.5 px-3">صفحات PDF</th>
                    <th className="py-2.5 px-3">عدد الوحدات</th>
                    <th className="py-2.5 px-3">حالة التوثيق</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((s) => (
                    <tr key={s.id} className="border-b border-slate-100">
                      <td className="py-3 px-3 font-extrabold">{s.name}</td>
                      <td className="py-3 px-3 text-slate-600">{s.officialBookTitle}</td>
                      <td className="py-3 px-3 font-mono font-bold tabular-nums">
                        {s.totalPdfPages}
                      </td>
                      <td className="py-3 px-3 font-bold tabular-nums">{s.units.length}</td>
                      <td className="py-3 px-3 text-xs font-bold">
                        {s.coverageNote ? (
                          <span className="text-amber-700">
                            مكتمل للملف المرفق (الوحدة الأولى — 26 صفحة PDF)
                          </span>
                        ) : (
                          <span className="text-emerald-700">مكتمل لجميع فصول الكتاب</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
