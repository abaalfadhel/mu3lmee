import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Check, Flame, HeartHandshake, Leaf, Sparkles } from 'lucide-react';
import {
  ETHICS_SCENARIOS,
  MOSQUE_QUESTIONS,
  MUALLIMI_ASSETS,
  NUMBER_FACTORY_ROUNDS,
  VOLCANO_SPECIMENS,
  toArabicDigits,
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

function celebratePop() {
  try {
    void confetti({
      particleCount: 50,
      spread: 68,
      origin: { y: 0.65 },
      colors: ['#FFC23C', '#14B8A6', '#22C55E', '#F97316'],
    });
  } catch {
    // Ignore
  }
}

/* ============================================================================
 * SCREEN 13: مصنع الأرقام (Image 14)
 * ============================================================================ */
export function NumberFactoryGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: BaseGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('عدّ التفاحات الحمراء والخضراء في عربتي القطار!');
  const [finished, setFinished] = useState(false);

  const round = NUMBER_FACTORY_ROUNDS[roundIdx];

  useEffect(() => {
    setSelectedChoice(null);
    setFeedback(
      `${round.questionAr} (${toArabicDigits(round.redApples)} حمراء + ${toArabicDigits(round.greenApples)} خضراء)`
    );
  }, [roundIdx, round]);

  const handleAnswer = (val: number) => {
    if (selectedChoice === round.answer || finished) return;
    setSelectedChoice(val);
    if (val === round.answer) {
      audioService.playSfx('celebrate');
      celebratePop();
      setFeedback(`إجابة عبقرية! المجموع هو ${toArabicDigits(round.answer)} تفاحات!`);
      void audioService.speak(`ممتاز! المجموع ${round.answer}`);

      window.setTimeout(() => {
        if (roundIdx + 1 < NUMBER_FACTORY_ROUNDS.length) {
          setRoundIdx((i) => i + 1);
        } else {
          onAwardStars(40, 'math', 'number-factory');
          setFinished(true);
        }
      }, 950);
    } else {
      audioService.playSfx('hint');
      setFeedback('هيا نعدّ التفاحات واحدة تلو الأخرى معاً ثم نحاول مجدداً!');
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col bg-gradient-to-b from-[#FCECC9] via-[#F7DFB2] to-[#E6C188]">
      <img
        src={MUALLIMI_ASSETS['number-factory']}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none"
      />

      <GameHudBar
        titleAr="مصنع الأرقام"
        subtitleAr={round.questionAr}
        stars={stars + roundIdx * 10}
        progressLabel={`${roundIdx + 1}/${NUMBER_FACTORY_ROUNDS.length}`}
        onBack={() => onNavigate('world-map')}
        onOpenBackpack={onOpenBackpack}
        onSpeakPrompt={() =>
          void audioService.speak(
            `${round.questionAr} لدينا ${round.redApples} تفاحات حمراء و ${round.greenApples} تفاحات خضراء`
          )
        }
        bannerTone="amber"
      />

      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 py-4 flex flex-col items-center justify-between gap-6">
        {/* Status speech bubble */}
        <div className="bg-[#FFFDF7]/95 border-2 border-[#E7CFA2] rounded-3xl px-5 py-3 shadow-md flex items-center gap-3">
          <HoopoeAvatar size="sm" variant="welcome" />
          <span className="text-sm sm:text-base font-black text-[#173654]">
            {feedback}
          </span>
        </div>

        {/* Factory Conveyor Belt & Two Wooden Apple Wagons (matching Image 14) */}
        <div className="w-full flex flex-col items-center gap-3 my-auto">
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            {/* Wagon 1: Red Apples */}
            <div className="rounded-3xl bg-[#D99B58] border-4 border-[#7C4718] p-4 sm:p-5 shadow-xl min-w-[165px]">
              <div className="flex flex-wrap items-center justify-center gap-2 max-w-[180px] mx-auto">
                {Array.from({ length: round.redApples }).map((_, i) => (
                  <span key={i} className="text-4xl sm:text-5xl drop-shadow">
                    🍎
                  </span>
                ))}
              </div>
              <div className="mt-2 text-center text-sm font-black text-[#FFFDF7]">
                {toArabicDigits(round.redApples)} حمراء
              </div>
            </div>

            {/* Plus Sign */}
            <div className="w-14 h-14 rounded-2xl btn-muallimi-orange font-black text-4xl flex items-center justify-center select-none">
              +
            </div>

            {/* Wagon 2: Green Apples */}
            <div className="rounded-3xl bg-[#D99B58] border-4 border-[#7C4718] p-4 sm:p-5 shadow-xl min-w-[155px]">
              <div className="flex flex-wrap items-center justify-center gap-2 max-w-[170px] mx-auto">
                {Array.from({ length: round.greenApples }).map((_, i) => (
                  <span key={i} className="text-4xl sm:text-5xl drop-shadow">
                    🍏
                  </span>
                ))}
              </div>
              <div className="mt-2 text-center text-sm font-black text-[#FFFDF7]">
                {toArabicDigits(round.greenApples)} خضراء
              </div>
            </div>

            {/* Toy Train Engine */}
            <div className="hidden sm:flex w-24 h-24 rounded-3xl bg-gradient-to-b from-[#EF4444] to-[#B91C1C] border-4 border-[#FDE047] shadow-xl items-center justify-center text-5xl">
              🚂
            </div>
          </div>

          {/* Industrial Conveyor Belt */}
          <div className="w-full max-w-3xl h-5 rounded-full bg-[#6E7C8B] border-y-4 border-[#4A5563] shadow-md flex items-center justify-around px-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((r) => (
              <span
                key={r}
                className="w-2.5 h-2.5 rounded-full bg-[#CBD5E1] inline-block"
              />
            ))}
          </div>
        </div>

        {/* Bottom 3-Button Glowing Wooden Answer Deck (matching Image 14: ٦ · ٥ · ٤) */}
        <div className="wood-panel rounded-3xl p-4 sm:p-5 w-full max-w-lg mb-4">
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {round.choices.map((choice, idx) => {
              const isPickedCorrect = selectedChoice === choice && choice === round.answer;
              const isPickedWrong = selectedChoice === choice && choice !== round.answer;
              const styleClass =
                idx === 0
                  ? 'btn-muallimi-orange'
                  : idx === 1
                    ? 'bg-gradient-to-b from-[#FFE66D] via-[#FFC23C] to-[#EA8E00] border-[3px] border-[#FFF7CC] shadow-[0_6px_0_#A65E00] text-white'
                    : 'btn-muallimi-teal';
              return (
                <button
                  key={`${roundIdx}-${choice}`}
                  type="button"
                  onClick={() => handleAnswer(choice)}
                  className={`h-20 sm:h-24 rounded-2xl font-black text-4xl sm:text-5xl flex items-center justify-center cursor-pointer transition-all ${styleClass} ${
                    isPickedCorrect ? 'ring-4 ring-emerald-300 scale-105' : ''
                  } ${isPickedWrong ? 'opacity-60 scale-95' : ''}`}
                >
                  {toArabicDigits(choice)}
                </button>
              );
            })}
          </div>
        </div>
      </main>

      {finished && (
        <GameVictoryModal
          titleAr="عبقري مصنع الأرقام!"
          subtitleAr="أنهيت جميع عمليات العدّ والجمع بدقة وسرعة مذهلة."
          starsEarned={40}
          onPlayAgain={() => {
            setRoundIdx(0);
            setFinished(false);
          }}
          onBackToMap={() => onNavigate('world-map')}
          nextActionLabel="انتقل إلى مختبر البركان 🌋"
          onNextAction={() => onNavigate('volcano-lab')}
        />
      )}
    </div>
  );
}

/* ============================================================================
 * SCREEN 14: مختبر البركان (Image 16)
 * Living vs. Non-Living Classification onto Green & Teal Glowing Pedestals
 * ============================================================================ */
export function VolcanoLabGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: BaseGameProps) {
  const [idx, setIdx] = useState(0);
  const [livingItems, setLivingItems] = useState<Array<{ nameAr: string; emoji: string }>>([
    { nameAr: 'قطة', emoji: '🐱' },
    { nameAr: 'فراشة', emoji: '🦋' },
  ]);
  const [nonLivingItems, setNonLivingItems] = useState<
    Array<{ nameAr: string; emoji: string }>
  >([
    { nameAr: 'حجر', emoji: '🪨' },
    { nameAr: 'سيارة', emoji: '🚗' },
  ]);
  const [feedback, setFeedback] = useState('هل هذه البطاقة كائن حي أم شيء غير حي؟');
  const [timer, setTimer] = useState(85);
  const [finished, setFinished] = useState(false);

  const specimen = VOLCANO_SPECIMENS[idx];

  useEffect(() => {
    if (finished) return;
    const id = window.setInterval(() => setTimer((t) => (t > 0 ? t - 1 : 0)), 1000);
    return () => window.clearInterval(id);
  }, [finished]);

  const handleSort = (choice: 'living' | 'nonliving') => {
    if (finished) return;
    if (choice === specimen.category) {
      audioService.playSfx('celebrate');
      celebratePop();
      setFeedback(specimen.explanationAr);
      void audioService.speak(specimen.explanationAr);

      if (choice === 'living') {
        setLivingItems((prev) => [
          ...prev,
          { nameAr: specimen.nameAr, emoji: specimen.emoji },
        ]);
      } else {
        setNonLivingItems((prev) => [
          ...prev,
          { nameAr: specimen.nameAr, emoji: specimen.emoji },
        ]);
      }

      window.setTimeout(() => {
        if (idx + 1 < VOLCANO_SPECIMENS.length) {
          setIdx((i) => i + 1);
          setFeedback('اختر المنصة الصحيحة للبطاقة الجديدة!');
        } else {
          onAwardStars(40, 'science', 'volcano-lab');
          setFinished(true);
        }
      }, 1150);
    } else {
      audioService.playSfx('hint');
      setFeedback(
        specimen.category === 'living'
          ? `فكر يا عالم! هل (${specimen.nameAr}) ينمو ويشرب الماء؟ إذن هو كائن حي!`
          : `فكر يا عالم! هل (${specimen.nameAr}) يأكل أو ينمو؟ لا، إنه شيء غير حي!`
      );
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col bg-gradient-to-b from-[#8ED2F0] via-[#E5DFD0] to-[#C89B6E]">
      <img
        src={MUALLIMI_ASSETS['volcano-lab']}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none select-none"
      />

      <GameHudBar
        titleAr="مختبر البركان"
        subtitleAr="صنّف الكائنات الحية والأشياء غير الحية!"
        stars={stars + idx * 10}
        progressLabel={`المستوى 3 · ${idx + 1}/${VOLCANO_SPECIMENS.length}`}
        timerSeconds={timer}
        onBack={() => onNavigate('world-map')}
        onOpenBackpack={onOpenBackpack}
        onSpeakPrompt={() =>
          void audioService.speak(`صنف هذه البطاقة: ${specimen.nameAr}. هل هي كائن حي أم شيء غير حي؟`)
        }
        bannerTone="navy"
      />

      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 py-4 flex flex-col items-center justify-between gap-6">
        {/* Center Active Specimen Card held by Lab Hoopoe */}
        <div className="flex flex-col items-center gap-4 my-auto">
          <div className="flex items-center gap-4">
            <div className="animate-gentle-float w-44 h-52 sm:w-52 sm:h-60 rounded-[2rem] bg-[#FFFDF7] border-[5px] border-[#F5C55B] shadow-[0_18px_36px_rgba(23,54,84,0.28)] flex flex-col items-center justify-center p-4 text-center">
              <span className="text-7xl sm:text-8xl mb-3">{specimen.emoji}</span>
              <span className="text-2xl sm:text-3xl font-black text-[#4B2E13]">
                {specimen.nameAr}
              </span>
            </div>

            <div className="hidden sm:flex flex-col items-center gap-2 max-w-xs">
              <HoopoeAvatar size="lg" variant="lab" />
              <div className="bg-[#FFFDF7]/95 border-2 border-[#E7CFA2] rounded-2xl px-4 py-2.5 text-sm font-bold text-[#173654] text-center shadow-md">
                {feedback}
              </div>
            </div>
          </div>

          <div className="sm:hidden bg-[#FFFDF7]/95 border-2 border-[#E7CFA2] rounded-2xl px-4 py-2 text-xs font-bold text-[#173654] text-center">
            {feedback}
          </div>
        </div>

        {/* Two Glowing Sorting Pedestals (matching Image 16: كائن حي vs شيء غير حي) */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-5 pb-6">
          {/* Green Living Pedestal */}
          <button
            type="button"
            onClick={() => handleSort('living')}
            className="group rounded-[2rem] p-5 bg-gradient-to-b from-[#69D85D] to-[#2CA33E] border-4 border-[#C4F9B9] shadow-[0_10px_0_#1D752A,0_18px_32px_rgba(29,117,42,0.3)] hover:scale-[1.02] active:translate-y-1 transition-all flex flex-col items-center gap-3 cursor-pointer"
          >
            <div className="flex items-center justify-center gap-2 min-h-[44px] flex-wrap">
              {livingItems.slice(-4).map((it, i) => (
                <span
                  key={i}
                  className="w-11 h-11 rounded-full bg-white/90 flex items-center justify-center text-2xl shadow-sm"
                  title={it.nameAr}
                >
                  {it.emoji}
                </span>
              ))}
            </div>
            <div className="px-6 py-2.5 rounded-2xl bg-[#1F832E] border-2 border-[#9CF39E] text-white font-black text-xl sm:text-2xl flex items-center gap-2">
              <Leaf className="w-6 h-6" />
              <span>كائن حي</span>
            </div>
          </button>

          {/* Teal Non-Living Pedestal */}
          <button
            type="button"
            onClick={() => handleSort('nonliving')}
            className="group rounded-[2rem] p-5 bg-gradient-to-b from-[#45C7DB] to-[#118FA3] border-4 border-[#B8F2FA] shadow-[0_10px_0_#0B6573,0_18px_32px_rgba(11,101,115,0.3)] hover:scale-[1.02] active:translate-y-1 transition-all flex flex-col items-center gap-3 cursor-pointer"
          >
            <div className="flex items-center justify-center gap-2 min-h-[44px] flex-wrap">
              {nonLivingItems.slice(-4).map((it, i) => (
                <span
                  key={i}
                  className="w-11 h-11 rounded-full bg-white/90 flex items-center justify-center text-2xl shadow-sm"
                  title={it.nameAr}
                >
                  {it.emoji}
                </span>
              ))}
            </div>
            <div className="px-6 py-2.5 rounded-2xl bg-[#0D7282] border-2 border-[#8EE8F5] text-white font-black text-xl sm:text-2xl flex items-center gap-2">
              <Flame className="w-6 h-6" />
              <span>شيء غير حي</span>
            </div>
          </button>
        </div>
      </main>

      {finished && (
        <GameVictoryModal
          titleAr="عالم مختبر البركان!"
          subtitleAr="صنّفت جميع الكائنات الحية والأشياء غير الحية بنجاح."
          starsEarned={40}
          onPlayAgain={() => {
            setIdx(0);
            setTimer(85);
            setFinished(false);
          }}
          onBackToMap={() => onNavigate('world-map')}
          nextActionLabel="انتقل إلى حديقة المسجد 🕌"
          onNextAction={() => onNavigate('mosque-garden')}
        />
      )}
    </div>
  );
}

/* ============================================================================
 * SCREEN 15: حديقة المسجد (Image 17)
 * ============================================================================ */
export function MosqueGardenGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: BaseGameProps) {
  const [qIdx, setQIdx] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string>(MOSQUE_QUESTIONS[0].promptAr);
  const [finished, setFinished] = useState(false);

  const q = MOSQUE_QUESTIONS[qIdx];

  useEffect(() => {
    setPickedId(null);
    setFeedback(q.promptAr);
  }, [qIdx, q.promptAr]);

  const handleSelectCard = (card: { id: string; isCorrect: boolean }) => {
    if (finished) return;
    setPickedId(card.id);
    if (card.isCorrect) {
      audioService.playSfx('celebrate');
      celebratePop();
      setFeedback(q.praiseAr);
      void audioService.speak(q.praiseAr);

      window.setTimeout(() => {
        if (qIdx + 1 < MOSQUE_QUESTIONS.length) {
          setQIdx((i) => i + 1);
        } else {
          onAwardStars(40, 'islamic', 'mosque-garden');
          setFinished(true);
        }
      }, 1150);
    } else {
      audioService.playSfx('hint');
      setFeedback('محاولة طيبة! اقرأ السؤال مرة أخرى واختر البطاقة الذهبية المناسبة.');
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col bg-gradient-to-b from-[#7AD0F2] via-[#D8F3E5] to-[#8FCC68]">
      <img
        src={MUALLIMI_ASSETS['mosque-garden']}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none select-none"
      />

      <GameHudBar
        titleAr="حديقة المسجد"
        subtitleAr="اختر البطاقة الصحيحة!"
        stars={stars + qIdx * 15}
        progressLabel={`${qIdx + 1}/${MOSQUE_QUESTIONS.length}`}
        onBack={() => onNavigate('world-map')}
        onOpenBackpack={onOpenBackpack}
        onSpeakPrompt={() => void audioService.speak(q.promptAr)}
        bannerTone="amber"
      />

      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 py-6 flex flex-col items-center justify-between gap-6">
        {/* Question Banner */}
        <div className="parchment-card rounded-3xl px-6 py-4 max-w-2xl w-full text-center flex items-center justify-center gap-3">
          <HoopoeAvatar size="md" variant="welcome" />
          <div className="text-right">
            <div className="text-xs font-extrabold text-[#0F8A7F]">سؤال حديقة المسجد</div>
            <h2 className="text-lg sm:text-xl font-black text-[#173654] mt-0.5">
              {feedback}
            </h2>
          </div>
        </div>

        {/* 3 Ornate Golden-Framed Wooden Cards (matching Image 17) */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-5 my-auto">
          {q.cards.map((card, idx) => {
            const isSelected = pickedId === card.id;
            const isCorrectPick = isSelected && card.isCorrect;
            const isWrongPick = isSelected && !card.isCorrect;
            return (
              <button
                key={`${qIdx}-${card.id}`}
                type="button"
                onClick={() => handleSelectCard(card)}
                className={`group rounded-[2rem] p-5 bg-gradient-to-b from-[#D7A25E] via-[#C38742] to-[#9E6526] border-4 shadow-[0_14px_28px_rgba(78,42,11,0.3)] transition-all flex flex-col items-center justify-between gap-4 min-h-[240px] cursor-pointer ${
                  isCorrectPick
                    ? 'border-[#FDE047] ring-4 ring-amber-300 scale-105'
                    : isWrongPick
                      ? 'border-rose-300 opacity-75'
                      : idx === 1
                        ? 'border-[#FCE194] sm:-translate-y-2 hover:scale-105'
                        : 'border-[#EED29A] hover:scale-105'
                }`}
              >
                <div className="w-full flex-1 rounded-2xl bg-gradient-to-b from-[#FFF3D1]/25 to-transparent border-2 border-[#FCE194]/60 flex items-center justify-center py-4">
                  <span className="text-6xl sm:text-7xl drop-shadow-md">{card.emoji}</span>
                </div>
                <div className="w-full py-3 px-4 rounded-2xl bg-[#FFFDF7] border-2 border-[#E6C990] text-center font-black text-lg sm:text-xl text-[#4B2E13] flex items-center justify-center gap-2">
                  {isCorrectPick && <Check className="w-5 h-5 text-[#16A34A] stroke-[3]" />}
                  <span>{card.titleAr}</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="text-xs font-bold text-[#173654]/80 pb-2">
          منهج التربية الإسلامية — الصف الأول الابتدائي
        </div>
      </main>

      {finished && (
        <GameVictoryModal
          titleAr="بارك الله فيك يا بطل!"
          subtitleAr="أجبت عن جميع بطاقات حديقة المسجد بإتقان ومحبة."
          starsEarned={40}
          onPlayAgain={() => {
            setQIdx(0);
            setFinished(false);
          }}
          onBackToMap={() => onNavigate('world-map')}
          nextActionLabel="انتقل إلى قرية الأخلاق 🏡"
          onNextAction={() => onNavigate('ethics-village')}
        />
      )}
    </div>
  );
}

/* ============================================================================
 * SCREEN 16: قرية الأخلاق (Image 18)
 * ============================================================================ */
export function EthicsVillageGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: BaseGameProps) {
  const [idx, setIdx] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('اختر السلوك الصحيح!');
  const [finished, setFinished] = useState(false);

  const scenario = ETHICS_SCENARIOS[idx];

  useEffect(() => {
    setPickedId(null);
    setFeedback(`اختر السلوك الصحيح: ${scenario.sceneTitleAr}`);
  }, [idx, scenario.sceneTitleAr]);

  const handlePick = (choice: { id: string; isCorrect: boolean }) => {
    if (finished) return;
    setPickedId(choice.id);
    if (choice.isCorrect) {
      audioService.playSfx('celebrate');
      celebratePop();
      setFeedback(scenario.praiseAr);
      void audioService.speak(scenario.praiseAr);

      window.setTimeout(() => {
        if (idx + 1 < ETHICS_SCENARIOS.length) {
          setIdx((i) => i + 1);
        } else {
          onAwardStars(40, 'ethics', 'ethics-village');
          setFinished(true);
        }
      }, 1150);
    } else {
      audioService.playSfx('hint');
      setFeedback('انظر إلى الصورة جيداً يا بطل وحاول اختيار السلوك الأنسب!');
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col bg-gradient-to-b from-[#98D4F3] via-[#F7ECCE] to-[#A8CF78]">
      <img
        src={MUALLIMI_ASSETS['ethics-village']}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none select-none"
      />

      <GameHudBar
        titleAr="قرية الأخلاق"
        subtitleAr="اختر السلوك الصحيح!"
        stars={stars + idx * 15}
        progressLabel={`المستوى 3 · ${idx + 1}/${ETHICS_SCENARIOS.length}`}
        onBack={() => onNavigate('world-map')}
        onOpenBackpack={onOpenBackpack}
        onSpeakPrompt={() =>
          void audioService.speak(`${scenario.questionAr} ${scenario.sceneDescriptionAr}`)
        }
        bannerTone="parchment"
      />

      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 py-4 flex flex-col items-center justify-between gap-5">
        {/* Center Scenario Card (matching Image 18: ما هو السلوك الطيب هنا؟) */}
        <div className="w-full max-w-xl flex flex-col items-center">
          <div className="px-6 py-2 rounded-2xl btn-muallimi-wood font-black text-lg sm:text-xl z-10 -mb-4">
            {scenario.questionAr}
          </div>
          <div className="w-full rounded-[2rem] bg-[#FFFDF7] border-[5px] border-white shadow-[0_18px_36px_rgba(71,39,10,0.2)] p-6 pt-8 text-center">
            <div className="text-6xl sm:text-7xl mb-3">{scenario.sceneEmoji}</div>
            <h2 className="text-xl sm:text-2xl font-black text-[#173654]">
              {scenario.sceneTitleAr}
            </h2>
            <p className="text-sm sm:text-base font-semibold text-[#5E4B35] mt-1">
              {scenario.sceneDescriptionAr}
            </p>
          </div>
        </div>

        {/* Hoopoe Speech Bar */}
        <div className="bg-[#FFFDF7]/95 border-2 border-[#E7CFA2] rounded-2xl px-4 py-2.5 shadow-sm flex items-center gap-3">
          <HoopoeAvatar size="sm" variant="welcome" />
          <span className="text-sm font-black text-[#173654]">{feedback}</span>
        </div>

        {/* 3 Large Behavior Choice Cards (matching Image 18: الاحترام · التعاون · السعادة) */}
        <div className="w-full max-w-3xl grid grid-cols-1 sm:grid-cols-3 gap-4 pb-6">
          {scenario.choices.map((c, cIdx) => {
            const selected = pickedId === c.id;
            const correct = selected && c.isCorrect;
            const borderStyle =
              cIdx === 0
                ? 'border-[#F59E0B] bg-[#FFFDF7]'
                : cIdx === 1
                  ? 'border-[#129B8E] bg-[#E6FAF7]'
                  : 'border-[#E7CFA2] bg-[#FFFDF7]';

            return (
              <button
                key={`${idx}-${c.id}`}
                type="button"
                onClick={() => handlePick(c)}
                className={`rounded-3xl border-4 p-5 shadow-lg transition-all flex flex-col items-center justify-center gap-2.5 cursor-pointer hover:scale-105 active:scale-95 ${borderStyle} ${
                  correct ? 'ring-4 ring-emerald-400 scale-105' : ''
                }`}
              >
                <span className="text-5xl">{c.emoji}</span>
                <span className="text-xl font-black text-[#173654] flex items-center gap-1.5">
                  {correct && <Sparkles className="w-5 h-5 text-[#16A34A]" />}
                  <span>{c.labelAr}</span>
                </span>
              </button>
            );
          })}
        </div>
      </main>

      {finished && (
        <GameVictoryModal
          titleAr="بطل الأخلاق الحميدة!"
          subtitleAr="اخترت جميع السلوكيات الطيبة بقلب جميل."
          starsEarned={40}
          onPlayAgain={() => {
            setIdx(0);
            setFinished(false);
          }}
          onBackToMap={() => onNavigate('world-map')}
          nextActionLabel="أنت مستعد للامتحان السنوي! 🏆"
          onNextAction={() => onNavigate('annual-exam')}
        />
      )}
    </div>
  );
}

export { HeartHandshake };
