import { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Fuel,
  Plane,
  Sparkles,
  Star,
  Wand2,
} from 'lucide-react';
import {
  ABC_BALLOON_ROUNDS,
  ENGLISH_FLIGHT_ROUNDS,
  LETTER_BALLOON_ROUNDS,
  LETTER_FISHING_ROUNDS,
  MUALLIMI_ASSETS,
  WORD_TRAIN_ROUNDS,
  type MuallimiScreenId,
  type SubjectKey,
} from '../../data/muallimiData';
import { audioService } from '../../services/audioService';
import { GameHudBar, GameVictoryModal, HoopoeAvatar } from './MuallimiShared';

interface BaseGameProps {
  stars: number;
  onAwardStars: (delta: number, subjectKey: SubjectKey, gameId: MuallimiScreenId) => void;
  onNavigate: (screen: MuallimiScreenId) => void;
  onOpenBackpack: () => void;
}

function fireMiniConfetti() {
  try {
    void confetti({
      particleCount: 45,
      spread: 65,
      origin: { y: 0.65 },
      colors: ['#FFC23C', '#14B8A6', '#EC4899', '#38BDF8'],
    });
  } catch {
    // Ignore in headless environments
  }
}

/* ============================================================================
 * SCREEN 8: بالونات الحروف (Image 7)
 * ============================================================================ */
export function LetterBalloonsGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: BaseGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [caughtCount, setCaughtCount] = useState(0);
  const [feedback, setFeedback] = useState<string>('اختر البالون الذي يحمل الحرف المطلوب!');
  const [shakeLetter, setShakeLetter] = useState<string | null>(null);
  const [caughtLetter, setCaughtLetter] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const round = LETTER_BALLOON_ROUNDS[roundIdx];

  const speakTarget = () => {
    void audioService.speak(`أين بالون ${round.targetName}؟`);
  };

  useEffect(() => {
    setCaughtLetter(null);
    setFeedback(`أين بالون ${round.targetName} (${round.targetLetter})؟`);
  }, [roundIdx, round.targetLetter, round.targetName]);

  const handlePickBalloon = (letter: string) => {
    if (caughtLetter || finished) return;

    if (letter === round.targetLetter) {
      audioService.playSfx('celebrate');
      fireMiniConfetti();
      setCaughtLetter(letter);
      setCaughtCount((c) => c + 1);
      setFeedback('برافو يا بطل! أحسنت يا نجم!');
      void audioService.speak(`برافو يا بطل! هذا هو ${round.targetName}`);

      window.setTimeout(() => {
        if (roundIdx + 1 < LETTER_BALLOON_ROUNDS.length) {
          setRoundIdx((i) => i + 1);
        } else {
          onAwardStars(30, 'arabic', 'letter-balloons');
          setFinished(true);
        }
      }, 950);
    } else {
      audioService.playSfx('hint');
      setShakeLetter(letter);
      setFeedback(`قريب جداً! نبحث عن ${round.targetName} (${round.targetLetter})، حاول مجدداً!`);
      window.setTimeout(() => setShakeLetter(null), 500);
    }
  };

  const resetGame = () => {
    setRoundIdx(0);
    setCaughtCount(0);
    setCaughtLetter(null);
    setFinished(false);
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col bg-gradient-to-b from-[#6CCBF6] via-[#B4E6FC] to-[#8FD06B]">
      {/* Soft atmospheric artwork tint */}
      <img
        src={MUALLIMI_ASSETS['letter-balloons']}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none"
      />

      <GameHudBar
        titleAr="بالونات الحروف"
        subtitleAr={`ابحث عن ${round.targetName} (${round.targetLetter}) وأسقطه في السلة!`}
        stars={stars + caughtCount * 10}
        progressLabel={`${roundIdx + 1}/${LETTER_BALLOON_ROUNDS.length}`}
        onBack={() => onNavigate('level-path')}
        onOpenBackpack={onOpenBackpack}
        onSpeakPrompt={speakTarget}
        bannerTone="coral"
      />

      {/* Interactive Sky Stage */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 py-4 flex flex-col justify-between gap-6">
        {/* Floating Balloon Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 sm:gap-6 items-center justify-items-center my-auto py-4">
          {round.options.map((opt, idx) => {
            const isCaught = caughtLetter === opt.letter;
            const isWrong = shakeLetter === opt.letter;
            return (
              <button
                key={`${roundIdx}-${opt.letter}`}
                type="button"
                onClick={() => handlePickBalloon(opt.letter)}
                style={{ animationDelay: `${idx * 0.35}s` }}
                className={`animate-balloon-bob group flex flex-col items-center cursor-pointer transition-transform duration-200 ${
                  isCaught ? 'scale-110 opacity-0' : 'hover:scale-105'
                } ${isWrong ? 'scale-95 opacity-70' : ''}`}
              >
                {/* Colorful Balloon Cluster */}
                <div className="flex items-end -mb-2">
                  <span
                    className="w-8 h-10 rounded-full border-2 border-white/60 shadow-md -mr-2"
                    style={{ backgroundColor: opt.color }}
                  />
                  <span className="w-10 h-12 rounded-full bg-[#FFC23C] border-2 border-white/70 shadow-md z-10 flex items-center justify-center text-lg">
                    {opt.creatureEmoji}
                  </span>
                  <span className="w-8 h-10 rounded-full bg-[#38BDF8] border-2 border-white/60 shadow-md -ml-2" />
                </div>

                {/* Hanging Letter Card */}
                <div className="w-28 h-32 sm:w-32 sm:h-36 rounded-3xl bg-[#FFFDF7] border-4 border-[#F0D39C] shadow-[0_14px_26px_rgba(23,54,84,0.22)] flex items-center justify-center group-hover:border-[#F59E0B] transition-colors">
                  <span
                    className="text-6xl sm:text-7xl font-black leading-none"
                    style={{ color: opt.color }}
                  >
                    {opt.letter}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Grassy Island Dock + Hoopoe Mascot + Target Letter Panel (matching Image 7) */}
        <div className="w-full flex flex-col md:flex-row items-center justify-between gap-4 pb-6">
          <div className="flex items-center gap-3.5 bg-[#FFFDF7]/95 border-2 border-[#E7CFA2] rounded-3xl px-4 py-3 shadow-lg">
            <HoopoeAvatar size="md" variant="welcome" />
            <div>
              <div className="text-xs font-extrabold text-[#119488]">
                صديقك الهدهد يقول:
              </div>
              <div className="text-sm sm:text-base font-black text-[#173654]">
                {feedback}
              </div>
            </div>
          </div>

          <div className="wood-panel rounded-3xl px-6 py-4 flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-[#8F531D]/70 border-2 border-[#6B3C12] flex items-center justify-center text-3xl font-black text-[#FFE29A]">
              {caughtLetter ? caughtLetter : '🧺'}
            </div>
            <div className="text-right">
              <div className="text-xs font-bold text-[#FFE8B6]">الحرف المطلوب</div>
              <div className="text-sm font-black text-white">{round.targetName}</div>
            </div>
            <div className="w-16 h-16 rounded-full bg-[#FFFDF7] border-4 border-[#27BEB0] shadow-inner flex items-center justify-center text-4xl font-black text-[#0F6E65]">
              {round.targetLetter}
            </div>
          </div>
        </div>
      </main>

      {finished && (
        <GameVictoryModal
          titleAr="أحسنت في بالونات الحروف!"
          subtitleAr="جمعت كل الحروف العربية في سلة الهدهد ببراعة."
          starsEarned={30}
          onPlayAgain={resetGame}
          onBackToMap={() => onNavigate('world-map')}
          nextActionLabel="اللعبة التالية: صيد الحروف 🎣"
          onNextAction={() => onNavigate('letter-fishing')}
        />
      )}
    </div>
  );
}

/* ============================================================================
 * SCREEN 9: صيد الحروف (Image 12)
 * ============================================================================ */
export function LetterFishingGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: BaseGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [caughtIds, setCaughtIds] = useState<string[]>([]);
  const [timer, setTimer] = useState(45);
  const [statusMsg, setStatusMsg] = useState('اضغط على الحرف المطلوب في النهر لاصطياده بالشبكة!');
  const [finished, setFinished] = useState(false);

  const round = LETTER_FISHING_ROUNDS[roundIdx];
  const targetTotal = round.riverLetters.filter(
    (item) => item.letter === round.targetLetter
  ).length;
  const caughtTargets = round.riverLetters.filter(
    (item) => item.letter === round.targetLetter && caughtIds.includes(item.id)
  ).length;

  useEffect(() => {
    if (finished) return;
    const id = window.setInterval(() => {
      setTimer((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [finished]);

  const handleCatch = (item: { id: string; letter: string }) => {
    if (caughtIds.includes(item.id) || finished) return;
    if (item.letter === round.targetLetter) {
      audioService.playSfx('success');
      fireMiniConfetti();
      const nextCaught = [...caughtIds, item.id];
      setCaughtIds(nextCaught);
      const nextCount = round.riverLetters.filter(
        (r) => r.letter === round.targetLetter && nextCaught.includes(r.id)
      ).length;
      setStatusMsg(`صيد رائع! جمعت ${nextCount} من ${targetTotal} من حرف (${round.targetLetter})`);

      if (nextCount >= targetTotal) {
        void audioService.speak(`ممتاز! اصطدت كل حروف ${round.targetLetter}`);
        window.setTimeout(() => {
          if (roundIdx + 1 < LETTER_FISHING_ROUNDS.length) {
            setRoundIdx((i) => i + 1);
            setCaughtIds([]);
            setTimer(45);
          } else {
            onAwardStars(35, 'arabic', 'letter-fishing');
            setFinished(true);
          }
        }, 900);
      }
    } else {
      audioService.playSfx('hint');
      setStatusMsg(`هذا حرف (${item.letter}) — نحن نصطاد حرف (${round.targetLetter})!`);
    }
  };

  const handleQuickNetCatch = () => {
    const nextMatch = round.riverLetters.find(
      (r) => r.letter === round.targetLetter && !caughtIds.includes(r.id)
    );
    if (nextMatch) {
      handleCatch(nextMatch);
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col bg-gradient-to-b from-[#7CD2F4] via-[#41B6D9] to-[#1A84A8]">
      <img
        src={MUALLIMI_ASSETS['letter-fishing']}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none"
      />

      <GameHudBar
        titleAr="صيد الحروف"
        subtitleAr={round.targetTitle}
        stars={stars + caughtTargets * 10}
        progressLabel={`${caughtTargets}/${targetTotal}`}
        timerSeconds={timer}
        onBack={() => onNavigate('level-path')}
        onOpenBackpack={onOpenBackpack}
        onSpeakPrompt={() => void audioService.speak(round.targetTitle)}
        bannerTone="amber"
      />

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 pb-8 pt-2 flex flex-col justify-between gap-4">
        {/* Top Row: Target Letter Card + Status */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="bg-[#FFFDF7]/95 border-2 border-[#E7CFA2] rounded-3xl px-4 py-2.5 shadow-md flex items-center gap-3">
            <HoopoeAvatar size="sm" variant="welcome" />
            <span className="text-sm font-black text-[#173654]">{statusMsg}</span>
          </div>

          <div className="w-24 h-24 rounded-3xl bg-[#FFFDF7] border-4 border-[#B87734] shadow-lg flex flex-col items-center justify-center relative">
            <span className="text-5xl font-black text-[#173654] leading-none">
              {round.targetLetter}
            </span>
            <CheckCircle2 className="w-6 h-6 text-[#16A34A] fill-white absolute -top-2 -left-2" />
          </div>
        </div>

        {/* Sparkling River Arena with Bobbing Letters */}
        <div className="relative flex-1 min-h-[290px] sm:min-h-[340px] rounded-[2rem] border-4 border-[#B8E8F8] bg-gradient-to-b from-[#69D2EC]/85 via-[#38A9CA]/90 to-[#1B7C9F]/95 shadow-inner overflow-hidden">
          {/* Decorative water ripples & fish */}
          <span className="absolute bottom-6 left-8 text-3xl opacity-80 select-none">🐟</span>
          <span className="absolute top-6 right-10 text-3xl opacity-75 select-none">🪷</span>

          {round.riverLetters.map((item, idx) => {
            const caught = caughtIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                disabled={caught}
                onClick={() => handleCatch(item)}
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  animationDelay: `${idx * 0.4}s`,
                }}
                className={`animate-gentle-float absolute -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-white shadow-[0_12px_24px_rgba(10,55,78,0.35)] flex items-center justify-center transition-all cursor-pointer ${
                  caught
                    ? 'scale-0 opacity-0 pointer-events-none'
                    : 'hover:scale-115 active:scale-95'
                }`}
              >
                <span
                  className="w-full h-full rounded-full flex items-center justify-center text-4xl sm:text-5xl font-black text-white"
                  style={{ backgroundColor: item.color }}
                >
                  {item.letter}
                </span>
              </button>
            );
          })}
        </div>

        {/* Wooden Pier & Baskets Bar (matching Image 12) */}
        <div className="wood-panel rounded-3xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            {round.baskets.map((basketLetter) => {
              const isTarget = basketLetter === round.targetLetter;
              return (
                <div
                  key={basketLetter}
                  className={`px-4 py-2.5 rounded-2xl border-2 flex items-center gap-2.5 ${
                    isTarget
                      ? 'bg-[#FFF4D1] border-[#FFC23C] text-[#173654] shadow-md'
                      : 'bg-[#8E531E]/75 border-[#6B3C12] text-[#FFE8B6]'
                  }`}
                >
                  <span className="text-2xl font-black">{basketLetter}</span>
                  <span className="text-xs font-extrabold">
                    {isTarget ? `سلة الصيد (${caughtTargets}/${targetTotal})` : 'سلة'}
                  </span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleQuickNetCatch}
            className="px-6 py-3 rounded-2xl btn-muallimi-orange font-black text-lg cursor-pointer whitespace-nowrap"
          >
            🥅 اصطد!
          </button>
        </div>
      </main>

      {finished && (
        <GameVictoryModal
          titleAr="صياد الحروف البطل!"
          subtitleAr="اصطدت كل الحروف من النهر بنجاح باهر."
          starsEarned={35}
          onPlayAgain={() => {
            setRoundIdx(0);
            setCaughtIds([]);
            setTimer(45);
            setFinished(false);
          }}
          onBackToMap={() => onNavigate('world-map')}
          nextActionLabel="اللعبة التالية: قطار الكلمات 🚂"
          onNextAction={() => onNavigate('word-train')}
        />
      )}
    </div>
  );
}

/* ============================================================================
 * SCREEN 10: قطار الكلمات (Image 15)
 * ============================================================================ */
export function WordTrainGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: BaseGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [slots, setSlots] = useState<Array<string | null>>([]);
  const [feedback, setFeedback] = useState('اضغط على الحرف الناقص لإكمال الكلمة في القطار!');
  const [finished, setFinished] = useState(false);

  const round = WORD_TRAIN_ROUNDS[roundIdx];

  useEffect(() => {
    const initial = round.letters.map((l, idx) =>
      round.prefilledIndices.includes(idx) ? l : null
    );
    setSlots(initial);
    setFeedback(`أكمل حروف كلمة (${round.displayWord}) في عربات القطار!`);
  }, [roundIdx, round]);

  const handleTileClick = (letter: string) => {
    if (finished) return;
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;

    if (round.letters[emptyIdx] === letter) {
      audioService.playSfx('success');
      const nextSlots = [...slots];
      nextSlots[emptyIdx] = letter;
      setSlots(nextSlots);

      if (nextSlots.every((s) => s !== null)) {
        fireMiniConfetti();
        audioService.playSfx('celebrate');
        setFeedback(`ممتاز! كوّنت كلمة «${round.displayWord}» بنجاح!`);
        void audioService.speak(`رائع! ${round.displayWord}`);

        window.setTimeout(() => {
          if (roundIdx + 1 < WORD_TRAIN_ROUNDS.length) {
            setRoundIdx((i) => i + 1);
          } else {
            onAwardStars(40, 'arabic', 'word-train');
            setFinished(true);
          }
        }, 1050);
      } else {
        setFeedback('أحسنت! اختر الحرف التالي لإكمال العربة.');
      }
    } else {
      audioService.playSfx('hint');
      setFeedback(`حاول مجدداً! الحرف الناقص في هذه العربة هو حرف آخر من كلمة (${round.displayWord}).`);
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col bg-gradient-to-b from-[#FCE9C3] via-[#E5F2D6] to-[#98CA69]">
      <img
        src={MUALLIMI_ASSETS['word-train']}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none"
      />

      <GameHudBar
        titleAr="قطار الكلمات"
        subtitleAr="رتب الحروف لتكوين الكلمة!"
        stars={stars + roundIdx * 10}
        progressLabel={`${roundIdx + 1}/${WORD_TRAIN_ROUNDS.length}`}
        onBack={() => onNavigate('level-path')}
        onOpenBackpack={onOpenBackpack}
        onSpeakPrompt={() => void audioService.speak(`رتب حروف كلمة ${round.displayWord}`)}
        bannerTone="parchment"
      />

      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 py-4 flex flex-col items-center justify-between gap-6">
        {/* Illuminated Marquee Signboard (matching Image 15: كلمة: دَار) */}
        <div className="px-8 py-4 rounded-3xl bg-[#FFFDF7] border-[5px] border-[#E09A41] shadow-[0_12px_28px_rgba(125,75,22,0.22)] flex items-center gap-4">
          <span className="text-4xl sm:text-5xl">{round.emoji}</span>
          <div className="text-3xl sm:text-4xl font-black text-[#5C3410]">
            كلمة: <span className="text-[#C7650A]">{round.displayWord}</span>
          </div>
        </div>

        {/* Railway Train & Wagons */}
        <div className="w-full flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-end justify-center gap-3 sm:gap-4">
            {/* Colorful Train Engine */}
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] border-4 border-[#FDE047] shadow-xl flex flex-col items-center justify-center text-white relative">
              <span className="text-4xl">🚂</span>
              <span className="text-[11px] font-black mt-0.5">قطار مُعلمي</span>
            </div>

            {/* Letter Wagons (RTL reading order) */}
            {slots.map((val, idx) => {
              const isNextEmpty =
                val === null && slots.findIndex((s) => s === null) === idx;
              return (
                <div
                  key={`${roundIdx}-slot-${idx}`}
                  className={`w-24 h-24 sm:w-28 sm:h-28 rounded-3xl border-4 flex items-center justify-center shadow-lg transition-all ${
                    val
                      ? 'bg-[#F8DC9F] border-[#9C5C1D] text-[#4E2A0B]'
                      : isNextEmpty
                        ? 'bg-[#FFF5D6] border-dashed border-[#F59E0B] ring-4 ring-amber-300/60'
                        : 'bg-[#E5C691]/80 border-[#A3692B] text-[#7A5124]'
                  }`}
                >
                  <span className="text-5xl sm:text-6xl font-black">
                    {val ?? '؟'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Wooden Railway Track */}
          <div className="w-full max-w-3xl h-3 rounded-full bg-[#7C4718] border-y-2 border-[#D49B59] shadow-sm" />

          <div className="bg-[#FFFDF7]/95 border border-[#E7CFA2] rounded-2xl px-4 py-2 text-sm font-bold text-[#173654] flex items-center gap-2.5 shadow-sm">
            <HoopoeAvatar size="sm" variant="welcome" />
            <span>{feedback}</span>
          </div>
        </div>

        {/* Bottom Wooden Tray of Letter Blocks (matching Image 15) */}
        <div className="wood-panel rounded-3xl p-4 sm:p-5 w-full max-w-2xl">
          <div className="grid grid-cols-5 gap-2.5 sm:gap-4">
            {round.trayLetters.map((letter, idx) => (
              <button
                key={`${roundIdx}-tray-${idx}`}
                type="button"
                onClick={() => handleTileClick(letter)}
                className="h-16 sm:h-20 rounded-2xl bg-gradient-to-b from-[#FCE6B6] to-[#E6B86E] border-[3px] border-[#8A5019] shadow-[0_5px_0_#6B3C12] hover:brightness-105 active:translate-y-1 text-3xl sm:text-4xl font-black text-[#4B280A] flex items-center justify-center cursor-pointer transition-all"
              >
                {letter}
              </button>
            ))}
          </div>
        </div>
      </main>

      {finished && (
        <GameVictoryModal
          titleAr="مهندس الكلمات البطل!"
          subtitleAr="أكملت جميع عربات قطار الكلمات لقراءتي الصف الأول."
          starsEarned={40}
          onPlayAgain={() => {
            setRoundIdx(0);
            setFinished(false);
          }}
          onBackToMap={() => onNavigate('world-map')}
          nextActionLabel="انتقل إلى مصنع الأرقام 🚂"
          onNextAction={() => onNavigate('number-factory')}
        />
      )}
    </div>
  );
}

/* ============================================================================
 * SCREEN 11: ABC Balloon Pop (Image 10)
 * ============================================================================ */
export function AbcBalloonPopGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: BaseGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [popped, setPopped] = useState(false);
  const [hintMsg, setHintMsg] = useState<string>('اختر البالون الذي يحمل الحرف الصحيح!');
  const [finished, setFinished] = useState(false);

  const round = ABC_BALLOON_ROUNDS[roundIdx];

  const speakRound = () => {
    void audioService.speak(`${round.letter} is for ${round.word}`, { lang: 'en-GB' });
  };

  useEffect(() => {
    setPopped(false);
    setHintMsg(`MATCH: Letter ${round.letter} → ${round.word} ${round.emoji}`);
  }, [roundIdx, round]);

  const handlePop = (letter: string) => {
    if (popped || finished) return;
    if (letter === round.letter) {
      audioService.playSfx('celebrate');
      fireMiniConfetti();
      setPopped(true);
      setHintMsg(`Great job! ${round.letter} → ${round.word} ${round.emoji}`);
      void audioService.speak(`Great job! ${round.letter} for ${round.word}`, {
        lang: 'en-GB',
      });

      window.setTimeout(() => {
        if (roundIdx + 1 < ABC_BALLOON_ROUNDS.length) {
          setRoundIdx((i) => i + 1);
        } else {
          onAwardStars(35, 'english', 'abc-balloon-pop');
          setFinished(true);
        }
      }, 950);
    } else {
      audioService.playSfx('hint');
      setHintMsg(`Almost! Look for letter ${round.letter} (${round.word})`);
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col bg-gradient-to-b from-[#FFF6DD] via-[#E8F6D5] to-[#98CF62]">
      <img
        src={MUALLIMI_ASSETS['abc-balloon-pop']}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none"
      />

      <GameHudBar
        titleAr="ABC Balloon Pop"
        subtitleAr={`اختر الحرف المطابق! (${round.letter} - ${round.word})`}
        stars={stars + roundIdx * 10}
        progressLabel={`Level 2 · ${roundIdx + 1}/${ABC_BALLOON_ROUNDS.length}`}
        onBack={() => onNavigate('world-map')}
        onOpenBackpack={onOpenBackpack}
        onSpeakPrompt={speakRound}
        bannerTone="amber"
      />

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 py-4 flex flex-col justify-between gap-6">
        {/* Top Target English Card (matching Image 10 top right: A APPLE) */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 bg-[#FFFDF7]/95 border-2 border-[#E7CFA2] rounded-3xl px-4 py-2.5 shadow-sm">
            <Wand2 className="w-5 h-5 text-[#F59E0B]" />
            <span className="text-sm font-black text-[#173654]" dir="ltr">
              {hintMsg}
            </span>
          </div>

          <div
            dir="ltr"
            className="w-28 rounded-3xl bg-[#FFFDF7] border-4 border-[#B87734] shadow-lg p-3 text-center shrink-0"
          >
            <div className="text-5xl font-black text-[#DC2626] leading-none">
              {round.letter}
            </div>
            <div className="text-xs font-black text-[#173654] tracking-wider mt-1">
              {round.word}
            </div>
          </div>
        </div>

        {/* Floating English Balloons */}
        <div
          dir="ltr"
          className="flex flex-wrap items-center justify-center gap-5 sm:gap-8 my-auto py-4"
        >
          {round.balloons.map((b, idx) => {
            const isTargetPopped = popped && b.letter === round.letter;
            return (
              <button
                key={`${roundIdx}-${b.letter}`}
                type="button"
                onClick={() => handlePop(b.letter)}
                style={{ animationDelay: `${idx * 0.3}s` }}
                className={`animate-balloon-bob flex flex-col items-center cursor-pointer transition-all duration-200 ${
                  isTargetPopped ? 'scale-125 opacity-0' : 'hover:scale-110'
                }`}
              >
                <div
                  style={{ backgroundColor: b.color }}
                  className="w-24 h-28 sm:w-28 sm:h-32 rounded-[50%_50%_46%_46%] border-4 border-white/75 shadow-[0_14px_26px_rgba(23,54,84,0.24)] flex flex-col items-center justify-center text-white relative"
                >
                  <span className="text-4xl sm:text-5xl font-black leading-none drop-shadow">
                    {b.letter}
                  </span>
                  <span className="text-xl mt-1">{b.emoji}</span>
                </div>
                <div className="w-0.5 h-10 bg-[#8B6A42]/60" />
              </button>
            );
          })}
        </div>

        {/* Bottom Match Progress Wooden Panel (matching Image 10) */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pb-4">
          <div className="wood-panel rounded-3xl px-6 py-4 flex items-center gap-4">
            <span className="text-4xl bg-[#FFFDF7] w-14 h-14 rounded-2xl flex items-center justify-center border-2 border-[#E7CFA2]">
              {round.emoji}
            </span>
            <div dir="ltr" className="text-left">
              <div className="font-black text-base sm:text-lg text-[#FFFDF7]">
                MATCH: Letter {round.letter} → {round.word}
              </div>
              <div className="flex items-center gap-2 mt-1.5">
                {ABC_BALLOON_ROUNDS.map((r, i) => (
                  <span
                    key={r.letter}
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black border-2 ${
                      i < roundIdx || (i === roundIdx && popped)
                        ? 'bg-[#22C55E] border-white text-white'
                        : 'bg-[#FFF5DC] border-[#D9A760] text-[#7A5124]'
                    }`}
                  >
                    {r.letter}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {finished && (
        <GameVictoryModal
          titleAr="Wonderful! أبدعت في الحروف الإنجليزية"
          subtitleAr="طابقت جميع الحروف الإنجليزية مع صورها بنجاح!"
          starsEarned={35}
          onPlayAgain={() => {
            setRoundIdx(0);
            setFinished(false);
          }}
          onBackToMap={() => onNavigate('world-map')}
          nextActionLabel="اللعبة التالية: English Word Flight ✈️"
          onNextAction={() => onNavigate('english-flight')}
        />
      )}
    </div>
  );
}

/* ============================================================================
 * SCREEN 12: English Word Flight (Image 8)
 * Interactive airplane flying through golden letter rings (click rings OR steer!)
 * ============================================================================ */
export function EnglishWordFlightGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: BaseGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [collected, setCollected] = useState<string[]>([]);
  const [planeSlotIdx, setPlaneSlotIdx] = useState(0);
  const [fuel, setFuel] = useState(100);
  const [finished, setFinished] = useState(false);

  const round = ENGLISH_FLIGHT_ROUNDS[roundIdx];
  const nextNeeded = round.word[collected.length] || '';

  // Stable shuffled ring choices for each round
  const ringLetters = useMemo(() => {
    const letters = [...round.word.split(''), ...round.decoyLetters];
    return letters;
  }, [round]);

  useEffect(() => {
    setCollected([]);
    setPlaneSlotIdx(0);
    setFuel(100);
  }, [roundIdx]);

  const handleFlyThroughRing = (letter: string, idx: number) => {
    if (finished) return;
    setPlaneSlotIdx(idx);

    if (letter === nextNeeded) {
      audioService.playSfx('success');
      const next = [...collected, letter];
      setCollected(next);
      setFuel((f) => Math.min(100, f + 10));

      if (next.length === round.word.length) {
        fireMiniConfetti();
        audioService.playSfx('celebrate');
        void audioService.speak(`Awesome! ${round.word}`, { lang: 'en-GB' });
        window.setTimeout(() => {
          if (roundIdx + 1 < ENGLISH_FLIGHT_ROUNDS.length) {
            setRoundIdx((i) => i + 1);
          } else {
            onAwardStars(45, 'english', 'english-flight');
            setFinished(true);
          }
        }, 1000);
      }
    } else {
      audioService.playSfx('hint');
      setFuel((f) => Math.max(25, f - 12));
    }
  };

  const movePlane = (dir: -1 | 1) => {
    audioService.playSfx('click');
    setPlaneSlotIdx((prev) => {
      const next = Math.max(0, Math.min(ringLetters.length - 1, prev + dir));
      return next;
    });
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col bg-gradient-to-b from-[#6CC4F2] via-[#BDE7FA] to-[#FFF4DF]">
      <img
        src={MUALLIMI_ASSETS['english-flight']}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none"
      />

      <GameHudBar
        titleAr="English Word Flight"
        subtitleAr={`اجمع الحروف لتهجئة الكلمة: ${round.word} (${round.arabicHint})`}
        stars={stars + roundIdx * 15}
        progressLabel={`${roundIdx + 1}/${ENGLISH_FLIGHT_ROUNDS.length}`}
        onBack={() => onNavigate('world-map')}
        onOpenBackpack={onOpenBackpack}
        onSpeakPrompt={() =>
          void audioService.speak(`Spell the word ${round.word}`, { lang: 'en-GB' })
        }
        bannerTone="amber"
      />

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 py-4 flex flex-col justify-between gap-5">
        {/* Top Row: Fuel Bar + Word Slots + Picture Card (matching Image 8) */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Fuel Meter */}
          <div className="bg-[#FFFDF7]/95 border-2 border-[#E7CFA2] rounded-2xl px-4 py-2.5 shadow-sm flex items-center gap-3">
            <Fuel className="w-5 h-5 text-[#DC2626]" />
            <div className="w-32 h-3.5 rounded-full bg-[#EFE2C6] overflow-hidden border border-[#D4B98A]">
              <div
                style={{ width: `${fuel}%` }}
                className="h-full bg-gradient-to-l from-[#F59E0B] to-[#FACC15] transition-all duration-300"
              />
            </div>
            <Star className="w-5 h-5 fill-[#F59E0B] text-[#D97706]" />
          </div>

          {/* Word Slots & Target Picture Card */}
          <div dir="ltr" className="flex items-center gap-3">
            <div className="wood-panel rounded-2xl px-3.5 py-2 flex items-center gap-2">
              {round.word.split('').map((_, idx) => (
                <div
                  key={idx}
                  className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center font-black text-2xl ${
                    collected[idx]
                      ? 'bg-[#FFC23C] border-[#FFF2B2] text-[#4B280A]'
                      : 'bg-[#7A4517]/75 border-[#5E330D] text-[#D9A760]'
                  }`}
                >
                  {collected[idx] || '?'}
                </div>
              ))}
            </div>
            <div className="w-16 h-16 rounded-2xl bg-[#FFFDF7] border-2 border-[#E7CFA2] shadow-md flex flex-col items-center justify-center">
              <span className="text-3xl leading-none">{round.emoji}</span>
              <span className="text-[11px] font-black text-[#173654] mt-0.5">
                {round.word}
              </span>
            </div>
          </div>
        </div>

        {/* Golden Sky Letter Rings */}
        <div
          dir="ltr"
          className="flex flex-wrap items-center justify-center gap-5 sm:gap-7 my-auto py-4"
        >
          {ringLetters.map((letter, idx) => {
            const isNext = letter === nextNeeded;
            const isSelected = idx === planeSlotIdx;
            return (
              <button
                key={`${roundIdx}-ring-${idx}`}
                type="button"
                onClick={() => handleFlyThroughRing(letter, idx)}
                style={{ animationDelay: `${idx * 0.25}s` }}
                className={`animate-gentle-float w-24 h-24 sm:w-28 sm:h-28 rounded-full border-[7px] flex items-center justify-center font-black text-4xl sm:text-5xl transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#FFD84D] bg-gradient-to-b from-[#FFF9DB] to-[#FFE28A] text-[#B55B00] shadow-[0_0_28px_rgba(255,194,60,0.8)] scale-110'
                    : isNext
                      ? 'border-[#F59E0B] bg-white/90 text-[#D97706] shadow-[0_10px_24px_rgba(245,158,11,0.35)] hover:scale-105'
                      : 'border-[#E7CFA2] bg-white/80 text-[#5C7085] hover:scale-105'
                }`}
              >
                {letter}
              </button>
            );
          })}
        </div>

        {/* Bottom Pilot Cockpit & Steering Controls (matching Image 8) */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
          <div className="flex items-center gap-3 bg-[#FFFDF7]/95 border-2 border-[#E7CFA2] rounded-3xl px-4 py-3 shadow-md">
            <div className="w-12 h-12 rounded-2xl bg-[#129B8E] text-white flex items-center justify-center">
              <Plane className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#0F8A7F]">
                الحرف التالي في الكلمة
              </div>
              <div className="text-base font-black text-[#173654]">
                حلّق عبر الحلقة الذهبية للحرف ({nextNeeded || '✓'})
              </div>
            </div>
          </div>

          <div dir="ltr" className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => movePlane(-1)}
              className="w-14 h-14 rounded-full bg-[#FFF7E2] border-4 border-[#B87734] text-[#7D4B16] flex items-center justify-center shadow-md hover:bg-[#FFEBB8] cursor-pointer"
              aria-label="يسار"
            >
              <ChevronLeft className="w-7 h-7 stroke-[3]" />
            </button>
            <button
              type="button"
              onClick={() =>
                handleFlyThroughRing(ringLetters[planeSlotIdx], planeSlotIdx)
              }
              className="h-14 px-5 rounded-2xl btn-muallimi-orange font-black text-base flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-5 h-5" />
              <span>التقط ({ringLetters[planeSlotIdx]})</span>
            </button>
            <button
              type="button"
              onClick={() => movePlane(1)}
              className="w-14 h-14 rounded-full bg-[#FFF7E2] border-4 border-[#B87734] text-[#7D4B16] flex items-center justify-center shadow-md hover:bg-[#FFEBB8] cursor-pointer"
              aria-label="يمين"
            >
              <ChevronRight className="w-7 h-7 stroke-[3]" />
            </button>
          </div>
        </div>
      </main>

      {finished && (
        <GameVictoryModal
          titleAr="كابتن الطيران البطل!"
          subtitleAr="حلّقت عبر جميع الحلقات الذهبية وهجّيت الكلمات الإنجليزية ببراعة."
          starsEarned={45}
          onPlayAgain={() => {
            setRoundIdx(0);
            setFinished(false);
          }}
          onBackToMap={() => onNavigate('world-map')}
          nextActionLabel="انتقل إلى الامتحان السنوي 🏆"
          onNextAction={() => onNavigate('annual-exam')}
        />
      )}
    </div>
  );
}
