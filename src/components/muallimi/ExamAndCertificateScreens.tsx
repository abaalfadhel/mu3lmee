import { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  Award,
  Backpack,
  BookOpen,
  Calculator,
  CheckCircle2,
  FlaskConical,
  HeartHandshake,
  Landmark,
  Moon,
  Printer,
  QrCode,
  RotateCcw,
  Star,
  Trophy,
  Volume2,
} from 'lucide-react';
import {
  ANNUAL_EXAM_QUESTIONS,
  MUALLIMI_ASSETS,
  type MuallimiScreenId,
  type MuallimiStudent,
  type SubjectKey,
} from '../../data/muallimiData';
import { audioService } from '../../services/audioService';
import { HoopoeAvatar, MuallimiBrandMark } from './MuallimiShared';

/* ============================================================================
 * SCREEN 17: الامتحان السنوي — امتحان الجزيرة (Image 6)
 * Golden Palace Gate Intro -> Playable 6-Island Grand Exam -> Certificate Unlock
 * ============================================================================ */
export function AnnualExamScreen({
  student,
  onPassExam,
  onNavigate,
  onOpenBackpack,
}: {
  student: MuallimiStudent;
  onPassExam: (score: number, total: number) => void;
  onNavigate: (screen: MuallimiScreenId) => void;
  onOpenBackpack: () => void;
}) {
  const [stage, setStage] = useState<'gate' | 'quiz' | 'result'>('gate');
  const [qIdx, setQIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const currentQ = ANNUAL_EXAM_QUESTIONS[qIdx];

  const startExam = () => {
    audioService.playSfx('portal');
    void audioService.speak('أهلاً بك في الامتحان السنوي! أنت مستعد يا بطل، هيا نبدأ!');
    setStage('quiz');
    setQIdx(0);
    setCorrectCount(0);
    setSelectedIdx(null);
    setFeedback(null);
  };

  const handleChoose = (optIdx: number, isCorrect: boolean) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(optIdx);

    const nextScore = isCorrect ? correctCount + 1 : correctCount;
    if (isCorrect) {
      setCorrectCount(nextScore);
      audioService.playSfx('celebrate');
      setFeedback('إجابة ممتازة يا بطل!');
    } else {
      audioService.playSfx('hint');
      setFeedback('لا بأس يا بطل، نكمل السؤال التالي بكل حماس!');
    }

    window.setTimeout(() => {
      if (qIdx + 1 < ANNUAL_EXAM_QUESTIONS.length) {
        setQIdx((i) => i + 1);
        setSelectedIdx(null);
        setFeedback(null);
      } else {
        onPassExam(nextScore, ANNUAL_EXAM_QUESTIONS.length);
        setStage('result');
        try {
          void confetti({
            particleCount: 110,
            spread: 85,
            origin: { y: 0.55 },
            colors: ['#FFC23C', '#14B8A6', '#F97316', '#38BDF8'],
          });
        } catch {
          // Ignore
        }
        void audioService.speak(
          `ألف مبروك يا ${student.name}! لقد أنهيت امتحان الجزيرة السنوي بنجاح واستحققت شهادة التقدير!`
        );
      }
    }, 950);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#9EC2EC] via-[#FDEBD0] to-[#B7D689] flex flex-col">
      {/* Top Bar */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              audioService.playSfx('click');
              onNavigate('world-map');
            }}
            className="h-11 px-4 rounded-2xl bg-[#FFFDF7] border-2 border-[#E7CFA2] text-[#173654] font-bold text-sm flex items-center gap-1.5 shadow-sm hover:bg-[#FFF4D6] cursor-pointer whitespace-nowrap"
          >
            <ArrowRight className="w-4 h-4" />
            <span>عالم الألعاب</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioService.playSfx('click');
              onOpenBackpack();
            }}
            className="h-11 px-4 rounded-2xl btn-muallimi-wood text-sm font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Backpack className="w-4 h-4" />
            <span>حقيبة الأبطال</span>
          </button>
        </div>

        <div className="px-6 py-2 rounded-2xl bg-[#FFFDF7] border-2 border-[#E7CFA2] shadow-md text-center">
          <div className="text-lg sm:text-xl font-black text-[#173654]">
            الامتحان السنوي — امتحان الجزيرة
          </div>
        </div>

        <div className="h-11 px-4 rounded-2xl bg-[#FFFDF7] border-2 border-[#E7CFA2] shadow-sm flex items-center gap-1.5">
          <Star className="w-5 h-5 fill-[#F59E0B] text-[#D97706]" />
          <span className="font-mono font-black text-base text-[#173654] tabular-nums">
            {student.stars}
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pb-10 pt-2 flex flex-col items-center justify-center">
        {stage === 'gate' && (
          <div className="w-full space-y-5">
            {/* Golden Palace Gate Artwork (Image 6) with Clickable Gate */}
            <div className="relative w-full aspect-[16/9] rounded-[2.25rem] overflow-hidden border-[5px] border-white shadow-[0_24px_60px_rgba(71,39,10,0.28)] bg-[#F7E4C4] select-none">
              <img
                src={MUALLIMI_ASSETS['annual-exam']}
                alt="بوابة الامتحان السنوي - امتحان الجزيرة"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {/* Clickable golden palace archway */}
              <button
                type="button"
                onClick={startExam}
                aria-label="دخول بوابة امتحان الجزيرة"
                className="group absolute top-[32%] left-[37%] w-[26%] h-[42%] rounded-t-full bg-transparent hover:bg-amber-200/25 focus-visible:ring-4 focus-visible:ring-amber-300 transition-colors cursor-pointer flex items-center justify-center"
              >
                <span className="opacity-0 group-hover:opacity-100 px-5 py-2.5 rounded-2xl btn-muallimi-orange font-black text-base shadow-xl whitespace-nowrap">
                  ادخل الامتحان الآن 🏆
                </span>
              </button>
            </div>

            <div className="parchment-card rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <HoopoeAvatar size="md" variant="welcome" />
                <div>
                  <h2 className="text-xl font-black text-[#173654]">
                    أنت مستعد يا {student.name}!
                  </h2>
                  <p className="text-sm font-semibold text-[#5E4B35]">
                    6 أسئلة ممتعة من الجزر التعليمية الست — أجب عنها لتحصل فوراً على شهادة تقدير مُعلمي!
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto shrink-0">
                <button
                  type="button"
                  onClick={startExam}
                  className="flex-1 sm:flex-none py-3.5 px-7 rounded-2xl btn-muallimi-orange font-black text-lg flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Trophy className="w-5 h-5" />
                  <span>هيا نبدأ الامتحان!</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('certificate')}
                  className="py-3.5 px-5 rounded-2xl btn-muallimi-teal font-bold text-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Award className="w-4 h-4" />
                  <span>الشهادة</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {stage === 'quiz' && (
          <div className="parchment-card rounded-[2rem] max-w-2xl w-full p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3 mb-5">
              <span className="text-sm font-black text-[#0F8A7F]">
                {currentQ.islandNameAr}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-sm text-[#6B5439] tabular-nums">
                  السؤال {qIdx + 1} من {ANNUAL_EXAM_QUESTIONS.length}
                </span>
                <button
                  type="button"
                  onClick={() => void audioService.speak(currentQ.questionAr)}
                  className="w-10 h-10 rounded-xl btn-muallimi-orange flex items-center justify-center cursor-pointer"
                  aria-label="استمع للسؤال"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-3 rounded-full bg-[#EFE2C6] overflow-hidden mb-6">
              <div
                style={{
                  width: `${((qIdx + 1) / ANNUAL_EXAM_QUESTIONS.length) * 100}%`,
                }}
                className="h-full bg-gradient-to-l from-[#14A396] to-[#F59E0B] transition-all duration-300"
              />
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-[#173654] leading-snug mb-6 text-center">
              {currentQ.questionAr}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {currentQ.options.map((opt, idx) => {
                const picked = selectedIdx === idx;
                const stateClass =
                  selectedIdx === null
                    ? 'bg-white border-[#E7CFA2] hover:border-[#F59E0B] hover:bg-[#FFF9EB]'
                    : opt.isCorrect
                      ? 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]'
                      : picked
                        ? 'bg-rose-50 border-rose-400 text-rose-900'
                        : 'bg-white/60 border-[#E7CFA2] opacity-60';

                return (
                  <button
                    key={opt.label}
                    type="button"
                    disabled={selectedIdx !== null}
                    onClick={() => handleChoose(idx, opt.isCorrect)}
                    className={`rounded-2xl border-[3px] p-5 transition-all flex flex-col items-center gap-2 cursor-pointer ${stateClass}`}
                  >
                    <span className="text-4xl">{opt.emoji}</span>
                    <span className="text-lg font-black">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div className="mt-5 p-3.5 rounded-2xl bg-[#FFF4D6] border border-[#F0D18D] text-center font-black text-[#173654]">
                {feedback}
              </div>
            )}
          </div>
        )}

        {stage === 'result' && (
          <div className="parchment-card rounded-[2.25rem] max-w-lg w-full p-7 sm:p-9 text-center">
            <div className="flex justify-center mb-4">
              <HoopoeAvatar size="lg" variant="graduate" className="border-4 border-[#FFC23C]" />
            </div>

            <div className="flex items-center justify-center gap-2 mb-3">
              {[1, 2, 3].map((i) => (
                <Star
                  key={i}
                  className="w-11 h-11 fill-[#F59E0B] text-[#B45309]"
                />
              ))}
            </div>

            <h2 className="text-3xl font-black text-[#173654]">
              ألف مبروك يا {student.name}!
            </h2>
            <p className="mt-2 text-base font-bold text-[#5E4B35]">
              اجتزت الامتحان السنوي بنتيجة{' '}
              <span className="font-mono font-black text-[#0F8A7F] tabular-nums">
                {correctCount}/{ANNUAL_EXAM_QUESTIONS.length}
              </span>{' '}
              واستحققت شهادة التقدير الرسمية من منصة مُعلمي!
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  audioService.playSfx('celebrate');
                  onNavigate('certificate');
                }}
                className="w-full py-4 px-6 rounded-2xl btn-muallimi-orange font-black text-xl flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <Award className="w-6 h-6" />
                <span>استلم شهادة التقدير الآن!</span>
              </button>

              <button
                type="button"
                onClick={startExam}
                className="w-full py-3 px-5 rounded-2xl bg-[#FFF4D6] border-2 border-[#E7CFA2] text-[#173654] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#FCE8B8] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>إعادة الامتحان السنوي</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

/* ============================================================================
 * SCREEN 18: شهادة تقدير مُعلمي (Image 11)
 * Exact ornate teal/gold geometric certificate with live student name & Print/PDF button
 * ============================================================================ */
const CERT_SUBJECT_ROWS: Array<{
  key: SubjectKey;
  titleAr: string;
  color: string;
  icon: typeof BookOpen;
}> = [
  { key: 'arabic', titleAr: 'اللغة العربية (شجرة الحروف)', color: '#149A8E', icon: BookOpen },
  { key: 'math', titleAr: 'الرياضيات (مصنع الأرقام)', color: '#F59E0B', icon: Calculator },
  { key: 'islamic', titleAr: 'التربية الإسلامية (حديقة المسجد)', color: '#22A858', icon: Moon },
  { key: 'science', titleAr: 'العلوم (مختبر البركان)', color: '#2E7CC6', icon: FlaskConical },
  { key: 'english', titleAr: 'اللغة الإنجليزية (منارة الميناء)', color: '#E05247', icon: Landmark },
  { key: 'ethics', titleAr: 'الأخلاق والقيم (قرية الأخلاق)', color: '#D49A3A', icon: HeartHandshake },
];

export function CertificateScreen({
  student,
  onNavigate,
}: {
  student: MuallimiStudent;
  onNavigate: (screen: MuallimiScreenId) => void;
}) {
  const [displayName, setDisplayName] = useState(`${student.name} — الصف الأول الابتدائي`);

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#FAF2DF] via-[#FFFBF0] to-[#F3E5C4] py-6 px-4 pb-16">
      {/* Top Action Bar (hidden when printing) */}
      <div className="no-print max-w-4xl mx-auto mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            audioService.playSfx('click');
            onNavigate('world-map');
          }}
          className="h-11 px-4 rounded-2xl bg-[#FFFDF7] border-2 border-[#E7CFA2] text-[#173654] font-bold text-sm flex items-center gap-1.5 shadow-sm hover:bg-[#FFF4D6] cursor-pointer whitespace-nowrap"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة لعالم الألعاب</span>
        </button>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => onNavigate('parent-dashboard')}
            className="h-11 px-4 rounded-2xl bg-white border-2 border-[#E7CFA2] text-[#173654] font-bold text-sm hover:bg-[#FFF4D6] cursor-pointer whitespace-nowrap"
          >
            لوحة ولي الأمر
          </button>
          <button
            type="button"
            onClick={() => {
              audioService.playSfx('celebrate');
              window.print();
            }}
            className="h-11 px-5 rounded-2xl btn-muallimi-teal font-black text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة / حفظ الشهادة</span>
          </button>
        </div>
      </div>

      {/* Ornate Islamic Geometric Certificate Sheet matching Image 11 */}
      <div className="print-certificate-sheet max-w-3xl mx-auto rounded-[2rem] bg-[#FFFDF7] p-3 sm:p-5 shadow-[0_24px_60px_rgba(23,54,84,0.18)] border-[6px] border-[#118C81] relative">
        {/* Inner Golden Ornamental Frame */}
        <div className="rounded-[1.5rem] border-[4px] border-[#DFB15B] bg-[#FFFDF7] p-5 sm:p-9 relative overflow-hidden">
          {/* Top Geometric Corner Accents */}
          <div className="absolute top-0 inset-x-0 h-3 bg-gradient-to-l from-[#118C81] via-[#F59E0B] to-[#173654]" />
          <div className="absolute bottom-0 inset-x-0 h-3 bg-gradient-to-l from-[#173654] via-[#F59E0B] to-[#118C81]" />

          {/* Header Crest */}
          <div className="text-center pt-3">
            <MuallimiBrandMark compact />

            <h1 className="mt-3 text-4xl sm:text-5xl font-black text-[#173654] tracking-wide">
              شَهَادَةُ تَقْدِير
            </h1>
            <p className="mt-2.5 text-base sm:text-lg font-bold text-[#3B4E62]">
              بكل فخر واعتزاز، تمنح منصة مُعلمي هذه الشهادة لـ:
            </p>
          </div>

          {/* Student Name Calligraphy Banner */}
          <div className="my-5 px-5 py-3.5 rounded-2xl border-2 border-[#DFB15B] bg-[#FFF9EB] flex flex-col sm:flex-row items-center justify-center gap-3">
            <span className="text-lg font-black text-[#173654] whitespace-nowrap">
              الطالب / الطالبة:
            </span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              aria-label="اسم الطالب في الشهادة"
              className="w-full sm:w-80 bg-transparent border-b-2 border-dashed border-[#C79A45] text-center text-xl sm:text-2xl font-black text-[#0F7B71] focus:outline-none focus:border-[#118C81] py-0.5"
            />
          </div>

          <p className="text-center text-base sm:text-lg font-extrabold text-[#173654] mb-5">
            لإتمامه بنجاح المستوى الأول في منصة مُعلمي التعليمية
          </p>

          {/* 6-Subject Evaluation Table matching Image 11 */}
          <div className="rounded-2xl overflow-hidden border-2 border-[#173654]/25 mb-7">
            <div className="grid grid-cols-12 bg-[#169B8E] text-white font-black text-sm sm:text-base py-3 px-4">
              <div className="col-span-8 text-right">المادة الدراسية</div>
              <div className="col-span-4 text-center">التقدير</div>
            </div>

            <div className="divide-y divide-[#E7D8BA] bg-white">
              {CERT_SUBJECT_ROWS.map((row) => {
                const Icon = row.icon;
                const earnedStars = student.subjectStars[row.key] ?? 3;
                const ratingLabel =
                  earnedStars >= 3 ? 'ممتاز' : earnedStars === 2 ? 'جيد جداً' : 'جيد';
                return (
                  <div
                    key={row.key}
                    className="grid grid-cols-12 items-center py-2.5 px-4 text-sm sm:text-base"
                  >
                    <div className="col-span-8 flex items-center gap-3 font-extrabold text-[#173654]">
                      <span
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: row.color }}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span>{row.titleAr}</span>
                    </div>
                    <div className="col-span-4 flex items-center justify-center gap-2 font-black text-[#173654]">
                      <span>{ratingLabel}</span>
                      <span className="inline-flex items-center gap-0.5">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={`w-4 h-4 ${
                              n <= earnedStars
                                ? 'fill-[#F59E0B] text-[#D97706]'
                                : 'text-[#E5D6B8]'
                            }`}
                          />
                        ))}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Seals, Graduating Hoopoe, Signatures & Verification QR */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center pt-2">
            {/* Graduating Hoopoe + Gold Seal */}
            <div className="sm:col-span-4 flex items-center justify-center gap-3">
              <HoopoeAvatar size="lg" variant="graduate" />
              <div className="w-20 h-20 rounded-full bg-gradient-to-b from-[#FFE680] to-[#D69A24] border-4 border-[#FFF4C2] shadow-md flex flex-col items-center justify-center text-center text-[#5A3400] p-1">
                <CheckCircle2 className="w-5 h-5 mb-0.5" />
                <span className="text-[11px] font-black leading-tight">
                  ختم المنصة
                </span>
              </div>
            </div>

            {/* Signatures */}
            <div className="sm:col-span-5 grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="text-sm font-black text-[#173654] mb-4">
                  توقيع المعلم
                </div>
                <div className="border-b-2 border-[#173654]/40 pb-1 font-bold text-xs text-[#0F8A7F]">
                  أ. معلم الصف الأول
                </div>
              </div>
              <div>
                <div className="text-sm font-black text-[#173654] mb-4">
                  إدارة المنصة
                </div>
                <div className="border-b-2 border-[#173654]/40 pb-1 font-bold text-xs text-[#0F8A7F]">
                  منصة مُعلمي التعليمية
                </div>
              </div>
            </div>

            {/* QR Verification Block */}
            <div className="sm:col-span-3 flex flex-col items-center">
              <div className="p-2.5 rounded-xl bg-white border-2 border-[#173654]/20 shadow-sm">
                <QrCode className="w-14 h-14 text-[#173654]" />
              </div>
              <span className="mt-1 text-xs font-extrabold text-[#173654]">
                رمز التحقق · {student.accountCode}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
