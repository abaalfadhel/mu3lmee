import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Backpack,
  BookOpen,
  CheckCircle2,
  Clock,
  LayoutGrid,
  RotateCcw,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ALL_SCREENS_CATALOG,
  MUALLIMI_ASSETS,
  MUALLIMI_ISLANDS,
  type MuallimiScreenId,
  type MuallimiStudent,
} from '../../data/muallimiData';
import { audioService } from '../../services/audioService';

/**
 * Framed Hoopoe mascot portrait pulled directly from the authentic attached artwork.
 */
export function HoopoeAvatar({
  size = 'md',
  variant = 'welcome',
  className = '',
}: {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'welcome' | 'graduate' | 'lab' | 'envelope' | 'clock';
  className?: string;
}) {
  const sizeClass =
    size === 'sm'
      ? 'w-11 h-11'
      : size === 'lg'
        ? 'w-24 h-24'
        : 'w-16 h-16';

  const sourceMap: Record<typeof variant, { src: string; pos: string }> = {
    welcome: { src: '/assets/aistudio/1796687489331_1beba43c.jpg', pos: '50% 42%' },
    graduate: { src: MUALLIMI_ASSETS.certificate, pos: '15% 92%' },
    lab: { src: MUALLIMI_ASSETS['volcano-lab'], pos: '67% 44%' },
    envelope: { src: MUALLIMI_ASSETS['parent-otp'], pos: '84% 92%' },
    clock: { src: MUALLIMI_ASSETS['child-request'], pos: '50% 88%' },
  };

  const chosen = sourceMap[variant];

  return (
    <div
      className={`${sizeClass} rounded-full overflow-hidden border-[3px] border-[#F7D488] bg-[#FFF4D6] shadow-md shrink-0 ${className}`}
    >
      <img
        src={chosen.src}
        alt="الهدهد فصيح - مرافق منصة معلمي"
        referrerPolicy="no-referrer"
        style={{ objectPosition: chosen.pos }}
        className="w-full h-full object-cover scale-150"
      />
    </div>
  );
}

/**
 * Crisp Mu'allimi Brand Emblem matching the attached logo styling.
 */
export function MuallimiBrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex flex-col items-center select-none">
      <div
        className={`${
          compact ? 'w-14 h-14' : 'w-20 h-20'
        } rounded-full overflow-hidden border-4 border-white shadow-lg bg-sky-100`}
      >
        <img
          src="/assets/aistudio/1796687489331_1beba43c.jpg"
          alt="شعار منصة مُعلمي"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover scale-[2.4] object-[50%_10%]"
        />
      </div>
      <span
        className={`${
          compact ? 'text-2xl -mt-2' : 'text-4xl -mt-3'
        } font-black tracking-tight text-[#173654] game-cream-outline`}
      >
        مُعلمي
      </span>
    </div>
  );
}

/**
 * Unified Game HUD Bar positioned cleanly at the top of every playable game stage.
 */
export function GameHudBar({
  titleAr,
  subtitleAr,
  stars,
  progressLabel,
  timerSeconds,
  onBack,
  onOpenBackpack,
  onSpeakPrompt,
  bannerTone = 'amber',
}: {
  titleAr: string;
  subtitleAr: string;
  stars: number;
  progressLabel?: string;
  timerSeconds?: number;
  onBack: () => void;
  onOpenBackpack: () => void;
  onSpeakPrompt?: () => void;
  bannerTone?: 'amber' | 'coral' | 'navy' | 'parchment';
}) {
  const [muted, setMuted] = useState(audioService.isMuted());

  const bannerClasses: Record<typeof bannerTone, string> = {
    amber:
      'bg-gradient-to-b from-[#FFC44D] to-[#E68A1E] border-[#8A4608] text-white',
    coral:
      'bg-gradient-to-b from-[#FF9A76] to-[#E56757] border-[#963628] text-white',
    navy:
      'bg-gradient-to-b from-[#2A5E9E] to-[#1A3F6E] border-[#F0C869] text-[#FFD966]',
    parchment:
      'bg-gradient-to-b from-[#FFF5DA] to-[#F3DCAB] border-[#A77438] text-[#7D4B16]',
  };

  const toggleMute = () => {
    const next = audioService.toggleMute();
    setMuted(next);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${s}s`;
  };

  return (
    <header className="w-full px-3 sm:px-5 pt-3 pb-2 flex flex-wrap items-center justify-between gap-3 relative z-20">
      {/* Right Zone (RTL start): Back + Stars + Backpack */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            audioService.playSfx('click');
            onBack();
          }}
          className="h-11 px-3.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#E7CFA2] text-[#173654] font-bold text-sm flex items-center gap-1.5 shadow-sm hover:bg-[#FFF5DC] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          aria-label="العودة إلى عالم الألعاب"
        >
          <ArrowRight className="w-4 h-4" />
          <span className="hidden sm:inline">عالم الألعاب</span>
        </button>

        <div className="h-11 px-3.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#E7CFA2] shadow-sm flex items-center gap-1.5 shrink-0">
          <Star className="w-5 h-5 fill-[#F59E0B] text-[#D97706]" />
          <span className="font-mono font-bold text-base text-[#173654] tabular-nums">
            {stars}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            audioService.playSfx('click');
            onOpenBackpack();
          }}
          className="h-11 px-3 rounded-2xl btn-muallimi-wood text-xs sm:text-sm font-extrabold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          title="حقيبة الأبطال"
        >
          <Backpack className="w-4 h-4" />
          <span className="hidden md:inline">حقيبة الأبطال</span>
        </button>
      </div>

      {/* Center Zone: Illustrated Ribbon Banner */}
      <div className="order-3 md:order-2 w-full md:w-auto flex flex-col items-center">
        <div
          className={`px-6 py-1.5 rounded-2xl border-[3px] shadow-md text-center ${bannerClasses[bannerTone]}`}
        >
          <h1 className="text-lg sm:text-2xl font-black leading-tight tracking-tight whitespace-nowrap">
            {titleAr}
          </h1>
        </div>
        <div className="mt-1 px-4 py-0.5 rounded-xl bg-[#FFFDF7]/95 border border-[#E7CFA2] text-xs sm:text-sm font-bold text-[#3D2812] shadow-sm text-center">
          {subtitleAr}
        </div>
      </div>

      {/* Left Zone (RTL end): Progress, Timer, Voice & Mute */}
      <div className="order-2 md:order-3 flex items-center gap-2 shrink-0">
        {progressLabel && (
          <div className="h-11 px-3.5 rounded-2xl bg-[#FFFDF7] border-2 border-[#E7CFA2] text-[#173654] font-bold text-sm flex items-center gap-1.5 shadow-sm tabular-nums whitespace-nowrap shrink-0">
            <Trophy className="w-4 h-4 text-[#F59E0B]" />
            <span>{progressLabel}</span>
          </div>
        )}

        {typeof timerSeconds === 'number' && (
          <div className="h-11 px-3 rounded-2xl bg-[#FFFDF7] border-2 border-[#E7CFA2] text-[#173654] font-mono font-bold text-sm flex items-center gap-1.5 shadow-sm tabular-nums whitespace-nowrap shrink-0">
            <Clock className="w-4 h-4 text-[#D97706]" />
            <span>{formatTimer(timerSeconds)}</span>
          </div>
        )}

        {onSpeakPrompt && (
          <button
            type="button"
            onClick={onSpeakPrompt}
            className="w-11 h-11 rounded-2xl btn-muallimi-orange flex items-center justify-center cursor-pointer shrink-0"
            title="استمع للتعليمات"
            aria-label="استمع للتعليمات"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        )}

        <button
          type="button"
          onClick={toggleMute}
          className="w-11 h-11 rounded-2xl bg-[#FFFDF7] border-2 border-[#E7CFA2] text-[#173654] flex items-center justify-center shadow-sm hover:bg-[#FFF5DC] transition-colors cursor-pointer shrink-0"
          title={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
          aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
        >
          {muted ? <VolumeX className="w-5 h-5 text-rose-600" /> : <Volume2 className="w-5 h-5 text-[#119488]" />}
        </button>
      </div>
    </header>
  );
}

/**
 * Celebratory Round Completion Modal for every playable game.
 */
export function GameVictoryModal({
  titleAr,
  subtitleAr,
  starsEarned,
  onPlayAgain,
  onBackToMap,
  nextActionLabel,
  onNextAction,
}: {
  titleAr: string;
  subtitleAr: string;
  starsEarned: number;
  onPlayAgain: () => void;
  onBackToMap: () => void;
  nextActionLabel?: string;
  onNextAction?: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-[#173654]/60 flex items-center justify-center p-4">
      <div className="parchment-card rounded-3xl max-w-md w-full p-6 sm:p-8 text-center relative">
        <div className="flex justify-center -mt-14 mb-3">
          <HoopoeAvatar size="lg" variant="welcome" className="border-4 border-[#FFC23C]" />
        </div>

        <div className="flex items-center justify-center gap-2 mb-3">
          {[1, 2, 3].map((i) => (
            <Star
              key={i}
              className="w-10 h-10 fill-[#F59E0B] text-[#B45309] drop-shadow-sm"
            />
          ))}
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-[#173654] mb-1">
          {titleAr}
        </h2>
        <p className="text-sm sm:text-base font-medium text-[#5A4632] mb-5">
          {subtitleAr}
        </p>

        <div className="py-3 px-4 rounded-2xl bg-[#FFF4D6] border-2 border-[#F5D38E] mb-6 inline-flex items-center gap-2">
          <Star className="w-6 h-6 fill-[#F59E0B] text-[#D97706]" />
          <span className="font-black text-xl text-[#173654] tabular-nums">
            +{starsEarned} نجمة جديدة
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {nextActionLabel && onNextAction && (
            <button
              type="button"
              onClick={onNextAction}
              className="w-full py-3.5 px-6 rounded-2xl btn-muallimi-orange font-black text-lg cursor-pointer"
            >
              {nextActionLabel}
            </button>
          )}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onPlayAgain}
              className="py-3 px-4 rounded-2xl btn-muallimi-teal font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>العب مجدداً</span>
            </button>
            <button
              type="button"
              onClick={onBackToMap}
              className="py-3 px-4 rounded-2xl bg-[#FFF4DC] border-2 border-[#E7CFA2] text-[#173654] font-bold text-sm hover:bg-[#FCEAC6] transition-colors cursor-pointer whitespace-nowrap"
            >
              عالم الألعاب
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Hero Backpack Modal (حقيبة الأبطال) — displays progress across all 6 islands,
 * links to Certificate of Appreciation, AND lets students open the 6 official Iraqi 1st-Grade PDF books.
 */
export function HeroBackpackModal({
  student,
  onClose,
  onNavigate,
  onOpenBook,
}: {
  student: MuallimiStudent;
  onClose: () => void;
  onNavigate: (screen: MuallimiScreenId) => void;
  onOpenBook: (bookSubjectId: string) => void;
}) {
  const [tab, setTab] = useState<'islands' | 'books'>('islands');

  return (
    <div className="fixed inset-0 z-50 bg-[#173654]/60 flex items-center justify-center p-4">
      <div className="parchment-card rounded-3xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-l from-[#FFF4D6] to-[#FFFDF7] border-b border-[#F0DFC1] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl btn-muallimi-wood flex items-center justify-center shrink-0">
              <Backpack className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-black text-[#173654]">حقيبة الأبطال</h2>
              <p className="text-xs sm:text-sm text-[#6B5439] font-semibold">
                {student.name} · {student.grade} · المستوى {student.level} · {student.stars} نجمة
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white border border-[#E7CFA2] text-[#173654] flex items-center justify-center hover:bg-[#FFF4D6] cursor-pointer"
            aria-label="إغلاق حقيبة الأبطال"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="px-6 pt-4 flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex p-1 rounded-xl bg-[#F6E9CE] gap-1">
            <button
              type="button"
              onClick={() => setTab('islands')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'islands'
                  ? 'bg-white text-[#173654] shadow-sm'
                  : 'text-[#6B5439] hover:text-[#173654]'
              }`}
            >
              تقدم الجزر والأوسمة
            </button>
            <button
              type="button"
              onClick={() => setTab('books')}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'books'
                  ? 'bg-white text-[#173654] shadow-sm'
                  : 'text-[#6B5439] hover:text-[#173654]'
              }`}
            >
              الكتب المدرسية التفاعلية (6)
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigate('certificate');
            }}
            className="px-4 py-2 rounded-xl btn-muallimi-orange text-sm font-extrabold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Award className="w-4 h-4" />
            <span>عرض شهادة التقدير</span>
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-3">
          {tab === 'islands' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MUALLIMI_ISLANDS.map((island) => {
                const earned = student.subjectStars[island.key] ?? 3;
                return (
                  <button
                    key={island.key}
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate(island.targetScreen);
                    }}
                    className="p-4 rounded-2xl bg-white border-2 border-[#F0DFC1] hover:border-[#F59E0B] text-right transition-all flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div>
                      <div className="font-black text-[#173654] text-base">
                        {island.islandNameAr}
                      </div>
                      <div className="text-xs text-[#6B5439] mt-0.5">
                        {island.subjectNameAr}
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`w-5 h-5 ${
                            n <= earned
                              ? 'fill-[#F59E0B] text-[#D97706]'
                              : 'text-[#E5D6B8]'
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MUALLIMI_ISLANDS.map((island) => (
                <button
                  key={island.bookSubjectId}
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenBook(island.bookSubjectId);
                  }}
                  className="p-4 rounded-2xl bg-white border-2 border-[#F0DFC1] hover:border-[#129B8E] text-right transition-all flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: island.accentColor }}
                    >
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-[#173654] text-sm">
                        كتاب {island.subjectNameAr}
                      </div>
                      <div className="text-xs text-[#6B5439]">
                        المنهج العراقي الرسمي — الصف الأول
                      </div>
                    </div>
                  </div>
                  <CheckCircle2 className="w-5 h-5 text-[#129B8E] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Floating All-18-Screens Gallery Drawer so users can inspect or jump directly to any converted screen.
 */
export function ScreenNavigatorDrawer({
  currentScreen,
  onSelectScreen,
}: {
  currentScreen: MuallimiScreenId;
  onSelectScreen: (id: MuallimiScreenId) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          audioService.playSfx('click');
          setOpen(true);
        }}
        className="no-print fixed bottom-4 left-4 z-40 h-11 px-4 rounded-2xl bg-[#173654] text-[#FFFDF7] border-2 border-[#F7D488] shadow-xl flex items-center gap-2 text-xs sm:text-sm font-bold hover:bg-[#1F476E] transition-colors cursor-pointer whitespace-nowrap"
      >
        <LayoutGrid className="w-4 h-4 text-[#FFC23C]" />
        <span>جميع الشاشات ({ALL_SCREENS_CATALOG.length})</span>
      </button>

      {open && (
        <div className="no-print fixed inset-0 z-50 bg-[#173654]/65 flex items-center justify-center p-4">
          <div className="parchment-card rounded-3xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-[#FFF4D6] border-b border-[#EED9B3] flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-[#173654]">
                  خريطة شاشات منصة مُعلمي ({ALL_SCREENS_CATALOG.length} شاشة تفاعلية)
                </h2>
                <p className="text-xs sm:text-sm text-[#6B5439]">
                  اختر أي شاشة للانتقال إليها وتجربتها مباشرة
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-10 h-10 rounded-xl bg-white border border-[#E7CFA2] text-[#173654] flex items-center justify-center hover:bg-[#FFF9EB] cursor-pointer"
                aria-label="إغلاق القائمة"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
              {ALL_SCREENS_CATALOG.map((item, idx) => {
                const active = item.id === currentScreen;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      audioService.playSfx('portal');
                      onSelectScreen(item.id);
                      setOpen(false);
                    }}
                    className={`group rounded-2xl overflow-hidden border-2 text-right transition-all bg-white cursor-pointer flex flex-col ${
                      active
                        ? 'border-[#F59E0B] ring-2 ring-[#F59E0B]/40'
                        : 'border-[#EED9B3] hover:border-[#129B8E]'
                    }`}
                  >
                    <div className="relative h-28 w-full bg-[#FFF5DC] overflow-hidden">
                      <img
                        src={item.imagePath}
                        alt={item.titleAr}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-lg bg-[#173654]/85 text-white font-mono text-xs font-bold tabular-nums">
                        {idx + 1}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <div className="font-bold text-xs sm:text-sm text-[#173654] truncate">
                        {item.titleAr}
                      </div>
                      <div className="text-[11px] text-[#7A6247] truncate">
                        {item.categoryAr}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
