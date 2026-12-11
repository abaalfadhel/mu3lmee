import { useEffect, useRef, useState } from 'react';
import {
  Award,
  Check,
  ChevronRight,
  GraduationCap,
  Hourglass,
  IdCard,
  KeyRound,
  LogOut,
  Mail,
  Pencil,
  Play,
  Plus,
  Rocket,
  Send,
  Settings,
  Smartphone,
  Star,
  UserPlus,
  X,
} from 'lucide-react';
import {
  MUALLIMI_ASSETS,
  WEEKLY_PROGRESS_DATA,
  type EnrollmentRequest,
  type MuallimiScreenId,
  type MuallimiStudent,
} from '../../data/muallimiData';
import { audioService } from '../../services/audioService';
import { HoopoeAvatar, MuallimiBrandMark } from './MuallimiShared';

import { ARCHIPELAGO_BACKDROP, ISLAND_SPRITES } from '../../data/muallimiData';

/* ============================================================================
 * SCREEN 1: Welcome / Full-Screen Interactive Archipelago Gateway — مُعلمي
 * Full-viewport sky-to-space backdrop with live floating clickable islands
 * ============================================================================ */
export function WelcomeScreen({
  onSelectStudent,
  onSelectParent,
  onQuickWorld,
  onJumpToScreen,
}: {
  onSelectStudent: () => void;
  onSelectParent: () => void;
  onQuickWorld: () => void;
  onJumpToScreen?: (screen: MuallimiScreenId) => void;
}) {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [hoveredIsland, setHoveredIsland] = useState<string | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 18;
    const ny = (e.clientY / window.innerHeight - 0.5) * 14;
    setParallax({ x: nx, y: ny });
  };

  const quickLaunch = (screen: MuallimiScreenId, spoken: string) => {
    audioService.playSfx('portal');
    void audioService.speak(spoken);
    if (onJumpToScreen) {
      onJumpToScreen(screen);
    } else {
      onQuickWorld();
    }
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between select-none bg-[#0D1635]"
    >
      {/* Edge-to-Edge Full-Screen Sky-to-Space Backdrop */}
      <div
        className="absolute inset-0 scale-105 transition-transform duration-300 ease-out pointer-events-none"
        style={{
          transform: `translate3d(${-parallax.x * 0.45}px, ${-parallax.y * 0.45}px, 0) scale(1.06)`,
        }}
      >
        <img
          src={ARCHIPELAGO_BACKDROP}
          alt="خلفية أرخبيل مُعلمي من الساحل إلى الفضاء"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        {/* Soft atmospheric legibility gradient without blocking the illustration */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#09112A]/45 via-[#0E2852]/20 to-[#0C2644]/55" />
      </div>

      {/* Live Twinkling Starlight Layer */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[
          { top: '9%', left: '16%', delay: '0s', size: 'w-2 h-2' },
          { top: '14%', left: '78%', delay: '0.7s', size: 'w-2.5 h-2.5' },
          { top: '22%', left: '46%', delay: '1.3s', size: 'w-1.5 h-1.5' },
          { top: '18%', left: '88%', delay: '0.4s', size: 'w-2 h-2' },
          { top: '7%', left: '62%', delay: '1.8s', size: 'w-2 h-2' },
          { top: '28%', left: '12%', delay: '1.1s', size: 'w-1.5 h-1.5' },
        ].map((star, idx) => (
          <span
            key={idx}
            style={{ top: star.top, left: star.left, animationDelay: star.delay }}
            className={`absolute ${star.size} rounded-full bg-amber-200 shadow-[0_0_12px_#FDE68A] animate-star-twinkle`}
          />
        ))}
      </div>

      {/* Floating Interactive Islands in the Live Full-Screen World */}
      <div className="absolute inset-0 pointer-events-none hidden md:block">
        {/* Top-left floating Annual Exam Castle */}
        <button
          type="button"
          onClick={() => quickLaunch('annual-exam', 'مرحباً بك في قلعة الامتحان السنوي!')}
          onMouseEnter={() => setHoveredIsland('exam')}
          onMouseLeave={() => setHoveredIsland(null)}
          style={{
            transform: `translate3d(${parallax.x * 0.7}px, ${parallax.y * 0.7}px, 0)`,
          }}
          className="pointer-events-auto group absolute top-[8%] left-[5%] w-44 lg:w-56 cursor-pointer transition-transform duration-300 hover:scale-110 focus-visible:outline-none"
          aria-label="دخول الامتحان السنوي"
        >
          <img
            src={ISLAND_SPRITES.annualExam}
            alt="جزيرة الامتحان السنوي"
            className="w-full h-auto drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)] animate-island-float"
          />
          {hoveredIsland === 'exam' && (
            <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-xl bg-[#173654]/95 border border-amber-300/70 text-amber-200 text-xs font-black whitespace-nowrap shadow-xl">
              قلعة الامتحان 🏆
            </span>
          )}
        </button>

        {/* Mid-left floating Letters Tree Island */}
        <button
          type="button"
          onClick={() => quickLaunch('qiraati-map', 'هيا نستكشف عالم الحروف في قراءتي!')}
          onMouseEnter={() => setHoveredIsland('letters')}
          onMouseLeave={() => setHoveredIsland(null)}
          style={{
            transform: `translate3d(${parallax.x * 0.9}px, ${parallax.y * 0.8}px, 0)`,
          }}
          className="pointer-events-auto group absolute bottom-[11%] left-[4%] w-52 lg:w-64 cursor-pointer transition-transform duration-300 hover:scale-110 focus-visible:outline-none"
          aria-label="دخول شجرة الحروف - قراءتي"
        >
          <img
            src={ISLAND_SPRITES.lettersTree}
            alt="شجرة الحروف"
            className="w-full h-auto drop-shadow-[0_20px_30px_rgba(0,0,0,0.42)] animate-island-float-alt"
          />
          {hoveredIsland === 'letters' && (
            <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-xl bg-[#15803D]/95 border border-emerald-200/70 text-white text-xs font-black whitespace-nowrap shadow-xl">
              عالم الحروف — 6 مراحل 🌳
            </span>
          )}
        </button>

        {/* Right Hero Floating Start Island with Hoopoe */}
        <button
          type="button"
          onClick={() => {
            audioService.playSfx('portal');
            void audioService.speak('مرحباً بك في جزيرة البداية! هيا نطير إلى خريطة الأرخبيل!');
            onQuickWorld();
          }}
          onMouseEnter={() => setHoveredIsland('start')}
          onMouseLeave={() => setHoveredIsland(null)}
          style={{
            transform: `translate3d(${-parallax.x * 0.85}px, ${parallax.y * 0.75}px, 0)`,
          }}
          className="pointer-events-auto group absolute bottom-[9%] right-[4%] w-56 lg:w-72 cursor-pointer transition-transform duration-300 hover:scale-105 focus-visible:outline-none"
          aria-label="دخول خريطة الأرخبيل من جزيرة البداية"
        >
          <img
            src={ISLAND_SPRITES.start}
            alt="جزيرة البداية مع الهدهد"
            className="w-full h-auto drop-shadow-[0_24px_34px_rgba(0,0,0,0.45)] animate-island-float"
          />
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-xl bg-[#EA580C]/95 border border-amber-200 text-white text-xs font-black whitespace-nowrap shadow-xl opacity-95 group-hover:scale-105 transition-transform">
            اضغط للطيران إلى الأرخبيل 🗺️
          </span>
        </button>

        {/* Top-right floating Numbers Observatory */}
        <button
          type="button"
          onClick={() => quickLaunch('number-factory', 'هيا نلعب في مرصد الأرقام!')}
          onMouseEnter={() => setHoveredIsland('math')}
          onMouseLeave={() => setHoveredIsland(null)}
          style={{
            transform: `translate3d(${-parallax.x * 0.65}px, ${-parallax.y * 0.65}px, 0)`,
          }}
          className="pointer-events-auto group absolute top-[9%] right-[6%] w-44 lg:w-56 cursor-pointer transition-transform duration-300 hover:scale-110 focus-visible:outline-none"
          aria-label="دخول مرصد الأرقام"
        >
          <img
            src={ISLAND_SPRITES.numbersObservatory}
            alt="مرصد الأرقام"
            className="w-full h-auto drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)] animate-island-float-alt"
          />
          {hoveredIsland === 'math' && (
            <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-xl bg-[#D97706]/95 border border-amber-200 text-white text-xs font-black whitespace-nowrap shadow-xl">
              مرصد الأرقام 🔭
            </span>
          )}
        </button>
      </div>

      {/* Top Minimal Header Bar */}
      <header className="relative z-20 w-full px-5 sm:px-8 pt-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-[#FFFDF7]/92 border-2 border-[#F5D693] shadow-lg flex items-center gap-2.5">
            <HoopoeAvatar size="sm" variant="welcome" />
            <span className="font-black text-xl text-[#173654]">مُعلمي</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            audioService.playSfx('portal');
            onQuickWorld();
          }}
          className="h-11 px-4 sm:px-5 rounded-2xl bg-[#FFFDF7]/92 hover:bg-white border-2 border-[#F5D693] text-[#173654] font-black text-xs sm:text-sm shadow-lg flex items-center gap-2 cursor-pointer transition-transform hover:scale-105"
        >
          <Play className="w-4 h-4 fill-[#EA580C] text-[#EA580C]" />
          <span>افتح خريطة الأرخبيل</span>
        </button>
      </header>

      {/* Center Interactive Hero Stage Floating Directly Over the Live Sky-to-Space World */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 py-8 text-center">
        {/* Mobile floating Start Island preview */}
        <button
          type="button"
          onClick={() => {
            audioService.playSfx('portal');
            onQuickWorld();
          }}
          className="md:hidden w-48 mb-3 cursor-pointer"
          aria-label="دخول جزيرة البداية"
        >
          <img
            src={ISLAND_SPRITES.start}
            alt="جزيرة البداية"
            className="w-full h-auto drop-shadow-[0_16px_24px_rgba(0,0,0,0.45)] animate-island-float"
          />
        </button>

        <div className="max-w-xl w-full flex flex-col items-center">
          <div className="mb-3">
            <MuallimiBrandMark />
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight drop-shadow-[0_6px_18px_rgba(9,17,42,0.72)] text-balance">
            أرخبيل التعلّم الذكي
          </h1>
          <p className="mt-3 text-base sm:text-lg font-bold text-[#F4F9FF] max-w-lg leading-relaxed drop-shadow-[0_2px_10px_rgba(9,17,42,0.85)]">
            حلّق مع الهدهد بين 8 جزر عائمة من ساحل البداية إلى الفضاء — تعلّم قراءتي، الأرقام، العلوم، الإسلامية، الأخلاق، واللغة الإنجليزية بتفاعل حقيقي!
          </p>

          {/* Primary Interactive Launch Controls */}
          <div className="mt-7 w-full max-w-md space-y-3.5">
            <button
              type="button"
              onClick={() => {
                audioService.playSfx('portal');
                void audioService.speak('مرحباً يا بطل! هيا ننطلق إلى خريطة الأرخبيل!');
                onQuickWorld();
              }}
              className="w-full py-4 px-6 rounded-2xl btn-muallimi-orange font-black text-xl sm:text-2xl flex items-center justify-center gap-3 cursor-pointer"
            >
              <Rocket className="w-7 h-7" />
              <span>ابدأ رحلة الأرخبيل الآن</span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  audioService.playSfx('click');
                  onSelectStudent();
                }}
                className="w-full py-3.5 px-5 rounded-2xl bg-[#FFFDF7]/95 hover:bg-white border-2 border-[#F5D693] text-[#173654] font-black text-base shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-transform hover:-translate-y-0.5"
              >
                <GraduationCap className="w-5 h-5 text-[#EA580C]" />
                <span>دخول الطالب</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioService.playSfx('click');
                  onSelectParent();
                }}
                className="w-full py-3.5 px-5 rounded-2xl btn-muallimi-teal font-black text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <KeyRound className="w-5 h-5" />
                <span>دخول ولي الأمر</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Interactive Hint Strip */}
      <footer className="relative z-20 w-full px-4 pb-5 text-center">
        <p className="inline-flex flex-wrap items-center justify-center gap-2.5 px-5 py-2 rounded-2xl bg-[#0B1B3B]/65 border border-white/20 backdrop-blur-md text-xs sm:text-sm font-bold text-[#E6F2FF]">
          <span>8 جزر تفاعلية حقيقية</span>
          <span aria-hidden="true">·</span>
          <span>6 مراحل قراءتي الجديدة</span>
          <span aria-hidden="true">·</span>
          <span>6 كتب مدرسية عراقية رسمية</span>
        </p>
      </footer>
    </div>
  );
}

/* ============================================================================
 * SCREEN 2: Student Login Screen (Image 4 — دخول الطالب)
 * ============================================================================ */
export function StudentLoginScreen({
  students,
  onLoginSuccess,
  onBack,
}: {
  students: MuallimiStudent[];
  onLoginSuccess: (student: MuallimiStudent) => void;
  onBack: () => void;
}) {
  const [accountCode, setAccountCode] = useState(students[0]?.accountCode || '313-10482026');
  const [password, setPassword] = useState('12345678');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = accountCode.trim();
    if (!clean) {
      setErrorMsg('يرجى كتابة رقم حساب الطالب أولاً يا بطل!');
      audioService.playSfx('hint');
      return;
    }
    const found =
      students.find((s) => s.accountCode === clean) ||
      students[0];
    audioService.playSfx('celebrate');
    void audioService.speak(`أهلاً بك يا بطل! هيا نبدأ المغامرة يا ${found.name}`);
    onLoginSuccess(found);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#FFF9EB] via-[#FFF6E0] to-[#F5ECD4] flex items-center justify-center px-4 py-8">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Form Card (matches Image 4) */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full max-w-md">
            <button
              type="button"
              onClick={onBack}
              className="mb-4 h-10 px-3.5 rounded-xl bg-white border border-[#EAD6B0] text-[#173654] font-bold text-sm inline-flex items-center gap-1.5 hover:bg-[#FFF4D6] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
              <span>الرئيسية</span>
            </button>

            <div className="text-center mb-5">
              <MuallimiBrandMark compact />
              <h1 className="mt-3 text-3xl sm:text-4xl font-black text-[#4B2E13]">
                دخول الطالب
              </h1>
              <p className="text-lg font-bold text-[#7A542E] mt-1">
                أهلاً بك يا بطل!
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="parchment-card rounded-[2rem] p-6 sm:p-7 space-y-5"
            >
              <div>
                <label
                  htmlFor="student-account"
                  className="block text-sm font-extrabold text-[#4B2E13] mb-2"
                >
                  رقم الحساب
                </label>
                <div className="relative">
                  <IdCard className="w-5 h-5 text-[#9A7A56] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="student-account"
                    type="text"
                    dir="ltr"
                    value={accountCode}
                    onChange={(e) => {
                      setAccountCode(e.target.value);
                      setErrorMsg(null);
                    }}
                    placeholder="313-XXXXXXXX"
                    className="w-full h-14 pl-12 pr-4 rounded-2xl bg-[#F5E9D3] border-2 border-[#E3CFA9] text-left font-mono font-bold text-lg text-[#3E2712] focus:outline-none focus:border-[#F59E0B] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="student-password"
                  className="block text-sm font-extrabold text-[#4B2E13] mb-2"
                >
                  كلمة المرور
                </label>
                <div className="relative">
                  <KeyRound className="w-5 h-5 text-[#9A7A56] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="student-password"
                    type="password"
                    dir="ltr"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-14 pl-12 pr-4 rounded-2xl bg-[#F5E9D3] border-2 border-[#E3CFA9] text-left font-mono text-lg text-[#3E2712] focus:outline-none focus:border-[#F59E0B]"
                  />
                </div>
              </div>

              {errorMsg && (
                <p className="text-sm font-bold text-rose-600 text-center">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-4 px-6 rounded-2xl btn-muallimi-orange font-black text-2xl flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span>هيا نبدأ!</span>
                <Rocket className="w-6 h-6" />
              </button>

              {/* Quick student switcher buttons for instant testing */}
              <div className="pt-2 border-t border-[#F0DFC1]">
                <div className="text-xs font-bold text-[#7A6247] mb-2">
                  حسابات تجريبية جاهزة:
                </div>
                <div className="flex flex-wrap gap-2">
                  {students.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        audioService.playSfx('click');
                        setAccountCode(st.accountCode);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        accountCode === st.accountCode
                          ? 'bg-[#FFF3D1] border-[#F59E0B] text-[#4B2E13]'
                          : 'bg-white border-[#E7CFA2] text-[#6B5439] hover:bg-[#FFF9EB]'
                      }`}
                    >
                      {st.name} ({st.accountCode})
                    </button>
                  ))}
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Original Attached Artwork Companion Showcase */}
        <div className="lg:col-span-5 hidden lg:flex justify-center">
          <div className="w-full max-w-[360px] aspect-[9/16] rounded-[2rem] overflow-hidden border-4 border-white shadow-xl bg-[#FFF9EB]">
            <img
              src={MUALLIMI_ASSETS['student-login']}
              alt="تصميم شاشة دخول الطالب"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * SCREEN 3: Parent Phone OTP Verification (Image 1 — تأكيد رقم الهاتف)
 * ============================================================================ */
export function ParentOtpScreen({
  onVerified,
  onBack,
}: {
  onVerified: (phone: string) => void;
  onBack: () => void;
}) {
  const [phone, setPhone] = useState('+964 771 234 5678');
  const [editingPhone, setEditingPhone] = useState(false);
  const [otp, setOtp] = useState<string[]>(['4', '2', '7', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(45);
  const [notice, setNotice] = useState<string | null>(null);
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [secondsLeft]);

  const handleDigitChange = (idx: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[idx] = digit;
    setOtp(next);
    setNotice(null);
    if (digit && idx < 5) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const filled = otp.map((d) => d || '0').join('');
    if (filled.length < 6) {
      setNotice('أدخل الأرقام الستة لإكمال التحقق');
      return;
    }
    audioService.playSfx('success');
    onVerified(phone);
  };

  const handleResend = () => {
    if (secondsLeft > 0) return;
    audioService.playSfx('click');
    setSecondsLeft(45);
    setOtp(['4', '2', '7', '8', '1', '9']);
    setNotice('تم إعادة إرسال رمز التحقق بنجاح!');
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#FFFBF0] via-[#FFF6E4] to-[#F7EDD6] flex items-center justify-center px-4 py-8">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full max-w-md">
            <button
              type="button"
              onClick={onBack}
              className="mb-4 h-10 px-3.5 rounded-xl bg-white border border-[#EAD6B0] text-[#173654] font-bold text-sm inline-flex items-center gap-1.5 hover:bg-[#FFF4D6] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
              <span>الرئيسية</span>
            </button>

            <div className="text-center mb-5">
              <h1 className="text-3xl sm:text-4xl font-black text-[#173654] game-cream-outline">
                تأكيد رقم الهاتف
              </h1>
              <p className="mt-2 text-base font-bold text-[#3D5266]">
                أدخل رمز التحقق المرسل إلى هاتفك
              </p>
            </div>

            <form
              onSubmit={handleVerify}
              className="parchment-card rounded-[2rem] p-6 sm:p-8 relative"
            >
              {/* Iraqi Phone Pill Box */}
              <div className="mx-auto max-w-xs px-4 py-2.5 rounded-full bg-[#FAF0DC] border border-[#E9D7B7] flex items-center justify-between gap-2 mb-6">
                <button
                  type="button"
                  onClick={() => setEditingPhone((v) => !v)}
                  className="text-[#119488] hover:text-[#0B786F] cursor-pointer p-1"
                  title="تعديل رقم الهاتف"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                {editingPhone ? (
                  <input
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    onBlur={() => setEditingPhone(false)}
                    className="bg-white rounded-lg px-2 py-0.5 text-sm font-mono font-bold text-[#173654] text-center w-full focus:outline-none border border-[#129B8E]"
                    autoFocus
                  />
                ) : (
                  <span
                    dir="ltr"
                    className="font-mono font-bold text-base text-[#173654] tracking-wider tabular-nums"
                  >
                    {phone}
                  </span>
                )}
                <Smartphone className="w-4 h-4 text-[#4A627A] shrink-0" />
              </div>

              {/* Green SMS Envelope Icon */}
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 rounded-full bg-gradient-to-b from-[#6BE57B] to-[#39B54A] shadow-[0_8px_20px_rgba(57,181,74,0.3)] flex items-center justify-center text-white">
                  <Mail className="w-8 h-8" />
                </div>
              </div>

              {/* 6 OTP Boxes (LTR order matching mockup 4 2 7 | . _) */}
              <div dir="ltr" className="grid grid-cols-6 gap-2 sm:gap-2.5 mb-5">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputsRef.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    aria-label={`رقم التحقق ${idx + 1}`}
                    className="h-14 sm:h-16 rounded-2xl bg-[#FFF7E6] border-2 border-[#E7D4B1] text-center font-mono font-black text-2xl text-[#173654] shadow-inner focus:outline-none focus:border-[#129B8E] focus:bg-white transition-colors"
                  />
                ))}
              </div>

              {/* Countdown & Resend */}
              <div className="text-center mb-6">
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={secondsLeft > 0}
                  className="text-sm font-bold text-[#6E604F] disabled:cursor-default enabled:text-[#119488] enabled:hover:underline cursor-pointer"
                >
                  {secondsLeft > 0 ? (
                    <>
                      إعادة إرسال الرمز خلال{' '}
                      <span className="font-mono font-extrabold text-[#119488] tabular-nums">
                        0:{String(secondsLeft).padStart(2, '0')}
                      </span>
                    </>
                  ) : (
                    'إعادة إرسال الرمز الآن'
                  )}
                </button>
                {notice && (
                  <p className="mt-1.5 text-xs font-bold text-[#0F8C7E]">{notice}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-4 px-6 rounded-2xl btn-muallimi-teal font-black text-xl cursor-pointer"
              >
                تحقق وتأكيد
              </button>

              <div className="mt-4 flex items-center justify-between text-xs text-[#7D6A52]">
                <span>رمز تجريبي سريع جاهز للتجربة</span>
                <HoopoeAvatar size="sm" variant="envelope" />
              </div>
            </form>
          </div>
        </div>

        {/* Original Attached Artwork Companion Showcase */}
        <div className="lg:col-span-5 hidden lg:flex justify-center">
          <div className="w-full max-w-[360px] aspect-[9/16] rounded-[2rem] overflow-hidden border-4 border-white shadow-xl bg-[#FFFBF0]">
            <img
              src={MUALLIMI_ASSETS['parent-otp']}
              alt="تصميم شاشة تأكيد رقم الهاتف"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * SCREEN 4: Parent Dashboard (Image 3 — لوحة تحكم ولي الأمر)
 * ============================================================================ */
function CircularProgressRing({
  percent,
  color,
}: {
  percent: number;
  color: 'teal' | 'orange';
}) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;
  const strokeHex = color === 'teal' ? '#14A396' : '#F59E0B';
  const textHex = color === 'teal' ? '#0F8A7F' : '#D97706';

  return (
    <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
      <svg className="w-20 h-20 -rotate-90" viewBox="0 0 84 84">
        <circle
          cx="42"
          cy="42"
          r={radius}
          fill="none"
          stroke="#EFE4CE"
          strokeWidth="8"
        />
        <circle
          cx="42"
          cy="42"
          r={radius}
          fill="none"
          stroke={strokeHex}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>
      <span
        className="absolute font-mono font-black text-base tabular-nums"
        style={{ color: textHex }}
      >
        {percent}%
      </span>
    </div>
  );
}

export function ParentDashboardScreen({
  students,
  pendingRequest,
  onSelectChildWorld,
  onViewChildCertificate,
  onCreateChildRequest,
  onViewPendingRequest,
  onBackHome,
}: {
  students: MuallimiStudent[];
  pendingRequest: EnrollmentRequest;
  onSelectChildWorld: (student: MuallimiStudent) => void;
  onViewChildCertificate: (student: MuallimiStudent) => void;
  onCreateChildRequest: (childName: string, grade: string, avatarVariant: 'boy' | 'girl') => void;
  onViewPendingRequest: () => void;
  onBackHome: () => void;
}) {
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(3); // الأربعاء highest
  const [showAddModal, setShowAddModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGrade, setNewGrade] = useState('الصف الأول');
  const [newAvatar, setNewAvatar] = useState<'boy' | 'girl'>('boy');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim() || 'يوسف';
    audioService.playSfx('success');
    onCreateChildRequest(trimmed, newGrade, newAvatar);
    setNewName('');
    setShowAddModal(false);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#FFFBF0] via-[#FFF4DD] to-[#F8EBD0] pb-16">
      {/* Top Curved Header matching Image 3 */}
      <header className="w-full bg-[#FFFDF7] border-b-2 border-[#EEDBB7] rounded-b-[2.25rem] shadow-sm px-4 sm:px-8 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <HoopoeAvatar size="md" variant="welcome" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#173654]">
                لوحة تحكم ولي الأمر
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-[#6E5940]">
                متابعة حضور وتقدم الأبناء في منصة مُعلمي
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onViewPendingRequest}
              className="h-10 px-3.5 rounded-xl bg-[#FFF4D6] border border-[#E9CFA0] text-[#7D4B16] font-bold text-xs sm:text-sm hover:bg-[#FCE8B8] transition-colors cursor-pointer whitespace-nowrap"
            >
              طلب #{pendingRequest.orderNumber}
            </button>
            <button
              type="button"
              onClick={() => setShowSettings((v) => !v)}
              className="w-10 h-10 rounded-xl bg-white border border-[#E7CFA2] text-[#173654] flex items-center justify-center hover:bg-[#FFF4D6] cursor-pointer"
              aria-label="إعدادات ولي الأمر"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {showSettings && (
          <div className="max-w-5xl mx-auto mt-3 pt-3 border-t border-[#F0DFC1] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold text-[#6E5940]">
              إعدادات الحساب السريعة
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onBackHome}
                className="px-3.5 py-2 rounded-xl bg-[#FFF4D6] text-[#173654] font-bold text-xs flex items-center gap-1.5 hover:bg-[#FCE6B3] cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>العودة لشاشة البداية</span>
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Main Column: Child Cards + Weekly Chart + Add Child CTA */}
        <div className="lg:col-span-8 space-y-5">
          {/* Children Cards */}
          <div className="space-y-4">
            {students.map((child, idx) => {
              const tone: 'teal' | 'orange' = idx % 2 === 0 ? 'teal' : 'orange';
              const borderClass =
                tone === 'teal'
                  ? 'border-[#1CA598] shadow-[0_6px_0_#138479]/20'
                  : 'border-[#F59E0B] shadow-[0_6px_0_#D97706]/20';
              return (
                <div
                  key={child.id}
                  className={`bg-[#FFFDF7] rounded-[1.75rem] border-[3px] p-4 sm:p-5 transition-all ${borderClass}`}
                >
                  <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4">
                    {/* Child Portrait cropped from authentic art */}
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 shrink-0 ${
                          tone === 'teal'
                            ? 'bg-[#DDF5F2] border-[#A7E3DC]'
                            : 'bg-[#FFF0D8] border-[#F6D5A1]'
                        }`}
                      >
                        <img
                          src={MUALLIMI_ASSETS['parent-dashboard']}
                          alt={child.name}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover scale-[3.3] ${
                            child.avatarVariant === 'boy'
                              ? 'object-[22%_28%]'
                              : 'object-[22%_50%]'
                          }`}
                        />
                      </div>

                      <div>
                        <h2 className="text-2xl font-black text-[#173654]">
                          {child.name}
                        </h2>
                        <div className="text-sm font-bold text-[#5C6F82]">
                          {child.grade} · <span className="font-mono text-xs">{child.accountCode}</span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-extrabold">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#3EA955] text-white">
                            <Check className="w-3.5 h-3.5" />
                            <span>حاضر اليوم</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#173654] text-sm font-black tabular-nums">
                            <Star className="w-4 h-4 fill-[#F59E0B] text-[#D97706]" />
                            <span>{child.stars} نجمة</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Progress Ring + Actions */}
                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                      <div className="flex flex-col items-center">
                        <CircularProgressRing percent={child.progressPercent} color={tone} />
                        <span className="mt-1 text-xs font-extrabold text-[#526578]">
                          المستوى {child.level}
                        </span>
                      </div>

                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            audioService.playSfx('portal');
                            onSelectChildWorld(child);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#119488] hover:bg-[#0C7D72] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                          <span>دخول عالمه</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            audioService.playSfx('click');
                            onViewChildCertificate(child);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-[#FFF4D6] hover:bg-[#FDE6B3] border border-[#EBC988] text-[#7D4B16] font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>الشهادة</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Weekly Progress Card matching Image 3 */}
          <section className="parchment-card rounded-[1.75rem] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="text-xl font-black text-[#173654]">التقدم الأسبوعي</h3>
                <p className="text-xs font-semibold text-[#6E5940]">
                  {WEEKLY_PROGRESS_DATA[selectedDayIdx].day}: {WEEKLY_PROGRESS_DATA[selectedDayIdx].minutes} دقيقة تعلم · {WEEKLY_PROGRESS_DATA[selectedDayIdx].stars} نجمة مكتسبة
                </p>
              </div>
              <div className="px-3 py-1 rounded-xl bg-[#FFF3D1] border border-[#F3D58D] text-[#B86A08] font-black text-sm flex items-center gap-1">
                <Star className="w-4 h-4 fill-[#F59E0B] text-[#D97706]" />
                <span>ممتاز!</span>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-3 sm:gap-5 items-end h-40 pt-4 border-b-2 border-[#EFE2C6] px-2">
              {WEEKLY_PROGRESS_DATA.map((item, idx) => {
                const heightPct = Math.round((item.minutes / 45) * 100);
                const selected = idx === selectedDayIdx;
                return (
                  <button
                    key={item.day}
                    type="button"
                    onClick={() => {
                      audioService.playSfx('click');
                      setSelectedDayIdx(idx);
                    }}
                    className="h-full flex flex-col items-center justify-end gap-1.5 group cursor-pointer"
                  >
                    <span className="text-[11px] font-mono font-bold text-[#6E5940] tabular-nums">
                      {item.minutes}د
                    </span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-10 sm:w-14 rounded-t-xl transition-transform duration-200 group-hover:scale-y-105 ${
                        item.color === 'teal'
                          ? 'bg-gradient-to-b from-[#25C1B3] to-[#119386] border-2 border-[#0F7E73]'
                          : 'bg-gradient-to-b from-[#FFB739] to-[#EB8A10] border-2 border-[#C76E06]'
                      } ${selected ? 'ring-4 ring-amber-300/60' : ''}`}
                    />
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-5 gap-3 sm:gap-5 mt-2.5 text-center">
              {WEEKLY_PROGRESS_DATA.map((item, idx) => (
                <span
                  key={item.day}
                  className={`text-xs sm:text-sm font-bold ${
                    idx === selectedDayIdx ? 'text-[#173654]' : 'text-[#6D5A43]'
                  }`}
                >
                  {item.day}
                </span>
              ))}
            </div>
          </section>

          {/* Primary Orange CTA: إضافة ابن أو ابنة */}
          <button
            type="button"
            onClick={() => {
              audioService.playSfx('click');
              setShowAddModal(true);
            }}
            className="w-full py-4 px-6 rounded-2xl btn-muallimi-orange font-black text-xl flex items-center justify-center gap-3 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-full bg-[#FFE28A] text-[#B85A00] flex items-center justify-center shadow-inner">
              <Plus className="w-5 h-5 stroke-[3]" />
            </span>
            <span>إضافة ابن أو ابنة</span>
          </button>
        </div>

        {/* Right Side Column: Active Pending Request Preview + Original Art */}
        <div className="lg:col-span-4 space-y-5">
          <div className="parchment-card rounded-[1.75rem] p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-black text-[#173654]">حالة آخر طلب إضافة</h3>
              <span className="font-mono font-bold text-sm text-[#D97706]">
                #{pendingRequest.orderNumber}
              </span>
            </div>
            <p className="text-sm font-semibold text-[#5E4B35] mb-3">
              الطالب: {pendingRequest.childName} ({pendingRequest.grade})
            </p>
            <button
              type="button"
              onClick={onViewPendingRequest}
              className="w-full py-3 px-4 rounded-xl btn-muallimi-teal font-bold text-sm cursor-pointer"
            >
              متابعة حالة الطلب والدفع
            </button>
          </div>

          <div className="hidden lg:block rounded-[1.75rem] overflow-hidden border-4 border-white shadow-lg bg-[#FFFBF0]">
            <img
              src={MUALLIMI_ASSETS['parent-dashboard']}
              alt="معاينة لوحة تحكم ولي الأمر"
              referrerPolicy="no-referrer"
              className="w-full h-auto object-cover"
            />
          </div>
        </div>
      </main>

      {/* Add Child Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#173654]/60 flex items-center justify-center p-4">
          <div className="parchment-card rounded-3xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-black text-[#173654] flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#F59E0B]" />
                <span>إضافة ابن أو ابنة جديدة</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-9 h-9 rounded-xl bg-[#FFF4D6] text-[#173654] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#173654] mb-1.5">
                  اسم الطالب / الطالبة
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="مثال: علي أو زينب"
                  className="w-full h-12 px-4 rounded-xl bg-[#FFF7E6] border-2 border-[#E7CFA2] font-bold text-[#173654] focus:outline-none focus:border-[#129B8E]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#173654] mb-1.5">
                  الصف الدراسي
                </label>
                <select
                  value={newGrade}
                  onChange={(e) => setNewGrade(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl bg-[#FFF7E6] border-2 border-[#E7CFA2] font-bold text-[#173654] focus:outline-none focus:border-[#129B8E]"
                >
                  <option value="الصف الأول">الصف الأول الابتدائي</option>
                  <option value="الصف الثاني">الصف الثاني الابتدائي</option>
                </select>
              </div>

              <div>
                <span className="block text-sm font-bold text-[#173654] mb-1.5">
                  الشخصية
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setNewAvatar('boy')}
                    className={`py-2.5 rounded-xl border-2 font-bold text-sm cursor-pointer ${
                      newAvatar === 'boy'
                        ? 'bg-[#DDF5F2] border-[#14A396] text-[#0C786E]'
                        : 'bg-white border-[#E7CFA2] text-[#6B5439]'
                    }`}
                  >
                    👦 بطل (ولد)
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewAvatar('girl')}
                    className={`py-2.5 rounded-xl border-2 font-bold text-sm cursor-pointer ${
                      newAvatar === 'girl'
                        ? 'bg-[#FFF0D8] border-[#F59E0B] text-[#B86A08]'
                        : 'bg-white border-[#E7CFA2] text-[#6B5439]'
                    }`}
                  >
                    👧 بطلة (بنت)
                  </button>
                </div>
              </div>

              <p className="text-xs font-semibold text-[#6E5940] bg-[#FFF4D6] p-3 rounded-xl">
                رسوم تفعيل اشتراك الطالب السنوي: <strong className="text-[#D97706]">15,000 د.ع</strong> — يتم التأكيد فوراً عبر بوت التليجرام.
              </p>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl btn-muallimi-orange font-black text-lg cursor-pointer"
              >
                إنشاء طلب التفعيل
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * SCREEN 5: Child Request Status Screen (Image 2 — حالة طلب إضافة ابن)
 * ============================================================================ */
export function ChildRequestStatusScreen({
  request,
  onAdvancePayment,
  onBackToDashboard,
}: {
  request: EnrollmentRequest;
  onAdvancePayment: () => void;
  onBackToDashboard: () => void;
}) {
  const stepIndex =
    request.status === 'awaiting_payment'
      ? 0
      : request.status === 'under_review'
        ? 1
        : 2;

  const statusHeading =
    request.status === 'awaiting_payment'
      ? 'الطلب قيد الانتظار'
      : request.status === 'under_review'
        ? 'تم إرسال الإيصال — قيد المراجعة'
        : 'تم قبول الطلب وتفعيل الحساب!';

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#FFFBF0] via-[#FFF6E4] to-[#F7ECD4] flex items-center justify-center px-4 py-8">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full max-w-md">
            {/* Header Row */}
            <div className="flex items-center justify-between mb-5">
              <button
                type="button"
                onClick={onBackToDashboard}
                className="w-11 h-11 rounded-2xl bg-white border border-[#EAD6B0] text-[#173654] flex items-center justify-center shadow-sm hover:bg-[#FFF4D6] cursor-pointer"
                aria-label="رجوع إلى لوحة تحكم ولي الأمر"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
              <h1 className="text-2xl sm:text-3xl font-black text-[#173654]">
                حالة طلب إضافة ابن
              </h1>
              <div className="w-11" />
            </div>

            <div className="parchment-card rounded-[2rem] p-6 sm:p-8 text-center">
              {/* Hourglass / Check Icon */}
              <div className="flex justify-center mb-4">
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center shadow-inner ${
                    stepIndex === 2
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-[#FFF0CC] text-[#D97706]'
                  }`}
                >
                  {stepIndex === 2 ? (
                    <Check className="w-10 h-10 stroke-[3]" />
                  ) : (
                    <Hourglass className="w-10 h-10" />
                  )}
                </div>
              </div>

              <h2 className="text-2xl font-black text-[#173654] mb-5">
                {statusHeading}
              </h2>

              {/* Order Info Box matching Image 2 */}
              <div className="rounded-2xl border-2 border-[#EEDBB7] bg-[#FFFAF0] p-4 sm:p-5 text-right space-y-2 mb-6">
                <div className="flex items-center justify-between text-base font-extrabold text-[#173654]">
                  <span>رقم الطلب:</span>
                  <span className="font-mono tabular-nums" dir="ltr">
                    #{request.orderNumber}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm font-bold text-[#526578]">
                  <span>اسم الطالب:</span>
                  <span>
                    {request.childName} ({request.grade})
                  </span>
                </div>
                <div className="flex items-center justify-between text-lg font-black">
                  <span className="text-[#173654]">المبلغ المطلوب:</span>
                  <span className="text-[#E08A00] tabular-nums">
                    {request.feeIqd.toLocaleString('en-US')} د.ع
                  </span>
                </div>
                <div className="text-xs font-semibold text-[#7A664D]">
                  رسوم تفعيل اشتراك الطالب
                </div>
                {request.generatedAccountCode && (
                  <div className="mt-2 pt-2 border-t border-[#EEDBB7] flex items-center justify-between text-sm font-black text-[#0F8A7F]">
                    <span>رقم حساب الطالب المفعّل:</span>
                    <span className="font-mono" dir="ltr">
                      {request.generatedAccountCode}
                    </span>
                  </div>
                )}
              </div>

              {/* 3-Step Horizontal Tracker: بانتظار الدفع -> قيد المراجعة -> مقبول */}
              <div className="grid grid-cols-3 gap-2 items-center mb-7">
                {[
                  { label: 'بانتظار الدفع', active: stepIndex >= 0 },
                  { label: 'قيد المراجعة', active: stepIndex >= 1 },
                  { label: 'مقبول', active: stepIndex >= 2 },
                ].map((step, i) => {
                  const isCurrent = i === stepIndex;
                  return (
                    <div key={step.label} className="flex flex-col items-center gap-2">
                      <div
                        className={`w-10 h-10 rounded-full border-[3px] flex items-center justify-center transition-all ${
                          step.active
                            ? i === 2
                              ? 'bg-[#16A34A] border-[#86EFAC] text-white'
                              : isCurrent
                                ? 'bg-[#F59E0B] border-[#FDE68A] text-white shadow-[0_0_0_5px_rgba(245,158,11,0.2)]'
                                : 'bg-[#129B8E] border-[#99F6E4] text-white'
                            : 'bg-[#E5E7EB] border-[#CBD5E1] text-[#94A3B8]'
                        }`}
                      >
                        <Check className="w-5 h-5 stroke-[3]" />
                      </div>
                      <span
                        className={`text-xs sm:text-sm font-extrabold ${
                          step.active ? 'text-[#173654]' : 'text-[#94A3B8]'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {stepIndex < 2 ? (
                <button
                  type="button"
                  onClick={() => {
                    audioService.playSfx('success');
                    onAdvancePayment();
                  }}
                  className="w-full py-4 px-6 rounded-2xl btn-muallimi-teal font-black text-lg flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <Send className="w-5 h-5" />
                  <span>
                    {stepIndex === 0
                      ? 'الدفع عبر بوت التليجرام'
                      : 'تأكيد استلام الدفع وتفعيل الحساب'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onBackToDashboard}
                  className="w-full py-4 px-6 rounded-2xl btn-muallimi-orange font-black text-lg cursor-pointer"
                >
                  العودة إلى لوحة تحكم ولي الأمر
                </button>
              )}

              <div className="mt-5 flex items-center justify-center gap-3">
                <HoopoeAvatar size="md" variant="clock" />
                <p className="text-xs font-bold text-[#6E5940] text-right max-w-[220px]">
                  {stepIndex < 2
                    ? 'بمجرد تأكيد الدفع عبر التليجرام، يظهر حساب الطالب الجديد في لوحة ولي الأمر فوراً!'
                    : 'مبارك! أصبح الطالب جاهزاً للدخول إلى عالم الألعاب والبدء بالتعلم.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Original Attached Artwork Companion Showcase */}
        <div className="lg:col-span-5 hidden lg:flex justify-center">
          <div className="w-full max-w-[360px] aspect-[9/16] rounded-[2rem] overflow-hidden border-4 border-white shadow-xl bg-[#FFFBF0]">
            <img
              src={MUALLIMI_ASSETS['child-request']}
              alt="تصميم شاشة حالة طلب إضافة ابن"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
