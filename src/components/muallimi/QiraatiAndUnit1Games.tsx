import { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  Hammer,
  Moon,
  RotateCcw,
  Rocket,
  Scissors,
  Sparkles,
  Sun,
  Volume2,
} from 'lucide-react';
import {
  LETTER_BASKET_CARDS,
  MUALLIMI_ASSETS,
  SHADDA_FORGE_ROUNDS,
  SLICEABLE_WORDS,
  SUN_MOON_WORDS,
  SYLLABLE_TRAIN_ROUNDS,
  TAA_MARBUTA_ROUNDS,
  TANWEEN_ROCKET_ROUNDS,
  UNIT1_BALLOON_PAIRS,
  type MuallimiScreenId,
  type SubjectKey,
} from '../../data/muallimiData';
import { audioService } from '../../services/audioService';
import {
  GameHudBar,
  GameVictoryModal,
  HoopoeAvatar,
} from './MuallimiShared';

interface NewGameProps {
  stars: number;
  onAwardStars: (delta: number, subject: SubjectKey, gameId: MuallimiScreenId) => void;
  onNavigate: (screen: MuallimiScreenId) => void;
  onOpenBackpack: () => void;
}

/* ============================================================================
 * STAGE 1: أُسْرَتِي — قِطَارُ الْمَقَاطِعِ (Syllable Train)
 * ============================================================================ */
export function SyllableTrainGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: NewGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const round = SYLLABLE_TRAIN_ROUNDS[roundIdx];

  const buildInitialSlots = (idx: number): Array<string | null> => {
    const r = SYLLABLE_TRAIN_ROUNDS[idx];
    return r.syllables.map((s, i) => (r.prefilledIndex === i ? s : null));
  };

  const [slots, setSlots] = useState<Array<string | null>>(() => buildInitialSlots(0));
  const [feedback, setFeedback] = useState<string>('اضغط على المقطع الصحيح في الأسفل لإكمال عربة القطار!');
  const [trainDeparting, setTrainDeparting] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setSlots(buildInitialSlots(roundIdx));
    setTrainDeparting(false);
    const r = SYLLABLE_TRAIN_ROUNDS[roundIdx];
    setFeedback(`كوّن كلمة (${r.word}) بوضع المقاطع في عربات القطار!`);
    void audioService.speak(`كوّن كلمة ${r.word}`);
  }, [roundIdx]);

  const handlePickSyllable = (syl: string) => {
    if (trainDeparting) return;
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;
    audioService.playSfx('click');
    void audioService.speak(syl);
    setSlots((prev) => {
      const next = [...prev];
      next[emptyIdx] = syl;
      return next;
    });
  };

  const handleClearSlot = (idx: number) => {
    if (trainDeparting || round.prefilledIndex === idx) return;
    audioService.playSfx('click');
    setSlots((prev) => {
      const next = [...prev];
      next[idx] = null;
      return next;
    });
  };

  const handleUndo = () => {
    if (trainDeparting) return;
    audioService.playSfx('click');
    setSlots(buildInitialSlots(roundIdx));
  };

  const handleVerify = () => {
    if (trainDeparting) return;
    if (slots.some((s) => s === null)) {
      audioService.playSfx('hint');
      setFeedback('أكمل جميع عربات القطار أولاً يا بطل!');
      return;
    }
    const isCorrect = slots.every((s, idx) => s === round.syllables[idx]);
    if (isCorrect) {
      audioService.playSfx('celebrate');
      void audioService.speak(`ممتاز! ${round.word}! انطلق يا قطار المقاطع!`);
      setTrainDeparting(true);
      setFeedback(`رائع! كوّنت كلمة (${round.word}) بنجاح! 🚂✨`);
      window.setTimeout(() => {
        if (roundIdx + 1 < SYLLABLE_TRAIN_ROUNDS.length) {
          setRoundIdx((i) => i + 1);
        } else {
          onAwardStars(35, 'arabic', 'syllable-train');
          setWon(true);
        }
      }, 1250);
    } else {
      audioService.playSfx('hint');
      void audioService.speak(`حاول مرة أخرى! نريد تكوين كلمة ${round.word}`);
      setFeedback(`قريب جداً! اضغط على عربة القطار لتغيير المقطع وتكوين (${round.word}).`);
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col">
      {/* Full-Screen Scenic Backdrop */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={MUALLIMI_ASSETS['syllable-train']}
          alt="خلفية قطار المقاطع"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover scale-105 blur-[2px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#173654]/45 via-[#FFF6E3]/25 to-[#3D240E]/65" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <GameHudBar
          titleAr="المرحلة 1: أُسْرَتِي"
          subtitleAr="قِطَارُ الْمَقَاطِعِ — ركّب المقاطع لتكوين الكلمة"
          stars={stars}
          progressLabel={`${roundIdx + 1}/${SYLLABLE_TRAIN_ROUNDS.length}`}
          onBack={() => onNavigate('qiraati-map')}
          onOpenBackpack={onOpenBackpack}
          onSpeakPrompt={() => void audioService.speak(`كوّن كلمة ${round.word}`)}
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 pb-8 pt-2 flex flex-col justify-between gap-5">
          {/* Top Target Word Marquee & Reference Cards */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="wood-panel rounded-3xl px-6 py-4 flex items-center gap-4 text-white">
              <span className="text-5xl">{round.emoji}</span>
              <div>
                <div className="text-xs font-bold text-amber-200">الكلمة المطلوبة</div>
                <div className="text-4xl sm:text-5xl font-black">{round.word}</div>
              </div>
              <button
                type="button"
                onClick={() => void audioService.speak(round.word)}
                aria-label="استمع للكلمة"
                className="w-12 h-12 rounded-2xl bg-amber-300/25 hover:bg-amber-300/40 border border-amber-200/70 flex items-center justify-center cursor-pointer"
              >
                <Volume2 className="w-6 h-6 text-white" />
              </button>
            </div>

            {/* Picture Reference Cards */}
            <div className="flex items-center gap-2.5">
              {round.referenceCards.map((card) => (
                <button
                  key={card.label}
                  type="button"
                  onClick={() => {
                    audioService.playSfx('click');
                    void audioService.speak(card.label);
                  }}
                  className="parchment-card rounded-2xl px-4 py-2.5 flex items-center gap-2 hover:scale-105 transition-transform cursor-pointer"
                >
                  <span className="text-3xl">{card.emoji}</span>
                  <span className="font-black text-lg text-[#4B2E13]">{card.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Center Interactive Train on Railway Track */}
          <div className="flex-1 flex flex-col items-center justify-center py-4">
            <div
              className={`w-full max-w-4xl flex flex-wrap items-end justify-center gap-3 sm:gap-5 transition-transform duration-1000 ease-in ${
                trainDeparting ? '-translate-x-[120%]' : 'translate-x-0'
              }`}
            >
              {/* Steam Locomotive */}
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl bg-gradient-to-b from-[#2E96D1] to-[#175B8A] border-4 border-[#FACC15] shadow-2xl flex flex-col items-center justify-center text-white relative">
                <span className="text-5xl sm:text-6xl">🚂</span>
                <span className="text-xs font-black text-amber-200">قطار قراءتي</span>
              </div>

              {/* Flatbed Wagons Holding Syllables */}
              {slots.map((syl, idx) => {
                const locked = round.prefilledIndex === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleClearSlot(idx)}
                    className={`relative w-32 h-28 sm:w-40 sm:h-36 rounded-3xl border-4 flex flex-col items-center justify-center transition-all shadow-2xl ${
                      syl
                        ? locked
                          ? 'bg-gradient-to-b from-[#FDE68A] to-[#F59E0B] border-[#7C4718] text-[#451A03] cursor-default'
                          : 'bg-gradient-to-b from-[#FFFDF7] to-[#FCE7B2] border-[#16A34A] text-[#173654] hover:scale-105 cursor-pointer'
                        : 'bg-[#FFFDF7]/85 border-dashed border-[#D97706] text-[#9A7A56] hover:bg-white cursor-pointer'
                    }`}
                  >
                    <span className="text-4xl sm:text-5xl font-black">
                      {syl || '؟'}
                    </span>
                    <span className="text-[11px] font-bold mt-1 opacity-75">
                      {locked ? 'مقطع جاهز' : syl ? 'اضغط للتغيير' : `العربة ${idx + 1}`}
                    </span>
                    {/* Train Wheels */}
                    <span className="absolute -bottom-3 left-5 w-6 h-6 rounded-full bg-[#3E2712] border-2 border-[#FACC15]" />
                    <span className="absolute -bottom-3 right-5 w-6 h-6 rounded-full bg-[#3E2712] border-2 border-[#FACC15]" />
                  </button>
                );
              })}
            </div>

            {/* Wooden Railway Track Bar */}
            <div className="w-full max-w-4xl h-4 mt-4 rounded-full bg-gradient-to-r from-[#5C3A1B] via-[#8B5A2B] to-[#5C3A1B] border-2 border-[#3E2712] shadow-lg" />

            {/* Hoopoe Coaching Speech Bubble */}
            <div className="mt-5 parchment-card rounded-2xl px-5 py-3 flex items-center gap-3 max-w-2xl">
              <HoopoeAvatar size="sm" variant="welcome" />
              <p className="text-sm sm:text-base font-extrabold text-[#173654]">
                {feedback}
              </p>
            </div>
          </div>

          {/* Bottom Wooden Syllable Tray & Verify Controls */}
          <div className="wood-panel rounded-[2rem] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 flex-1">
              {round.tray.map((syl, idx) => (
                <button
                  key={`${syl}-${idx}`}
                  type="button"
                  onClick={() => handlePickSyllable(syl)}
                  className="min-w-[4.5rem] sm:min-w-[5.5rem] h-16 sm:h-20 px-4 rounded-2xl bg-gradient-to-b from-[#FFF7DF] to-[#F4D08F] border-[3px] border-[#8B531B] text-[#3E2208] font-black text-3xl sm:text-4xl shadow-[0_5px_0_#6B3C12] hover:-translate-y-1 active:translate-y-1 transition-transform cursor-pointer"
                >
                  {syl}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-center">
              <button
                type="button"
                onClick={handleUndo}
                aria-label="إعادة الترتيب"
                className="w-14 h-14 rounded-2xl bg-[#FFFDF7] border-2 border-[#E7CFA2] text-[#7C4718] flex items-center justify-center hover:bg-[#FFF4D6] shadow-md cursor-pointer"
              >
                <RotateCcw className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={handleVerify}
                className="flex-1 sm:flex-none h-14 px-8 rounded-2xl btn-muallimi-green font-black text-xl sm:text-2xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-6 h-6 stroke-[3]" />
                <span>تَحَقَّقْ</span>
              </button>
            </div>
          </div>
        </main>
      </div>

      {won && (
        <GameVictoryModal
          titleAr="أحسنت يا قائد القطار!"
          subtitleAr="أكملت جميع كلمات المرحلة الأولى (أُسْرَتِي) بمهارة عالية!"
          starsEarned={35}
          onPlayAgain={() => {
            setWon(false);
            setRoundIdx(0);
          }}
          onBackToMap={() => onNavigate('qiraati-map')}
          onNextAction={() => onNavigate('taa-marbuta')}
          nextActionLabel="المرحلة 2: التاء المربوطة ◀"
        />
      )}
    </div>
  );
}

/* ============================================================================
 * STAGE 2: مَدْرَسَتِي — التَّاءُ الْمَرْبُوطَةُ (Chalkboard + Golden Tanween Bell)
 * ============================================================================ */
export function TaaMarbutaGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: NewGameProps) {
  const [boardIdx, setBoardIdx] = useState(0);
  const items = TAA_MARBUTA_ROUNDS[boardIdx];
  const [answers, setAnswers] = useState<Record<string, 'ـة' | 'ة' | null>>({});
  const [activeId, setActiveId] = useState<string>(items[0].id);
  const [bellRinging, setBellRinging] = useState(false);
  const [feedback, setFeedback] = useState<string>(
    'اختر الكلمة على السبورة ثم اختر (ـة) المتصلة أو (ة) المنفصلة!'
  );
  const [won, setWon] = useState(false);

  useEffect(() => {
    const first = TAA_MARBUTA_ROUNDS[boardIdx][0];
    setAnswers({});
    setActiveId(first.id);
    setFeedback('أكمل الكلمات الثلاث بالتاء المربوطة الصحيحة، وجرّب رن جرس تنوين الضم!');
    void audioService.speak('مرحباً في صف التاء المربوطة! أكمل الكلمات على السبورة.');
  }, [boardIdx]);

  const activeItem = items.find((i) => i.id === activeId) || items[0];

  const handleSelectTile = (tile: 'ـة' | 'ة') => {
    audioService.playSfx('click');
    setAnswers((prev) => ({ ...prev, [activeItem.id]: tile }));
    void audioService.speak(activeItem.fullWord);
    // Advance focus to next unanswered item
    const nextUnfilled = items.find((i) => i.id !== activeItem.id && !answers[i.id]);
    if (nextUnfilled) setActiveId(nextUnfilled.id);
  };

  const handleRingBell = () => {
    audioService.playSfx('portal');
    setBellRinging(true);
    void audioService.speak(`${activeItem.tanweenWord}! نسمع صوت التاء بوضوح مع تنوين الضم!`);
    setFeedback(`🔔 ${activeItem.tanweenWord} — ${activeItem.hintAr}`);
    window.setTimeout(() => setBellRinging(false), 700);
  };

  const handleVerify = () => {
    const missing = items.find((i) => !answers[i.id]);
    if (missing) {
      audioService.playSfx('hint');
      setActiveId(missing.id);
      setFeedback(`أكمل كلمة (${missing.fullWord}) أولاً يا بطل!`);
      return;
    }
    const wrong = items.find((i) => answers[i.id] !== i.correctTile);
    if (wrong) {
      audioService.playSfx('hint');
      setActiveId(wrong.id);
      setFeedback(`انتبه! ${wrong.hintAr}`);
      void audioService.speak(wrong.hintAr);
      return;
    }

    audioService.playSfx('celebrate');
    void audioService.speak('ممتاز يا بطل! جميع التاءات المربوطة صحيحة مئة بالمئة!');
    setFeedback('إجابات رائعة! أحسنت التفريق بين (ـة) المتصلة و(ة) المنفصلة! ⭐');
    window.setTimeout(() => {
      if (boardIdx + 1 < TAA_MARBUTA_ROUNDS.length) {
        setBoardIdx((b) => b + 1);
      } else {
        onAwardStars(35, 'arabic', 'taa-marbuta');
        setWon(true);
      }
    }, 1100);
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col">
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={MUALLIMI_ASSETS['taa-marbuta']}
          alt="خلفية فصل التاء المربوطة"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover scale-105 blur-[2px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1A2F22]/55 via-[#183126]/35 to-[#2D1B0C]/65" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <GameHudBar
          titleAr="المرحلة 2: مَدْرَسَتِي"
          subtitleAr="التَّاءُ الْمَرْبُوطَةُ — اختر (ـة) أو (ة)"
          stars={stars}
          progressLabel={`${boardIdx + 1}/${TAA_MARBUTA_ROUNDS.length}`}
          onBack={() => onNavigate('qiraati-map')}
          onOpenBackpack={onOpenBackpack}
          onSpeakPrompt={() => void audioService.speak(activeItem.tanweenWord)}
        />

        <main className="flex-1 max-w-5xl w-full mx-auto px-4 pb-8 pt-2 flex flex-col justify-between gap-5">
          {/* Authentic Green Classroom Chalkboard */}
          <div className="rounded-[2rem] border-[10px] border-[#8B531B] bg-gradient-to-b from-[#1B4D38] to-[#133A29] shadow-[0_24px_50px_rgba(0,0,0,0.45)] p-5 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-3">
              <div className="flex items-center gap-2.5 text-amber-200 font-black text-base sm:text-lg">
                <Sparkles className="w-5 h-5" />
                <span>سبورة التاء المربوطة</span>
              </div>

              {/* Golden Tanween Bell Button */}
              <button
                type="button"
                onClick={handleRingBell}
                className={`px-4 py-2 rounded-2xl bg-gradient-to-b from-[#FDE047] to-[#EAB308] border-2 border-[#FEF9C3] text-[#422006] font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg cursor-pointer transition-transform ${
                  bellRinging ? 'scale-110 rotate-6' : 'hover:scale-105'
                }`}
              >
                <Bell className="w-5 h-5 fill-[#713F12]" />
                <span>جرس تَنْوِينُ الضَّمِّ</span>
              </button>
            </div>

            <div className="space-y-3.5">
              {items.map((item) => {
                const chosen = answers[item.id];
                const isSelected = activeItem.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      audioService.playSfx('click');
                      setActiveId(item.id);
                      void audioService.speak(item.fullWord);
                    }}
                    className={`w-full rounded-2xl px-5 py-4 flex items-center justify-between gap-4 border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white/15 border-[#FACC15] shadow-[0_0_24px_rgba(250,204,21,0.3)]'
                        : 'bg-white/5 border-white/15 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span className="w-16 h-16 rounded-2xl bg-[#FFFDF7] flex items-center justify-center text-4xl shadow-md shrink-0">
                        {item.emoji}
                      </span>
                      <div className="flex items-center gap-2 text-3xl sm:text-5xl font-black text-white tracking-wide">
                        <span>{item.stem}</span>
                        <span
                          className={`inline-flex items-center justify-center min-w-[3.75rem] h-14 sm:h-16 px-3 rounded-2xl border-2 text-3xl sm:text-4xl font-black ${
                            chosen
                              ? 'bg-[#FEF3C7] border-[#F59E0B] text-[#78350F]'
                              : 'bg-white/10 border-dashed border-amber-300 text-amber-200'
                          }`}
                        >
                          {chosen || '؟'}
                        </span>
                      </div>
                    </div>

                    <span className="text-xs sm:text-sm font-bold text-emerald-200 hidden sm:inline">
                      {chosen ? item.tanweenWord : 'اضغط للاختيار'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hoopoe Coaching Bar */}
          <div className="parchment-card rounded-2xl px-5 py-3 flex items-center gap-3">
            <HoopoeAvatar size="sm" variant="welcome" />
            <p className="text-sm sm:text-base font-extrabold text-[#173654]">
              {feedback}
            </p>
          </div>

          {/* Bottom Wooden Tray: ـة vs ة + Verify */}
          <div className="wood-panel rounded-[2rem] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center justify-center gap-4 flex-1">
              {(['ـة', 'ة'] as const).map((tile) => (
                <button
                  key={tile}
                  type="button"
                  onClick={() => handleSelectTile(tile)}
                  className="min-w-[7rem] sm:min-w-[9rem] h-20 px-6 rounded-2xl bg-gradient-to-b from-[#FFF8E4] to-[#F3CD87] border-[3px] border-[#7C4718] text-[#3E2208] shadow-[0_6px_0_#6B3C12] hover:-translate-y-1 active:translate-y-1 transition-transform cursor-pointer flex flex-col items-center justify-center"
                >
                  <span className="text-4xl sm:text-5xl font-black leading-none">{tile}</span>
                  <span className="text-[11px] font-extrabold text-[#7C4718] mt-1">
                    {tile === 'ـة' ? 'تاء متصلة' : 'تاء منفصلة'}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleVerify}
              className="w-full sm:w-auto h-16 px-10 rounded-2xl btn-muallimi-green font-black text-2xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-7 h-7 stroke-[3]" />
              <span>تَحَقَّقْ</span>
            </button>
          </div>
        </main>
      </div>

      {won && (
        <GameVictoryModal
          titleAr="أحسنت يا نجم المدرسة!"
          subtitleAr="أصبحت خبيراً في التاء المربوطة وتنوين الضم!"
          starsEarned={35}
          onPlayAgain={() => {
            setWon(false);
            setBoardIdx(0);
          }}
          onBackToMap={() => onNavigate('qiraati-map')}
          onNextAction={() => onNavigate('tanween-rockets')}
          nextActionLabel="المرحلة 3: صواريخ التنوين ◀"
        />
      )}
    </div>
  );
}

/* ============================================================================
 * STAGE 3: وَطَنِي — صَوَارِيخُ التَّنْوِينِ (Tanween Rockets)
 * ============================================================================ */
export function TanweenRocketsGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: NewGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const round = TANWEEN_ROCKET_ROUNDS[roundIdx];
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [launchingWord, setLaunchingWord] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string>('أطلق صاروخ التنوين الصحيح لإكمال الجملة!');
  const [won, setWon] = useState(false);

  useEffect(() => {
    setSelectedWord(null);
    setLaunchingWord(null);
    const r = TANWEEN_ROCKET_ROUNDS[roundIdx];
    setFeedback(`اختر صاروخ التنوين المناسب لجملة: ${r.sentencePrefix} ...`);
    void audioService.speak(r.sentencePrefix);
  }, [roundIdx]);

  const handleLaunchRocket = (word: string) => {
    audioService.playSfx('portal');
    void audioService.speak(`${round.sentencePrefix} ${word}`);
    setLaunchingWord(word);
    window.setTimeout(() => {
      setSelectedWord(word);
      setLaunchingWord(null);
    }, 520);
  };

  const handleVerify = () => {
    if (!selectedWord) {
      audioService.playSfx('hint');
      setFeedback('اضغط على أحد الصواريخ في الأسفل لإطلاقه نحو الجملة!');
      return;
    }
    if (selectedWord === round.correctWord) {
      audioService.playSfx('celebrate');
      void audioService.speak(`رائع! ${round.sentencePrefix} ${round.correctWord}!`);
      setFeedback(`إطلاق موفق! (${round.sentencePrefix} ${round.correctWord}) 🚀🇮🇶`);
      window.setTimeout(() => {
        if (roundIdx + 1 < TANWEEN_ROCKET_ROUNDS.length) {
          setRoundIdx((i) => i + 1);
        } else {
          onAwardStars(35, 'arabic', 'tanween-rockets');
          setWon(true);
        }
      }, 1150);
    } else {
      audioService.playSfx('hint');
      void audioService.speak('انظر إلى الصورة وجرب إطلاق صاروخ آخر يا بطل!');
      setFeedback('انظر إلى مشهد الوطن الجميل واختر الصاروخ الأنسب للجملة!');
      setSelectedWord(null);
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col">
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={MUALLIMI_ASSETS['tanween-rockets']}
          alt="خلفية صواريخ التنوين"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover scale-105 blur-[2px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E2B4D]/50 via-[#1E4B7A]/25 to-[#1F150B]/70" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <GameHudBar
          titleAr="المرحلة 3: وَطَنِي"
          subtitleAr="صَوَارِيخُ التَّنْوِينِ — أطلق الصاروخ المناسب للجملة"
          stars={stars}
          progressLabel={`${roundIdx + 1}/${TANWEEN_ROCKET_ROUNDS.length}`}
          onBack={() => onNavigate('qiraati-map')}
          onOpenBackpack={onOpenBackpack}
          onSpeakPrompt={() => void audioService.speak(round.sentencePrefix)}
        />

        <main className="flex-1 max-w-5xl w-full mx-auto px-4 pb-8 pt-2 flex flex-col justify-between gap-5">
          {/* Scene Illustration & Sentence Board */}
          <div className="parchment-card rounded-[2rem] p-5 sm:p-7 text-center border-4 border-[#E7B963] shadow-2xl">
            <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-[#EFF6FF] border-2 border-[#BFDBFE] mb-4">
              <span className="text-4xl sm:text-5xl">{round.sceneEmoji}</span>
              <span className="text-sm sm:text-base font-extrabold text-[#1E3A8A]">
                {round.sceneCaptionAr}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-3xl sm:text-5xl font-black text-[#173654]">
              <span>{round.sentencePrefix}</span>
              <span
                className={`inline-flex items-center justify-center min-w-[8rem] sm:min-w-[10rem] px-5 py-2 rounded-2xl border-4 transition-all ${
                  selectedWord
                    ? 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D] scale-105'
                    : 'bg-[#FFF7DF] border-dashed border-[#EA580C] text-[#EA580C]'
                }`}
              >
                {selectedWord || '........'}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-sm font-bold text-[#6B5439]">
              <HoopoeAvatar size="sm" variant="welcome" />
              <span>{feedback}</span>
            </div>
          </div>

          {/* 4 Colorful Launchable Tanween Rockets */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 items-end py-2">
            {round.rockets.map((rkt) => {
              const isLaunching = launchingWord === rkt.word;
              const isChosen = selectedWord === rkt.word;
              return (
                <button
                  key={rkt.word}
                  type="button"
                  onClick={() => handleLaunchRocket(rkt.word)}
                  style={{ borderColor: rkt.color }}
                  className={`relative rounded-[2rem] bg-[#FFFDF7] border-4 p-4 sm:p-5 flex flex-col items-center gap-2 shadow-[0_12px_28px_rgba(0,0,0,0.3)] hover:-translate-y-2 transition-all cursor-pointer ${
                    isLaunching ? 'animate-rocket-boost' : ''
                  } ${isChosen ? 'ring-4 ring-amber-300 scale-105' : ''}`}
                >
                  <div
                    style={{ backgroundColor: rkt.color }}
                    className="w-14 h-14 rounded-2xl text-white flex items-center justify-center shadow-lg"
                  >
                    <Rocket className="w-8 h-8 -rotate-45" />
                  </div>
                  <span className="text-3xl">{rkt.emoji}</span>
                  <span className="text-2xl sm:text-3xl font-black text-[#173654]">
                    {rkt.word}
                  </span>
                  <span className="text-[11px] font-extrabold text-[#6B5439]">
                    اضغط للإطلاق 🚀
                  </span>
                </button>
              );
            })}
          </div>

          {/* Bottom Verify Bar */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleVerify}
              className="w-full sm:w-auto min-w-[260px] h-16 px-10 rounded-2xl btn-muallimi-green font-black text-2xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-7 h-7 stroke-[3]" />
              <span>تَحَقَّقْ</span>
            </button>
          </div>
        </main>
      </div>

      {won && (
        <GameVictoryModal
          titleAr="عاش بطل الوطن!"
          subtitleAr="أطلقت جميع صواريخ تنوين الفتح بدقة عالية!"
          starsEarned={35}
          onPlayAgain={() => {
            setWon(false);
            setRoundIdx(0);
          }}
          onBackToMap={() => onNavigate('qiraati-map')}
          onNextAction={() => onNavigate('letter-baskets')}
          nextActionLabel="المرحلة 4: سلال الحروف ◀"
        />
      )}
    </div>
  );
}

/* ============================================================================
 * STAGE 4: صِحَّتِي وَبِيئَتِي — سِلَالُ الْحُرُوفِ + تَقْطِيعُ الْكَلِمَاتِ
 * ============================================================================ */
export function LetterBasketsGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: NewGameProps) {
  const [selectedCardId, setSelectedCardId] = useState<string | null>(
    LETTER_BASKET_CARDS[0].id
  );
  const [sortedIds, setSortedIds] = useState<string[]>([]);
  const [sliceIdx, setSliceIdx] = useState(0);
  const [sliced, setSliced] = useState(false);
  const [feedback, setFeedback] = useState<string>(
    'اختر بطاقة طعام صحي ثم ضعها في سلة الحرف الموجود فيها، وقطّع الكلمة بالمقص!'
  );
  const [won, setWon] = useState(false);

  const sliceWord = SLICEABLE_WORDS[sliceIdx];

  const handleBasketClick = (letter: 'ح' | 'ش' | 'ز' | 'ج') => {
    const card = LETTER_BASKET_CARDS.find((c) => c.id === selectedCardId);
    if (!card || sortedIds.includes(card.id)) {
      audioService.playSfx('hint');
      setFeedback('اختر بطاقة من الطاولة أولاً ثم اضغط على سلة الحرف المناسب!');
      return;
    }
    if (card.targetLetter === letter) {
      audioService.playSfx('success');
      void audioService.speak(`ممتاز! ${card.word} في سلة حرف ${letter}!`);
      const nextSorted = [...sortedIds, card.id];
      setSortedIds(nextSorted);
      const nextCard = LETTER_BASKET_CARDS.find((c) => !nextSorted.includes(c.id));
      setSelectedCardId(nextCard ? nextCard.id : null);
      setFeedback(`أحسنت! وضعت (${card.word}) في سلة (${letter}) 🧺✨`);
    } else {
      audioService.playSfx('hint');
      void audioService.speak(`ابحث عن الحرف الموجود في كلمة ${card.word}`);
      setFeedback(`حاول مرة أخرى! هل تحتوي كلمة (${card.word}) على حرف (${letter})؟`);
    }
  };

  const handleSliceWord = () => {
    audioService.playSfx('portal');
    setSliced(true);
    void audioService.speak(sliceWord.parts.join(' ... '));
    setFeedback(`✂️ قمت بتقطيع (${sliceWord.word}) إلى مقاطع: ${sliceWord.parts.join(' - ')}`);
  };

  const handleNextSliceWord = () => {
    audioService.playSfx('click');
    setSliced(false);
    setSliceIdx((i) => (i + 1) % SLICEABLE_WORDS.length);
  };

  const handleVerify = () => {
    if (sortedIds.length < LETTER_BASKET_CARDS.length) {
      audioService.playSfx('hint');
      setFeedback('أكمل فرز جميع البطاقات الأربع في سلال الحروف أولاً!');
      return;
    }
    if (!sliced) {
      audioService.playSfx('hint');
      setFeedback('اضغط على المقص لتقطيع الكلمة على لوح التقطيع أولاً! ✂️');
      return;
    }
    audioService.playSfx('celebrate');
    onAwardStars(35, 'arabic', 'letter-baskets');
    setWon(true);
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col">
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={MUALLIMI_ASSETS['letter-baskets']}
          alt="خلفية سلال الحروف وتقطيع الكلمات"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover scale-105 blur-[2px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#174025]/45 via-[#FFF8E7]/30 to-[#3D2510]/65" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <GameHudBar
          titleAr="المرحلة 4: صِحَّتِي وَبِيئَتِي"
          subtitleAr="سِلَالُ الْحُرُوفِ وَتَقْطِيعُ الْكَلِمَاتِ"
          stars={stars}
          progressLabel={`${sortedIds.length}/${LETTER_BASKET_CARDS.length}`}
          onBack={() => onNavigate('qiraati-map')}
          onOpenBackpack={onOpenBackpack}
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 pb-8 pt-2 flex flex-col justify-between gap-5">
          {/* 4 Woven Letter Baskets */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {(['ح', 'ش', 'ز', 'ج'] as const).map((letter) => {
              const placed = LETTER_BASKET_CARDS.filter(
                (c) => c.targetLetter === letter && sortedIds.includes(c.id)
              );
              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => handleBasketClick(letter)}
                  className="wood-panel rounded-[2rem] p-4 flex flex-col items-center gap-2 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                >
                  <span className="w-16 h-16 rounded-2xl bg-[#FFFDF7] border-2 border-[#7C4718] text-[#4B2E13] font-black text-4xl flex items-center justify-center shadow-inner">
                    {letter}
                  </span>
                  <span className="text-xs font-extrabold text-amber-100">
                    سلة حرف ({letter})
                  </span>
                  <div className="min-h-[2.5rem] flex items-center justify-center gap-1">
                    {placed.length > 0 ? (
                      placed.map((p) => (
                        <span
                          key={p.id}
                          className="px-2.5 py-1 rounded-xl bg-[#DCFCE7] text-[#14532D] font-black text-sm flex items-center gap-1"
                        >
                          <span>{p.emoji}</span>
                          <span>{p.word}</span>
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-amber-200/80">اضغط لوضع البطاقة</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Middle Split: Picnic Cards + Interactive Word-Slicing Chopping Board */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Picnic Food Cards */}
            <div className="lg:col-span-7 parchment-card rounded-[2rem] p-5">
              <h2 className="text-lg font-black text-[#173654] mb-3">
                بطاقات الغذاء الصحي (اختر بطاقة ثم اضغط سلتها):
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {LETTER_BASKET_CARDS.map((card) => {
                  const isSorted = sortedIds.includes(card.id);
                  const isSelected = selectedCardId === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      disabled={isSorted}
                      onClick={() => {
                        audioService.playSfx('click');
                        setSelectedCardId(card.id);
                        void audioService.speak(card.word);
                      }}
                      className={`rounded-2xl p-3.5 border-3 flex flex-col items-center gap-1.5 transition-all ${
                        isSorted
                          ? 'bg-[#DCFCE7] border-[#4ADE80] opacity-55 cursor-default'
                          : isSelected
                            ? 'bg-[#FEF3C7] border-[#F59E0B] scale-105 shadow-lg cursor-pointer'
                            : 'bg-white border-[#E7CFA2] hover:border-[#F59E0B] cursor-pointer'
                      }`}
                    >
                      <span className="text-4xl">{card.emoji}</span>
                      <span className="text-lg font-black text-[#173654]">{card.word}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Interactive Wooden Word-Slicing Board (تقطيع الكلمات) */}
            <div className="lg:col-span-5 wood-panel rounded-[2rem] p-5 text-white flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-black text-lg">
                  <Scissors className="w-5 h-5 text-amber-200" />
                  <span>تَقْطِيعُ الْكَلِمَاتِ</span>
                </div>
                <button
                  type="button"
                  onClick={handleNextSliceWord}
                  className="px-3 py-1 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer"
                >
                  كلمة أخرى ↻
                </button>
              </div>

              <div className="bg-[#FFF9EB] rounded-2xl p-4 text-center text-[#173654]">
                <div className="text-4xl mb-2">{sliceWord.emoji}</div>
                {sliced ? (
                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    {sliceWord.parts.map((part, i) => (
                      <span
                        key={i}
                        className="px-4 py-2 rounded-xl bg-[#FEF3C7] border-2 border-[#F59E0B] text-2xl sm:text-3xl font-black text-[#78350F] shadow-sm"
                      >
                        {part}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-4xl font-black tracking-wide">
                    {sliceWord.word}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleSliceWord}
                className="w-full py-3 rounded-xl btn-muallimi-orange font-black text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <Scissors className="w-5 h-5" />
                <span>{sliced ? 'اسمع التقطيع مرة أخرى' : 'اقطع الكلمة بالمقص ✂️'}</span>
              </button>
            </div>
          </div>

          {/* Feedback & Verify */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="parchment-card rounded-2xl px-4 py-2.5 flex items-center gap-3 flex-1">
              <HoopoeAvatar size="sm" variant="welcome" />
              <p className="text-sm font-extrabold text-[#173654]">{feedback}</p>
            </div>
            <button
              type="button"
              onClick={handleVerify}
              className="w-full sm:w-auto h-14 px-9 rounded-2xl btn-muallimi-green font-black text-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-6 h-6 stroke-[3]" />
              <span>تَحَقَّقْ</span>
            </button>
          </div>
        </main>
      </div>

      {won && (
        <GameVictoryModal
          titleAr="أحسنت يا بطل الصحة والبيئة!"
          subtitleAr="فرزت سلال الحروف وقطّعت الكلمات ببراعة!"
          starsEarned={35}
          onPlayAgain={() => {
            setWon(false);
            setSortedIds([]);
            setSelectedCardId(LETTER_BASKET_CARDS[0].id);
            setSliced(false);
          }}
          onBackToMap={() => onNavigate('qiraati-map')}
          onNextAction={() => onNavigate('shadda-hammer')}
          nextActionLabel="المرحلة 5: مطرقة الشدة ◀"
        />
      )}
    </div>
  );
}

/* ============================================================================
 * STAGE 5: هِوَايَاتِي وَأَلْعَابِي — مِطْرَقَةُ الشَّدَّةِ (Shadda Hammer Forge)
 * ============================================================================ */
export function ShaddaHammerGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: NewGameProps) {
  const [roundIdx, setRoundIdx] = useState(0);
  const round = SHADDA_FORGE_ROUNDS[roundIdx];
  const [striking, setStriking] = useState(false);
  const [forged, setForged] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setForged(false);
    setStriking(false);
    const r = SHADDA_FORGE_ROUNDS[roundIdx];
    void audioService.speak(`اضرب المطرقة لدمج الحرفين في كلمة ${r.word}`);
  }, [roundIdx]);

  const handleHammerStrike = () => {
    if (striking) return;
    audioService.playSfx('portal');
    setStriking(true);
    window.setTimeout(() => {
      setForged(true);
      audioService.playSfx('celebrate');
      void audioService.speak(`أحسنت! ${round.word}! ${round.explanationAr}`);
    }, 340);
    window.setTimeout(() => setStriking(false), 620);
  };

  const handleVerify = () => {
    if (!forged) {
      audioService.playSfx('hint');
      void audioService.speak('اضرب بالمطرقة أولاً لتدمج الحرفين في الشدة!');
      return;
    }
    audioService.playSfx('success');
    if (roundIdx + 1 < SHADDA_FORGE_ROUNDS.length) {
      setRoundIdx((i) => i + 1);
    } else {
      onAwardStars(35, 'arabic', 'shadda-hammer');
      setWon(true);
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col">
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={MUALLIMI_ASSETS['shadda-hammer']}
          alt="خلفية ورشة مطرقة الشدة"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover scale-105 blur-[2px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#2B190C]/60 via-[#4A2B13]/35 to-[#1F1209]/75" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <GameHudBar
          titleAr="المرحلة 5: هِوَايَاتِي وَأَلْعَابِي"
          subtitleAr="مِطْرَقَةُ الشَّدَّةِ — ادمج الحرفين المتشابهين"
          stars={stars}
          progressLabel={`${roundIdx + 1}/${SHADDA_FORGE_ROUNDS.length}`}
          onBack={() => onNavigate('qiraati-map')}
          onOpenBackpack={onOpenBackpack}
          onSpeakPrompt={() => void audioService.speak(round.word)}
        />

        <main className="flex-1 max-w-5xl w-full mx-auto px-4 pb-8 pt-2 flex flex-col items-center justify-between gap-5">
          {/* Target Word Card */}
          <div className="parchment-card rounded-3xl px-7 py-4 flex items-center gap-4 border-4 border-[#E7B963] shadow-2xl">
            <span className="text-5xl sm:text-6xl">{round.emoji}</span>
            <div>
              <div className="text-xs font-extrabold text-[#B55B00]">ادمج الحرفين المتشابهين</div>
              <div className="text-4xl sm:text-5xl font-black text-[#173654]">{round.word}</div>
            </div>
            <button
              type="button"
              onClick={() => void audioService.speak(round.word)}
              className="w-12 h-12 rounded-2xl bg-[#FFF3D1] border border-[#E7CFA2] text-[#7C4718] flex items-center justify-center cursor-pointer"
              aria-label="استمع للكلمة"
            >
              <Volume2 className="w-6 h-6" />
            </button>
          </div>

          {/* Center Blacksmith Anvil & Interactive Mallet */}
          <div className="flex flex-col items-center justify-center gap-4 my-2">
            {/* Animated Wooden Mallet */}
            <button
              type="button"
              onClick={handleHammerStrike}
              className={`px-7 py-4 rounded-3xl btn-muallimi-orange font-black text-xl sm:text-2xl flex items-center gap-3 cursor-pointer ${
                striking ? 'animate-hammer-strike' : ''
              }`}
            >
              <Hammer className="w-8 h-8" />
              <span>{forged ? 'اضرب مرة أخرى 🔨' : 'اضرب بالمطرقة لدمج الشدّة! 🔨'}</span>
            </button>

            {/* Letter Blocks Sitting on Iron Anvil */}
            <div className="relative flex flex-col items-center mt-2">
              <div className="flex items-center justify-center gap-4 min-h-[8.5rem]">
                {forged ? (
                  <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-3xl bg-gradient-to-b from-[#FEF08A] via-[#FACC15] to-[#D97706] border-4 border-[#FFFBEB] shadow-[0_0_45px_rgba(250,204,21,0.85)] flex flex-col items-center justify-center animate-soft-ring">
                    <span className="text-6xl sm:text-7xl font-black text-[#422006]">
                      {round.forgedBlock}
                    </span>
                    <span className="text-xs font-black text-[#713F12]">شدّة مكتملة ✨</span>
                  </div>
                ) : (
                  <>
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-gradient-to-b from-[#FFF5D9] to-[#E5B873] border-4 border-[#7C4718] shadow-xl flex items-center justify-center text-5xl sm:text-6xl font-black text-[#3E2208]">
                      {round.firstBlock}
                    </div>
                    <span className="text-4xl font-black text-amber-300">+</span>
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-gradient-to-b from-[#FFF5D9] to-[#E5B873] border-4 border-[#7C4718] shadow-xl flex items-center justify-center text-5xl sm:text-6xl font-black text-[#3E2208]">
                      {round.secondBlock}
                    </div>
                  </>
                )}
              </div>

              {/* Stylized Iron Anvil Base */}
              <div className="w-72 sm:w-96 h-10 rounded-t-xl rounded-b-3xl bg-gradient-to-b from-[#64748B] via-[#475569] to-[#1E293B] border-2 border-[#94A3B8] shadow-2xl" />
              <div className="w-44 h-6 rounded-b-xl bg-[#1E293B] border-x-2 border-b-2 border-[#475569]" />
            </div>
          </div>

          {/* Explanation & Next/Verify */}
          <div className="w-full flex flex-wrap items-center justify-between gap-3">
            <div className="parchment-card rounded-2xl px-5 py-3 flex items-center gap-3 flex-1">
              <HoopoeAvatar size="sm" variant="welcome" />
              <p className="text-sm sm:text-base font-extrabold text-[#173654]">
                {forged
                  ? round.explanationAr
                  : 'اضغط على مطرقة الشدّة لدمج الحرف الساكن مع الحرف المتحرك في مكعب واحد!'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleVerify}
              className="w-full sm:w-auto h-14 px-10 rounded-2xl btn-muallimi-green font-black text-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-6 h-6 stroke-[3]" />
              <span>تَحَقَّقْ</span>
            </button>
          </div>
        </main>
      </div>

      {won && (
        <GameVictoryModal
          titleAr="أحسنت يا صانع الشدّة!"
          subtitleAr="دمجت جميع الحروف المشددة بإتقان كامل!"
          starsEarned={35}
          onPlayAgain={() => {
            setWon(false);
            setRoundIdx(0);
          }}
          onBackToMap={() => onNavigate('qiraati-map')}
          onNextAction={() => onNavigate('sun-moon-gate')}
          nextActionLabel="المرحلة 6: بوابة الشمس والقمر ◀"
        />
      )}
    </div>
  );
}

/* ============================================================================
 * STAGE 6: الْعَالَمُ مِنْ حَوْلِي — بَوَّابَةُ الشَّمْسِ وَالْقَمَرِ
 * ============================================================================ */
export function SunMoonGateGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: NewGameProps) {
  const [selectedId, setSelectedId] = useState<string | null>(SUN_MOON_WORDS[0].id);
  const [sorted, setSorted] = useState<Record<string, 'sun' | 'moon'>>({});
  const [feedback, setFeedback] = useState<string>(
    'اختر كلمة من الجسر ثم أرسلها إلى بوابة اللام الشمسية أو اللام القمرية!'
  );
  const [won, setWon] = useState(false);

  const selectedWord = SUN_MOON_WORDS.find((w) => w.id === selectedId) || null;
  const sunWords = SUN_MOON_WORDS.filter((w) => sorted[w.id] === 'sun');
  const moonWords = SUN_MOON_WORDS.filter((w) => sorted[w.id] === 'moon');
  const sortedCount = Object.keys(sorted).length;

  const handlePortalClick = (portal: 'sun' | 'moon') => {
    if (!selectedWord || sorted[selectedWord.id]) {
      audioService.playSfx('hint');
      setFeedback('اختر كلمة من الجسر الخشبي بالأسفل أولاً!');
      return;
    }

    if (selectedWord.portal === portal) {
      audioService.playSfx('celebrate');
      void audioService.speak(`رائع! ${selectedWord.word}! ${selectedWord.hintAr}`);
      const nextSorted = { ...sorted, [selectedWord.id]: portal };
      setSorted(nextSorted);
      setFeedback(`✨ ${selectedWord.word} — ${selectedWord.hintAr}`);
      const nextRemaining = SUN_MOON_WORDS.find((w) => !nextSorted[w.id]);
      setSelectedId(nextRemaining ? nextRemaining.id : null);
    } else {
      audioService.playSfx('hint');
      void audioService.speak(`استمع جيداً لكلمة ${selectedWord.word}! هل نطقنا اللام أم أخفيناها؟`);
      setFeedback(`حاول البوابة الأخرى! استمع لكلمة (${selectedWord.word}) بتركيز.`);
    }
  };

  const handleVerify = () => {
    if (sortedCount < SUN_MOON_WORDS.length) {
      audioService.playSfx('hint');
      setFeedback('أدخل جميع الكلمات الست إلى بواباتها الصحيحة أولاً!');
      return;
    }
    audioService.playSfx('celebrate');
    onAwardStars(40, 'arabic', 'sun-moon-gate');
    setWon(true);
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col">
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={MUALLIMI_ASSETS['sun-moon-gate']}
          alt="خلفية بوابة الشمس والقمر"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover scale-105 blur-[2px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E1838]/60 via-[#1E2E5C]/35 to-[#2D1C0E]/70" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <GameHudBar
          titleAr="المرحلة 6: الْعَالَمُ مِنْ حَوْلِي"
          subtitleAr="بَوَّابَةُ الشَّمْسِ وَالْقَمَرِ — فرز اللام الشمسية والقمرية"
          stars={stars}
          progressLabel={`${sortedCount}/${SUN_MOON_WORDS.length}`}
          onBack={() => onNavigate('qiraati-map')}
          onOpenBackpack={onOpenBackpack}
          bannerTone="navy"
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 pb-8 pt-2 flex flex-col justify-between gap-5">
          {/* Two Glowing Magical Portals */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Golden Sun Portal */}
            <button
              type="button"
              onClick={() => handlePortalClick('sun')}
              className="rounded-[2.5rem] border-4 border-[#FDE047] bg-gradient-to-b from-[#F59E0B]/85 to-[#B45309]/90 p-6 text-white shadow-[0_0_45px_rgba(250,204,21,0.4)] hover:scale-[1.02] transition-transform cursor-pointer flex flex-col items-center gap-3 min-h-[240px]"
            >
              <div className="w-20 h-20 rounded-full bg-[#FEF08A] text-[#B45309] flex items-center justify-center shadow-[0_0_30px_#FEF08A]">
                <Sun className="w-12 h-12" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black">اللام الشمسية</h2>
              <p className="text-xs sm:text-sm font-bold text-amber-100">
                تُكتب ولا تُنطق · والحرف بعدها مشدّد
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                {sunWords.map((w) => (
                  <span
                    key={w.id}
                    className="px-3 py-1 rounded-xl bg-white text-[#92400E] font-black text-base shadow"
                  >
                    {w.emoji} {w.word}
                  </span>
                ))}
              </div>
            </button>

            {/* Silver Moon Portal */}
            <button
              type="button"
              onClick={() => handlePortalClick('moon')}
              className="rounded-[2.5rem] border-4 border-[#93C5FD] bg-gradient-to-b from-[#1E3A8A]/90 to-[#0F172A]/95 p-6 text-white shadow-[0_0_45px_rgba(96,165,250,0.4)] hover:scale-[1.02] transition-transform cursor-pointer flex flex-col items-center gap-3 min-h-[240px]"
            >
              <div className="w-20 h-20 rounded-full bg-[#DBEAFE] text-[#1E3A8A] flex items-center justify-center shadow-[0_0_30px_#93C5FD]">
                <Moon className="w-11 h-11" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black">اللام القمرية</h2>
              <p className="text-xs sm:text-sm font-bold text-sky-200">
                تُكتب وتُنطق بوضوح · وعليها سكون
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                {moonWords.map((w) => (
                  <span
                    key={w.id}
                    className="px-3 py-1 rounded-xl bg-white text-[#1E3A8A] font-black text-base shadow"
                  >
                    {w.emoji} {w.word}
                  </span>
                ))}
              </div>
            </button>
          </div>

          {/* Coaching Banner */}
          <div className="parchment-card rounded-2xl px-5 py-3 flex items-center gap-3">
            <HoopoeAvatar size="sm" variant="welcome" />
            <p className="text-sm sm:text-base font-extrabold text-[#173654]">
              {feedback}
            </p>
          </div>

          {/* Wooden Bridge with Word Cards */}
          <div className="wood-panel rounded-[2rem] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center justify-center gap-2.5 flex-1">
              {SUN_MOON_WORDS.map((item) => {
                const done = Boolean(sorted[item.id]);
                const active = selectedId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={done}
                    onClick={() => {
                      audioService.playSfx('click');
                      setSelectedId(item.id);
                      void audioService.speak(item.word);
                    }}
                    className={`px-4 py-3 rounded-2xl border-3 font-black text-xl sm:text-2xl flex items-center gap-2 transition-all ${
                      done
                        ? 'bg-emerald-100/70 border-emerald-400 text-emerald-900 opacity-50 cursor-default'
                        : active
                          ? 'bg-[#FEF08A] border-[#F59E0B] text-[#422006] scale-105 shadow-xl cursor-pointer'
                          : 'bg-[#FFFDF7] border-[#7C4718] text-[#173654] hover:-translate-y-1 cursor-pointer'
                    }`}
                  >
                    <span>{item.emoji}</span>
                    <span>{item.word}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleVerify}
              className="w-full sm:w-auto h-14 px-9 rounded-2xl btn-muallimi-green font-black text-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-6 h-6 stroke-[3]" />
              <span>تَحَقَّقْ</span>
            </button>
          </div>
        </main>
      </div>

      {won && (
        <GameVictoryModal
          titleAr="ختمت عالم الحروف بنجاح!"
          subtitleAr="أبدعت في التمييز بين اللام الشمسية واللام القمرية!"
          starsEarned={40}
          onPlayAgain={() => {
            setWon(false);
            setSorted({});
            setSelectedId(SUN_MOON_WORDS[0].id);
          }}
          onBackToMap={() => onNavigate('qiraati-map')}
          onNextAction={() => onNavigate('world-map')}
          nextActionLabel="العودة إلى خريطة الأرخبيل 🗺️"
        />
      )}
    </div>
  );
}

/* ============================================================================
 * ENGLISH UNIT 1: Hello! — بَالُونَاتُ الْحُرُوفِ وَالْأَلْوَانِ
 * ============================================================================ */
export function Unit1BalloonsColorsGame({
  stars,
  onAwardStars,
  onNavigate,
  onOpenBackpack,
}: NewGameProps) {
  const [matchedLetters, setMatchedLetters] = useState<string[]>([]);
  const [selectedLetter, setSelectedLetter] = useState<string>(
    UNIT1_BALLOON_PAIRS[0].letter
  );
  const [feedback, setFeedback] = useState<string>(
    'اختر صورة من اللوح الخشبي ثم فرقع البالون الملون الذي يحمل حرفها!'
  );
  const [won, setWon] = useState(false);

  const activePair =
    UNIT1_BALLOON_PAIRS.find((p) => p.letter === selectedLetter) ||
    UNIT1_BALLOON_PAIRS[0];

  const handlePopBalloon = (letter: string) => {
    if (matchedLetters.includes(letter)) return;
    if (letter === activePair.letter) {
      audioService.playSfx('celebrate');
      void audioService.speak(
        `${activePair.letter.toUpperCase()}! ${activePair.word}! ${activePair.colorName}!`,
        { lang: 'en-GB' }
      );
      const nextMatched = [...matchedLetters, letter];
      setMatchedLetters(nextMatched);
      setFeedback(
        `Bravo! ${activePair.letter} — ${activePair.word} (${activePair.arabicMeaning}) 🎨`
      );
      const nextRemaining = UNIT1_BALLOON_PAIRS.find(
        (p) => !nextMatched.includes(p.letter)
      );
      if (nextRemaining) {
        setSelectedLetter(nextRemaining.letter);
      }
    } else {
      audioService.playSfx('hint');
      void audioService.speak(`Find the balloon for ${activePair.word}`, { lang: 'en-GB' });
      setFeedback(
        `ابحث عن بالون حرف (${activePair.letter}) الخاص بكلمة ${activePair.word}!`
      );
    }
  };

  const handleVerify = () => {
    if (matchedLetters.length < UNIT1_BALLOON_PAIRS.length) {
      audioService.playSfx('hint');
      setFeedback('فرقع جميع البالونات الستة (a - b - c - d - e - f) أولاً!');
      return;
    }
    audioService.playSfx('celebrate');
    onAwardStars(35, 'english', 'unit1-balloons-colors');
    setWon(true);
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col">
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={MUALLIMI_ASSETS['unit1-balloons-colors']}
          alt="خلفية Unit 1 Hello بالونات الحروف والألوان"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover scale-105 blur-[2px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E3A63]/45 via-[#E0F2FE]/25 to-[#3D2510]/65" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <GameHudBar
          titleAr="Unit 1: Hello!"
          subtitleAr="بالونات الحروف والألوان — طابق الحرف مع الصورة"
          stars={stars}
          progressLabel={`${matchedLetters.length}/${UNIT1_BALLOON_PAIRS.length}`}
          onBack={() => onNavigate('world-map')}
          onOpenBackpack={onOpenBackpack}
          onSpeakPrompt={() => void audioService.speak(activePair.word, { lang: 'en-GB' })}
          bannerTone="coral"
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 pb-8 pt-2 flex flex-col justify-between gap-5">
          {/* Active Word Target Banner */}
          <div className="flex justify-center">
            <div className="parchment-card rounded-3xl px-6 py-3.5 flex items-center gap-4 border-4 border-[#38BDF8] shadow-xl">
              <span className="text-5xl">{activePair.emoji}</span>
              <div className="text-right">
                <div className="text-xs font-extrabold text-[#0284C7]">
                  🇮🇶 Unit 1: Hello! · فرقع البالون المطابق
                </div>
                <div className="text-2xl sm:text-3xl font-black text-[#173654]" dir="ltr">
                  {activePair.word}{' '}
                  <span className="text-base font-bold text-[#6B5439]">
                    ({activePair.arabicMeaning})
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void audioService.speak(activePair.word, { lang: 'en-GB' })}
                aria-label="Listen"
                className="w-11 h-11 rounded-2xl bg-[#E0F2FE] text-[#0369A1] flex items-center justify-center cursor-pointer"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 6 Floating Colorful Balloons (a, b, c, d, e, f) */}
          <div
            dir="ltr"
            className="grid grid-cols-3 sm:grid-cols-6 gap-4 sm:gap-5 items-center py-4"
          >
            {UNIT1_BALLOON_PAIRS.map((pair, idx) => {
              const popped = matchedLetters.includes(pair.letter);
              return (
                <div key={pair.letter} className="flex flex-col items-center">
                  <button
                    type="button"
                    disabled={popped}
                    onClick={() => handlePopBalloon(pair.letter)}
                    style={{ animationDelay: `${idx * 0.35}s` }}
                    className={`relative w-24 h-28 sm:w-28 sm:h-32 rounded-[50%_50%_46%_46%] bg-gradient-to-b ${pair.gradient} border-4 border-white/75 shadow-[0_18px_30px_rgba(0,0,0,0.28)] flex flex-col items-center justify-center text-white transition-all ${
                      popped
                        ? 'scale-0 opacity-0 pointer-events-none'
                        : 'animate-balloon-bob hover:scale-110 active:scale-90 cursor-pointer'
                    }`}
                  >
                    <span className="text-5xl sm:text-6xl font-black drop-shadow-md">
                      {pair.letter}
                    </span>
                    <span className="text-[11px] font-bold opacity-90">
                      {pair.colorName}
                    </span>
                  </button>
                  {popped ? (
                    <span className="text-3xl font-black text-white drop-shadow">
                      ✨ {pair.emoji}
                    </span>
                  ) : (
                    <span className="w-0.5 h-8 bg-white/80" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Wooden Picture Cards Tray + Verify */}
          <div className="wood-panel rounded-[2rem] p-4 sm:p-5 space-y-4">
            <div
              dir="ltr"
              className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3"
            >
              {UNIT1_BALLOON_PAIRS.map((pair) => {
                const done = matchedLetters.includes(pair.letter);
                const isSelected = activePair.letter === pair.letter;
                return (
                  <button
                    key={pair.letter}
                    type="button"
                    disabled={done}
                    onClick={() => {
                      audioService.playSfx('click');
                      setSelectedLetter(pair.letter);
                      void audioService.speak(pair.word, { lang: 'en-GB' });
                    }}
                    className={`rounded-2xl p-3 border-3 flex flex-col items-center gap-1 transition-all ${
                      done
                        ? 'bg-[#DCFCE7] border-[#4ADE80] text-[#14532D]'
                        : isSelected
                          ? 'bg-[#FEF08A] border-[#F59E0B] text-[#173654] scale-105 shadow-lg cursor-pointer'
                          : 'bg-[#FFFDF7] border-[#E7CFA2] text-[#173654] hover:-translate-y-0.5 cursor-pointer'
                    }`}
                  >
                    <span className="text-3xl sm:text-4xl">{pair.emoji}</span>
                    <span className="font-black text-sm sm:text-base">{pair.word}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="parchment-card rounded-xl px-4 py-2 flex items-center gap-2.5 flex-1">
                <HoopoeAvatar size="sm" variant="welcome" />
                <span className="text-xs sm:text-sm font-extrabold text-[#173654]">
                  {feedback}
                </span>
              </div>
              <button
                type="button"
                onClick={handleVerify}
                className="w-full sm:w-auto h-12 px-8 rounded-xl btn-muallimi-green font-black text-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-5 h-5 stroke-[3]" />
                <span>تَحَقَّقْ</span>
              </button>
            </div>
          </div>
        </main>
      </div>

      {won && (
        <GameVictoryModal
          titleAr="Wonderful! أحسنت!"
          subtitleAr="فرّقعت جميع بالونات Unit 1 وطابقت كل كلمة إنجليزية بنجاح!"
          starsEarned={35}
          onPlayAgain={() => {
            setWon(false);
            setMatchedLetters([]);
            setSelectedLetter(UNIT1_BALLOON_PAIRS[0].letter);
          }}
          onBackToMap={() => onNavigate('world-map')}
          onNextAction={() => onNavigate('english-flight')}
          nextActionLabel="اللعبة التالية: English Word Flight ◀"
        />
      )}
    </div>
  );
}
