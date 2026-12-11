import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eraser,
  HelpCircle,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { GameType, type GameConfig } from '../../types/curriculum';
import { audioService } from '../../services/audioService';

interface GameEngineProps {
  config: GameConfig;
  accentHex?: string;
  onComplete: (result: {
    scorePercent: number;
    mistakesCount: number;
    skillTag: string;
  }) => void;
}

function deterministicShuffle<T>(arr: T[], seedOffset = 1): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = (i * 7 + seedOffset * 3) % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function GameEngine({ config, onComplete }: GameEngineProps) {
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{
    kind: 'good' | 'hint';
    text: string;
  } | null>(null);
  const [finishedScore, setFinishedScore] = useState<number | null>(null);
  const [replaySeed, setReplaySeed] = useState(1);

  // Mode-specific states
  // 1 & 2: Drag & Drop / Matching
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);

  // 3: Memory Cards
  const [flippedCardIds, setFlippedCardIds] = useState<string[]>([]);
  const [solvedMemoryPairIds, setSolvedMemoryPairIds] = useState<string[]>([]);

  // 4 & 9: Multiple Choice / Audio Recognition
  const [mcIndex, setMcIndex] = useState(0);

  // 5: Letter / Number Tracing Canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [strokePointsCount, setStrokePointsCount] = useState(0);

  // 7: Word Building
  const [builtSyllables, setBuiltSyllables] = useState<Array<{ idx: number; text: string }>>([]);

  // 8: Puzzle Grid
  const [puzzleTiles, setPuzzleTiles] = useState<
    Array<{ id: string; order: number; label: string; color: string }>
  >([]);
  const [selectedTileIdx, setSelectedTileIdx] = useState<number | null>(null);

  // 10: Ordering
  const [orderedPickedIds, setOrderedPickedIds] = useState<string[]>([]);

  // 11: Classification
  const [selectedClassItemId, setSelectedClassItemId] = useState<string | null>(null);
  const [classifiedItemIds, setClassifiedItemIds] = useState<string[]>([]);

  // 12: Interactive Story
  const [storyIdx, setStoryIdx] = useState(0);

  // Reset all states when config or replaySeed changes
  useEffect(() => {
    setMistakes(0);
    setFeedback(null);
    setFinishedScore(null);
    setSelectedLeftId(null);
    setMatchedPairIds([]);
    setFlippedCardIds([]);
    setSolvedMemoryPairIds([]);
    setMcIndex(0);
    setStrokePointsCount(0);
    setBuiltSyllables([]);
    setSelectedTileIdx(null);
    setOrderedPickedIds([]);
    setSelectedClassItemId(null);
    setClassifiedItemIds([]);
    setStoryIdx(0);

    if (config.puzzleGrid?.tiles) {
      const shuffled = deterministicShuffle(config.puzzleGrid.tiles, replaySeed + 2);
      // Ensure it isn't already solved on start
      if (shuffled.every((t, idx) => t.order === idx + 1) && shuffled.length >= 2) {
        const swapped = [...shuffled];
        const first = swapped[0];
        swapped[0] = swapped[1];
        swapped[1] = first;
        setPuzzleTiles(swapped);
      } else {
        setPuzzleTiles(shuffled);
      }
    }
  }, [config, replaySeed]);

  // Draw guide glyph on Tracing Canvas
  const drawTracingGuide = () => {
    const canvas = canvasRef.current;
    if (!canvas || !config.tracingGlyph) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Baseline guide
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(30, canvas.height * 0.68);
    ctx.lineTo(canvas.width - 30, canvas.height * 0.68);
    ctx.stroke();
    ctx.setLineDash([]);

    // Dotted hollow letter guide
    ctx.font = 'bold 148px Cairo, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.fillText(config.tracingGlyph.glyph, canvas.width / 2, canvas.height * 0.5);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2.5;
    ctx.strokeText(config.tracingGlyph.glyph, canvas.width / 2, canvas.height * 0.5);
  };

  useEffect(() => {
    if (config.type === GameType.LETTER_TRACING) {
      drawTracingGuide();
    }
  }, [config.type, config.tracingGlyph, replaySeed]);

  const finishGame = (finalMistakes: number) => {
    const score = Math.max(60, 100 - finalMistakes * 12);
    setFinishedScore(score);
    audioService.playSfx('celebrate');
    onComplete({
      scorePercent: score,
      mistakesCount: finalMistakes,
      skillTag: config.skillTag,
    });
  };

  const triggerGood = (msg = 'إجابة رائعة يا بطل! أحسنت!') => {
    audioService.playSfx('success');
    setFeedback({ kind: 'good', text: msg });
  };

  const triggerHint = (hintMsg?: string) => {
    audioService.playSfx('hint');
    setMistakes((m) => m + 1);
    setFeedback({
      kind: 'hint',
      text: hintMsg || config.hintText || 'اقتربت كثيراً! جرّب مرة أخرى بهدوء.',
    });
  };

  // Shuffled collections for games
  const shuffledRightPairs = useMemo(
    () => deterministicShuffle(config.pairs || [], replaySeed),
    [config.pairs, replaySeed]
  );

  const memoryDeck = useMemo(() => {
    const pairs = config.pairs || [];
    const cards = pairs.flatMap((p) => [
      { cardId: `${p.id}-L`, pairId: p.id, label: p.left },
      { cardId: `${p.id}-R`, pairId: p.id, label: p.right },
    ]);
    return deterministicShuffle(cards, replaySeed + 1);
  }, [config.pairs, replaySeed]);

  const wordTilePool = useMemo(() => {
    if (!config.wordBuilding) return [];
    const all = [
      ...config.wordBuilding.syllables,
      ...config.wordBuilding.distractors,
    ].map((text, idx) => ({ idx, text }));
    return deterministicShuffle(all, replaySeed);
  }, [config.wordBuilding, replaySeed]);

  const shuffledOrderingPool = useMemo(
    () => deterministicShuffle(config.orderingItems?.correctSequence || [], replaySeed + 2),
    [config.orderingItems, replaySeed]
  );

  if (finishedScore !== null) {
    return (
      <div className="rounded-3xl bg-emerald-50 border-4 border-emerald-400 p-6 sm:p-8 text-center space-y-4 shadow-md">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center text-3xl shadow">
          🏆
        </div>
        <h3 className="text-2xl font-extrabold text-emerald-950">
          أحسنت يا بطل! أتممت اللعبة بنجاح ({finishedScore}%)
        </h3>
        <p className="text-sm sm:text-base font-bold text-emerald-800">
          أتقنت مهارة: {config.skillTag}
        </p>
        <button
          type="button"
          onClick={() => setReplaySeed((s) => s + 1)}
          className="min-h-12 inline-flex items-center gap-2 rounded-2xl bg-white hover:bg-emerald-100 text-emerald-900 font-extrabold px-5 py-2.5 border-2 border-emerald-300 transition cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          <span>العب مرة أخرى</span>
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-white border-2 border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      {/* Game Header & Instructions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <span className="text-xs font-extrabold text-amber-600">
            هدف النشاط: {config.educationalGoal}
          </span>
          <h3 className="text-xl font-extrabold text-slate-900">{config.title}</h3>
          <p className="text-sm font-semibold text-slate-600">{config.instructions}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void audioService.speak(`${config.title}. ${config.instructions}`)}
            className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold px-3.5 py-2 text-xs sm:text-sm cursor-pointer"
          >
            <Volume2 className="h-4 w-4" />
            <span>اسمع التعليمات</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setFeedback({
                kind: 'hint',
                text: config.hintText,
              })
            }
            className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-extrabold px-3.5 py-2 text-xs sm:text-sm cursor-pointer"
          >
            <HelpCircle className="h-4 w-4" />
            <span>تلميح ذكي</span>
          </button>
        </div>
      </div>

      {/* Gentle Kid Feedback Banner */}
      {feedback && (
        <div
          className={`rounded-2xl p-3.5 text-sm font-extrabold flex items-center gap-2 border-2 ${
            feedback.kind === 'good'
              ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
              : 'bg-amber-50 text-amber-950 border-amber-300'
          }`}
        >
          {feedback.kind === 'good' ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          ) : (
            <Sparkles className="h-5 w-5 text-amber-600 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* MODE 1 & 2: DRAG_DROP / MATCHING */}
      {(config.type === GameType.DRAG_DROP || config.type === GameType.MATCHING) &&
        config.pairs && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <p className="text-xs font-extrabold text-slate-500">١. اختر أو اسحب من هنا:</p>
              {config.pairs.map((p) => {
                const done = matchedPairIds.includes(p.id);
                const selected = selectedLeftId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={done}
                    draggable={!done}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', p.id);
                      setSelectedLeftId(p.id);
                    }}
                    onClick={() => {
                      setSelectedLeftId(p.id);
                      if (p.speechText) void audioService.speak(p.speechText);
                    }}
                    className={`w-full min-h-14 rounded-2xl px-4 py-3 text-base font-extrabold border-2 transition cursor-pointer ${
                      done
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300 opacity-70'
                        : selected
                        ? 'bg-sky-600 text-white border-sky-800 scale-[1.02]'
                        : 'bg-slate-50 hover:bg-sky-50 text-slate-900 border-slate-300'
                    }`}
                  >
                    {p.left} {done && '✓'}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-extrabold text-slate-500">٢. ضعها في الخانة المناسبة:</p>
              {shuffledRightPairs.map((target) => {
                const done = matchedPairIds.includes(target.id);
                const verifyDrop = (incomingId: string | null) => {
                  if (!incomingId || done) return;
                  if (incomingId === target.id) {
                    const nextMatched = [...matchedPairIds, target.id];
                    setMatchedPairIds(nextMatched);
                    setSelectedLeftId(null);
                    triggerGood('تطابق ممتاز!');
                    if (nextMatched.length === (config.pairs?.length || 0)) {
                      finishGame(mistakes);
                    }
                  } else {
                    triggerHint();
                  }
                };
                return (
                  <button
                    key={target.id}
                    type="button"
                    disabled={done}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const draggedId = e.dataTransfer.getData('text/plain') || selectedLeftId;
                      verifyDrop(draggedId);
                    }}
                    onClick={() => verifyDrop(selectedLeftId)}
                    className={`w-full min-h-14 rounded-2xl px-4 py-3 text-base font-extrabold border-2 border-dashed transition cursor-pointer ${
                      done
                        ? 'bg-emerald-500 text-white border-emerald-600 border-solid'
                        : 'bg-amber-50/70 hover:bg-amber-100 text-slate-900 border-amber-400'
                    }`}
                  >
                    {target.right}
                  </button>
                );
              })}
            </div>
          </div>
        )}

      {/* MODE 3: MEMORY_CARDS */}
      {config.type === GameType.MEMORY_CARDS && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {memoryDeck.map((card) => {
            const isSolved = solvedMemoryPairIds.includes(card.pairId);
            const isFlipped = isSolved || flippedCardIds.includes(card.cardId);
            return (
              <button
                key={card.cardId}
                type="button"
                disabled={isFlipped || flippedCardIds.length >= 2}
                onClick={() => {
                  audioService.playSfx('flip');
                  const nextFlipped = [...flippedCardIds, card.cardId];
                  setFlippedCardIds(nextFlipped);
                  if (nextFlipped.length === 2) {
                    const first = memoryDeck.find((c) => c.cardId === nextFlipped[0]);
                    const second = card;
                    if (first && first.pairId === second.pairId) {
                      const nextSolved = [...solvedMemoryPairIds, second.pairId];
                      setSolvedMemoryPairIds(nextSolved);
                      setFlippedCardIds([]);
                      triggerGood('ذاكرة حديدية يا بطل!');
                      if (nextSolved.length === (config.pairs?.length || 0)) {
                        finishGame(mistakes);
                      }
                    } else {
                      setMistakes((m) => m + 1);
                      window.setTimeout(() => setFlippedCardIds([]), 850);
                    }
                  }
                }}
                className={`min-h-24 rounded-2xl p-3 text-center font-extrabold border-2 transition cursor-pointer flex items-center justify-center ${
                  isSolved
                    ? 'bg-emerald-500 text-white border-emerald-600'
                    : isFlipped
                    ? 'bg-amber-100 text-slate-950 border-amber-400'
                    : 'bg-sky-600 hover:bg-sky-500 text-white border-sky-800 text-2xl'
                }`}
              >
                {isFlipped ? <span className="text-sm sm:text-base">{card.label}</span> : '🌟'}
              </button>
            );
          })}
        </div>
      )}

      {/* MODE 4 & 9: MULTIPLE_CHOICE / AUDIO_RECOGNITION */}
      {(config.type === GameType.MULTIPLE_CHOICE ||
        config.type === GameType.AUDIO_RECOGNITION) &&
        config.multipleChoiceItems && (
          <div className="space-y-4">
            {(() => {
              const item = config.multipleChoiceItems[mcIndex];
              if (!item) return null;
              return (
                <>
                  <div className="rounded-3xl bg-sky-50 border-2 border-sky-200 p-5 text-center space-y-3">
                    {item.visual && <div className="text-4xl">{item.visual}</div>}
                    <p className="text-lg sm:text-xl font-extrabold text-slate-900">
                      {item.prompt}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        void audioService.speak(item.audioPrompt || item.prompt)
                      }
                      className="min-h-12 inline-flex items-center gap-2 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-extrabold px-5 py-2.5 text-sm shadow cursor-pointer"
                    >
                      <Volume2 className="h-5 w-5" />
                      <span>اضغط للاستماع إلى الصوت 🔊</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {item.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (opt === item.correctOption) {
                            triggerGood('أحسنت الاختيار!');
                            if (mcIndex + 1 < (config.multipleChoiceItems?.length || 0)) {
                              setMcIndex((i) => i + 1);
                            } else {
                              finishGame(mistakes);
                            }
                          } else {
                            triggerHint(item.hint);
                          }
                        }}
                        className="min-h-16 rounded-2xl bg-slate-50 hover:bg-amber-100 border-2 border-slate-300 hover:border-amber-400 px-4 py-3 text-xl font-extrabold text-slate-900 transition active:scale-95 cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        )}

      {/* MODE 5: LETTER_TRACING (HTML5 Canvas Touch/Pointer Tracing) */}
      {config.type === GameType.LETTER_TRACING && config.tracingGlyph && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-2.5">
            <div>
              <span className="text-sm font-extrabold text-amber-900">
                مثال الكلمة: {config.tracingGlyph.wordExample}
              </span>
              <p className="text-xs font-bold text-amber-800">
                {config.tracingGlyph.directionHint} — {config.tracingGlyph.wordMeaning}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                drawTracingGuide();
                setStrokePointsCount(0);
              }}
              className="min-h-10 inline-flex items-center gap-1.5 rounded-xl bg-white border border-amber-300 px-3 py-1.5 text-xs font-extrabold text-slate-700 cursor-pointer"
            >
              <Eraser className="h-4 w-4" />
              <span>مسح اللوحة</span>
            </button>
          </div>

          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={440}
              height={250}
              onPointerDown={(e) => {
                const canvas = canvasRef.current;
                if (!canvas) return;
                isDrawingRef.current = true;
                const rect = canvas.getBoundingClientRect();
                const ctx = canvas.getContext('2d');
                if (!ctx) return;
                ctx.strokeStyle = '#0284C7';
                ctx.lineWidth = 14;
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.beginPath();
                ctx.moveTo(
                  ((e.clientX - rect.left) / rect.width) * canvas.width,
                  ((e.clientY - rect.top) / rect.height) * canvas.height
                );
              }}
              onPointerMove={(e) => {
                if (!isDrawingRef.current) return;
                const canvas = canvasRef.current;
                if (!canvas) return;
                const rect = canvas.getBoundingClientRect();
                const ctx = canvas.getContext('2d');
                if (!ctx) return;
                ctx.lineTo(
                  ((e.clientX - rect.left) / rect.width) * canvas.width,
                  ((e.clientY - rect.top) / rect.height) * canvas.height
                );
                ctx.stroke();
                setStrokePointsCount((c) => c + 1);
              }}
              onPointerUp={() => {
                isDrawingRef.current = false;
              }}
              onPointerLeave={() => {
                isDrawingRef.current = false;
              }}
              className="w-full max-w-md rounded-3xl border-4 border-sky-300 shadow-inner touch-none cursor-crosshair bg-amber-50"
            />
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                if (strokePointsCount >= 18) {
                  triggerGood('خطك رائع وجميل جداً يا فنان الحروف!');
                  finishGame(mistakes);
                } else {
                  triggerHint('مرّر إصبعك أو القلم فوق كامل الحرف المنقط لتلوينه بوضوح!');
                }
              }}
              className="min-h-13 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-8 py-3 text-base shadow-md cursor-pointer"
            >
              تحقق من رسم الحرف ✓
            </button>
          </div>
        </div>
      )}

      {/* MODE 6: NUMBER_COUNTING */}
      {config.type === GameType.NUMBER_COUNTING && config.countingChallenge && (
        <div className="space-y-5 text-center">
          <p className="text-base font-extrabold text-slate-700">
            كم ({config.countingChallenge.itemLabel}) ترى في اللوحة؟
          </p>
          <div className="rounded-3xl bg-slate-900 p-6 flex flex-wrap items-center justify-center gap-4 max-w-lg mx-auto shadow-inner">
            {Array.from({ length: config.countingChallenge.targetCount }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => void audioService.speak(String(idx + 1))}
                className="h-14 w-14 rounded-2xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-3xl transition active:scale-110 cursor-pointer"
                title={`انقر للعد: ${idx + 1}`}
              >
                {config.countingChallenge?.itemSymbol}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-lg mx-auto">
            {config.countingChallenge.options.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => {
                  if (num === config.countingChallenge?.targetCount) {
                    triggerGood(`عدّ دقيق! العدد هو ${num}!`);
                    finishGame(mistakes);
                  } else {
                    triggerHint();
                  }
                }}
                className="min-h-16 rounded-2xl bg-sky-50 hover:bg-amber-200 border-2 border-sky-300 text-2xl font-extrabold text-slate-900 tabular-nums transition cursor-pointer"
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODE 7: WORD_BUILDING */}
      {config.type === GameType.WORD_BUILDING && config.wordBuilding && (
        <div className="space-y-5 text-center">
          <div className="text-4xl">{config.wordBuilding.visual}</div>
          <p className="text-base font-bold text-slate-700">
            ركّب كلمة بمعنى: <strong className="text-slate-950">{config.wordBuilding.meaning}</strong>
          </p>

          <div className="min-h-18 rounded-3xl bg-amber-50 border-2 border-dashed border-amber-400 p-4 flex items-center justify-center gap-2 max-w-md mx-auto">
            {builtSyllables.length === 0 ? (
              <span className="text-sm font-bold text-slate-400">
                اضغط المقاطع بالأسفل لتكوين الكلمة...
              </span>
            ) : (
              builtSyllables.map((s) => (
                <span
                  key={s.idx}
                  className="rounded-xl bg-amber-400 text-slate-950 px-4 py-2 text-2xl font-extrabold"
                >
                  {s.text}
                </span>
              ))
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {wordTilePool.map((tile) => {
              const used = builtSyllables.some((b) => b.idx === tile.idx);
              return (
                <button
                  key={tile.idx}
                  type="button"
                  disabled={used}
                  onClick={() => {
                    const next = [...builtSyllables, tile];
                    setBuiltSyllables(next);
                    void audioService.speak(tile.text);
                    const targetLen = config.wordBuilding?.syllables.length || 1;
                    if (next.length === targetLen) {
                      const joined = next.map((x) => x.text).join('');
                      const expected = config.wordBuilding?.syllables.join('');
                      if (joined === expected) {
                        triggerGood(`أحسنت تركيب كلمة ${config.wordBuilding?.targetWord}!`);
                        finishGame(mistakes);
                      } else {
                        triggerHint();
                        window.setTimeout(() => setBuiltSyllables([]), 700);
                      }
                    }
                  }}
                  className="min-h-14 min-w-20 rounded-2xl bg-sky-600 hover:bg-sky-500 disabled:opacity-35 text-white text-xl font-extrabold px-5 py-3 shadow cursor-pointer"
                >
                  {tile.text}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 8: PUZZLE */}
      {config.type === GameType.PUZZLE && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 max-w-md mx-auto">
            {puzzleTiles.map((tile, idx) => {
              const isSelected = selectedTileIdx === idx;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => {
                    if (selectedTileIdx === null) {
                      setSelectedTileIdx(idx);
                      audioService.playSfx('click');
                    } else if (selectedTileIdx === idx) {
                      setSelectedTileIdx(null);
                    } else {
                      const next = [...puzzleTiles];
                      const temp = next[selectedTileIdx];
                      next[selectedTileIdx] = next[idx];
                      next[idx] = temp;
                      setPuzzleTiles(next);
                      setSelectedTileIdx(null);
                      audioService.playSfx('flip');

                      if (next.every((t, i) => t.order === i + 1)) {
                        triggerGood('أحجية مكتملة بترتيب رائع!');
                        finishGame(mistakes);
                      }
                    }
                  }}
                  style={{ backgroundColor: tile.color }}
                  className={`min-h-24 rounded-2xl p-4 text-white font-extrabold text-base shadow-md border-4 transition cursor-pointer ${
                    isSelected ? 'border-slate-950 scale-105' : 'border-white/50'
                  }`}
                >
                  {tile.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 10: ORDERING */}
      {config.type === GameType.ORDERING && config.orderingItems && (
        <div className="space-y-4">
          <p className="text-sm font-extrabold text-slate-700">{config.orderingItems.prompt}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {shuffledOrderingPool.map((item) => {
              const pickedOrder = orderedPickedIds.indexOf(item.id);
              const isPicked = pickedOrder >= 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isPicked}
                  onClick={() => {
                    const expectedItem =
                      config.orderingItems?.correctSequence[orderedPickedIds.length];
                    if (expectedItem && expectedItem.id === item.id) {
                      const next = [...orderedPickedIds, item.id];
                      setOrderedPickedIds(next);
                      triggerGood('ترتيب صحيح!');
                      if (next.length === (config.orderingItems?.correctSequence.length || 0)) {
                        finishGame(mistakes);
                      }
                    } else {
                      triggerHint();
                    }
                  }}
                  className={`min-h-14 rounded-2xl px-4 py-3 text-right font-extrabold border-2 transition cursor-pointer flex items-center justify-between ${
                    isPicked
                      ? 'bg-emerald-500 text-white border-emerald-600'
                      : 'bg-slate-50 hover:bg-sky-50 text-slate-900 border-slate-300'
                  }`}
                >
                  <span>{item.label}</span>
                  {isPicked && (
                    <span className="h-7 w-7 rounded-lg bg-white text-emerald-800 flex items-center justify-center text-xs tabular-nums">
                      {pickedOrder + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 11: CLASSIFICATION */}
      {config.type === GameType.CLASSIFICATION && config.classification && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2.5">
            {config.classification.items.map((item) => {
              const done = classifiedItemIds.includes(item.id);
              const selected = selectedClassItemId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={done}
                  draggable={!done}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', item.id);
                    setSelectedClassItemId(item.id);
                  }}
                  onClick={() => setSelectedClassItemId(item.id)}
                  className={`min-h-12 rounded-2xl px-4 py-2.5 text-sm sm:text-base font-extrabold border-2 transition cursor-pointer ${
                    done
                      ? 'bg-emerald-100 text-emerald-700 border-emerald-200 opacity-50'
                      : selected
                      ? 'bg-sky-600 text-white border-sky-800 scale-105'
                      : 'bg-slate-50 hover:bg-sky-50 text-slate-900 border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {config.classification.buckets.map((bucket) => {
              const itemsInside = config.classification!.items.filter(
                (i) => i.bucketId === bucket.id && classifiedItemIds.includes(i.id)
              );

              const handleBucketDrop = (incomingId: string | null) => {
                if (!incomingId) return;
                const found = config.classification?.items.find((x) => x.id === incomingId);
                if (!found || classifiedItemIds.includes(found.id)) return;
                if (found.bucketId === bucket.id) {
                  const next = [...classifiedItemIds, found.id];
                  setClassifiedItemIds(next);
                  setSelectedClassItemId(null);
                  triggerGood('تصنيف ذكي وصحيح!');
                  if (next.length === (config.classification?.items.length || 0)) {
                    finishGame(mistakes);
                  }
                } else {
                  triggerHint();
                }
              };

              return (
                <button
                  key={bucket.id}
                  type="button"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleBucketDrop(
                      e.dataTransfer.getData('text/plain') || selectedClassItemId
                    );
                  }}
                  onClick={() => handleBucketDrop(selectedClassItemId)}
                  className="min-h-32 rounded-3xl bg-amber-50/70 hover:bg-amber-100/80 border-3 border-dashed border-amber-400 p-4 text-right flex flex-col justify-between transition cursor-pointer"
                >
                  <span className="text-base font-extrabold text-amber-950">
                    {bucket.label}
                  </span>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {itemsInside.map((it) => (
                      <span
                        key={it.id}
                        className="rounded-xl bg-emerald-600 text-white px-2.5 py-1 text-xs font-bold"
                      >
                        {it.label} ✓
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 12: INTERACTIVE_STORY */}
      {config.type === GameType.INTERACTIVE_STORY && config.storyNodes && (
        <div className="space-y-4">
          {(() => {
            const node = config.storyNodes[storyIdx];
            if (!node) return null;
            return (
              <div className="rounded-3xl bg-violet-50 border-2 border-violet-200 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-violet-800">{node.speaker}</span>
                  <span className="text-3xl">{node.sceneVisual}</span>
                </div>
                <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                  {node.narrative}
                </p>
                <p className="text-sm font-extrabold text-violet-950">{node.question}</p>
                <div className="space-y-2.5">
                  {node.choices.map((ch) => (
                    <button
                      key={ch.label}
                      type="button"
                      onClick={() => {
                        if (ch.isCorrect) {
                          triggerGood(ch.feedback);
                          if (storyIdx + 1 < (config.storyNodes?.length || 0)) {
                            setStoryIdx((s) => s + 1);
                          } else {
                            finishGame(mistakes);
                          }
                        } else {
                          triggerHint(ch.feedback);
                        }
                      }}
                      className="w-full min-h-13 rounded-2xl bg-white hover:bg-violet-100 border-2 border-violet-300 px-4 py-3 text-right text-sm sm:text-base font-extrabold text-slate-900 transition cursor-pointer"
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
