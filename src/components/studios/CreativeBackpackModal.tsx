import { useEffect, useRef, useState } from 'react';
import {
  Award,
  DownloadCloud,
  Eraser,
  Film,
  Lock,
  Music,
  Play,
  Sparkles,
  Square,
  Upload,
  X,
} from 'lucide-react';
import type { ChildProfile } from '../../types/curriculum';
import { BADGES_CATALOG } from '../../data/curriculum';
import { audioService } from '../../services/audioService';
import { getDownloadedLessons } from '../../services/offlineSyncService';

interface CreativeBackpackModalProps {
  child: ChildProfile;
  initialTab?: 'badges' | 'music' | 'video' | 'offline';
  onClose: () => void;
  onOpenDownloadedLesson: (lessonId: string) => void;
}

const BRUSH_COLORS = ['#EF4444', '#0284C7', '#10B981', '#F59E0B', '#8B5CF6', '#0F172A'];

export function CreativeBackpackModal({
  child,
  initialTab = 'badges',
  onClose,
  onOpenDownloadedLesson,
}: CreativeBackpackModalProps) {
  const [tab, setTab] = useState<'badges' | 'music' | 'video' | 'offline'>(initialTab);

  // Offline downloaded lessons
  const [offlineLessons, setOfflineLessons] = useState<
    Array<{ id: string; subjectId: string; title: string; downloadedAtIso: string }>
  >([]);

  // Music Studio State (Lyria 3 + Web Audio Synth)
  const [songTopic, setSongTopic] = useState(
    'أنشودة مفرحة عن حروف الهجاء العربية ومحبة ماما وبابا'
  );
  const [songMode, setSongMode] = useState<'clip' | 'full'>('clip');
  const [songLoading, setSongLoading] = useState(false);
  const [songLyrics, setSongLyrics] = useState<string | null>(null);
  const [songAudioUrl, setSongAudioUrl] = useState<string | null>(null);
  const [stopSynthFn, setStopSynthFn] = useState<(() => void) | null>(null);

  // Drawing / Photo-to-Video Studio State (Gemini Omni 1.1 Flash)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [brushColor, setBrushColor] = useState('#0284C7');
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [videoPrompt, setVideoPrompt] = useState(
    'اجعل الرسمة تتحرك وتبتسم في عالم كرتوني مشرق وجميل'
  );
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [localMotionPreview, setLocalMotionPreview] = useState<string | null>(null);
  const [videoNotice, setVideoNotice] = useState<string | null>(null);

  useEffect(() => {
    void getDownloadedLessons().then(setOfflineLessons);
  }, []);

  // Initialize drawing pad white canvas
  const clearDrawingCanvas = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#FFFBEB';
    ctx.fillRect(0, 0, c.width, c.height);
    setUploadedPreview(null);
    setLocalMotionPreview(null);
    setVideoUrl(null);
  };

  useEffect(() => {
    if (tab === 'video') {
      window.setTimeout(clearDrawingCanvas, 40);
    }
  }, [tab]);

  const handleGenerateMusic = async () => {
    setSongLoading(true);
    setSongAudioUrl(null);
    stopSynthFn?.();
    try {
      const res = await fetch('/api/music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: songTopic, mode: songMode }),
      });
      const data = (await res.json()) as {
        audioDataUrl?: string;
        lyrics?: string;
        fallbackSynth?: boolean;
      };
      setSongLyrics(
        data.lyrics ||
          'مدرستي يا بيت النور .. فيها الفرحة والسرور\nنقرا بـابـا ومـامـا .. ونغني أحلى السطور!'
      );
      if (data.audioDataUrl) {
        setSongAudioUrl(data.audioDataUrl);
      } else {
        const stopper = audioService.playCheerfulMelody();
        setStopSynthFn(() => stopper);
      }
    } catch {
      setSongLyrics('مدرستي يا مدرستي .. بالعلم نرتقي ونبتسم!');
      const stopper = audioService.playCheerfulMelody();
      setStopSynthFn(() => stopper);
    } finally {
      setSongLoading(false);
    }
  };

  const handleGenerateVideo = async () => {
    const sourceDataUrl =
      uploadedPreview || canvasRef.current?.toDataURL('image/png') || '';
    if (!sourceDataUrl) return;

    setVideoLoading(true);
    setVideoUrl(null);
    setLocalMotionPreview(null);
    setVideoNotice(null);

    try {
      const res = await fetch('/api/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: sourceDataUrl,
          mimeType: 'image/png',
          prompt: videoPrompt,
          aspectRatio,
        }),
      });
      const data = (await res.json()) as {
        videoDataUrl?: string;
        fallbackAnimation?: boolean;
        message?: string;
      };
      if (data.videoDataUrl) {
        setVideoUrl(data.videoDataUrl);
        audioService.playSfx('celebrate');
      } else {
        setLocalMotionPreview(sourceDataUrl);
        setVideoNotice(data.message || 'تم تحريك لوحتك الفنية في المسرح الكرتوني التفاعلي!');
        audioService.playSfx('celebrate');
      }
    } catch {
      setLocalMotionPreview(sourceDataUrl);
      setVideoNotice('تم تحريك لوحتك الفنية في المسرح الكرتوني التفاعلي!');
    } finally {
      setVideoLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 bg-slate-950/88 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div className="w-full max-w-4xl rounded-3xl bg-white text-slate-900 border-4 border-sky-400 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <header className="bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-amber-300">
              🎒 حقيبة التعلم والإبداع — {child.nickname}
            </h2>
            <p className="text-xs text-slate-300">
              الأوسمة المكتسبة، استوديو الأناشيد، تحريك الرسومات، والدروس المحفوظة دون إنترنت
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopSynthFn?.();
              audioService.stopSpeech();
              onClose();
            }}
            className="h-10 w-10 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center cursor-pointer"
          >
            <X className="h-5 w-5 text-rose-400" />
          </button>
        </header>

        {/* Tabs */}
        <nav className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-100 p-3 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setTab('badges')}
            className={`min-h-11 rounded-2xl px-3 py-2 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              tab === 'badges'
                ? 'bg-violet-600 text-white shadow'
                : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Award className="h-4 w-4" />
            <span>أوسمتي ({child.badges.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('music')}
            className={`min-h-11 rounded-2xl px-3 py-2 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              tab === 'music'
                ? 'bg-amber-400 text-slate-950 shadow'
                : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Music className="h-4 w-4" />
            <span>استوديو الأناشيد</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('video')}
            className={`min-h-11 rounded-2xl px-3 py-2 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              tab === 'video'
                ? 'bg-sky-600 text-white shadow'
                : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Film className="h-4 w-4" />
            <span>حرك رسمتك لفيديو</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('offline')}
            className={`min-h-11 rounded-2xl px-3 py-2 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              tab === 'offline'
                ? 'bg-emerald-600 text-white shadow'
                : 'bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <DownloadCloud className="h-4 w-4" />
            <span>دروس دون نت ({offlineLessons.length})</span>
          </button>
        </nav>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* TAB 1: BADGES */}
          {tab === 'badges' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              {BADGES_CATALOG.map((badge) => {
                const unlocked = child.badges.includes(badge.id);
                return (
                  <button
                    key={badge.id}
                    type="button"
                    onClick={() =>
                      void audioService.speak(`${badge.title}. ${badge.description}`)
                    }
                    className={`rounded-3xl p-4 text-right border-2 transition cursor-pointer ${
                      unlocked
                        ? 'bg-amber-50 border-amber-400 shadow-sm'
                        : 'bg-slate-100 border-slate-200 opacity-65'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{unlocked ? '🏅' : '🔒'}</span>
                      <span className="rounded-lg bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-extrabold text-slate-600">
                        {badge.category}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 mt-2">
                      {badge.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {badge.description}
                    </p>
                    {!unlocked && (
                      <div className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                        <Lock className="h-3 w-3" />
                        <span>أكمل دروس المادة لفتح الوسام</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* TAB 2: LYRIA EDUCATIONAL KIDS SONG STUDIO */}
          {tab === 'music' && (
            <div className="space-y-4">
              <div className="rounded-3xl bg-amber-50 border-2 border-amber-300 p-5 space-y-4">
                <h3 className="text-lg font-extrabold text-slate-900">
                  🎵 مؤلف الأناشيد المدرسية الذكي
                </h3>
                <p className="text-sm text-slate-700">
                  اكتب موضوع النشيد (مثل حروف المد، الأرقام، أو الحواس الخمس) لنؤلف وننشد معاً!
                </p>

                <textarea
                  rows={2}
                  value={songTopic}
                  onChange={(e) => setSongTopic(e.target.value)}
                  className="w-full rounded-2xl bg-white border-2 border-amber-300 p-3 text-sm font-bold text-slate-900 focus:outline-none focus:border-sky-500"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSongMode('clip')}
                      className={`rounded-xl px-3.5 py-2 text-xs font-extrabold border cursor-pointer ${
                        songMode === 'clip'
                          ? 'bg-slate-900 text-amber-300 border-slate-900'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      مقطع سريع (30 ثانية)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSongMode('full')}
                      className={`rounded-xl px-3.5 py-2 text-xs font-extrabold border cursor-pointer ${
                        songMode === 'full'
                          ? 'bg-slate-900 text-amber-300 border-slate-900'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      أنشودة كاملة
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={songLoading}
                    onClick={() => void handleGenerateMusic()}
                    className="min-h-12 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-extrabold px-6 py-2.5 text-sm shadow cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>{songLoading ? 'جاري تلحين الأنشودة...' : 'ألّف وشغّل الأنشودة 🎶'}</span>
                  </button>
                </div>
              </div>

              {songLyrics && (
                <div className="rounded-3xl bg-white border-2 border-slate-200 p-5 space-y-3 text-center">
                  <p className="text-base sm:text-lg font-extrabold text-slate-900 whitespace-pre-line leading-loose">
                    {songLyrics}
                  </p>
                  {songAudioUrl ? (
                    <audio controls src={songAudioUrl} className="w-full mt-2" />
                  ) : (
                    <div className="flex flex-wrap justify-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          stopSynthFn?.();
                          const s = audioService.playCheerfulMelody();
                          setStopSynthFn(() => s);
                          void audioService.speak(songLyrics);
                        }}
                        className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-sky-600 text-white font-extrabold px-4 py-2 text-xs cursor-pointer"
                      >
                        <Play className="h-4 w-4 fill-white" />
                        <span>إنشاد مع اللحن الموسيقي</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          stopSynthFn?.();
                          audioService.stopSpeech();
                        }}
                        className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-slate-200 text-slate-800 font-extrabold px-4 py-2 text-xs cursor-pointer"
                      >
                        <Square className="h-3.5 w-3.5 fill-slate-800" />
                        <span>إيقاف</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: KID DRAWING / PHOTO-TO-VIDEO STUDIO */}
          {tab === 'video' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {BRUSH_COLORS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setBrushColor(hex)}
                        style={{ backgroundColor: hex }}
                        className={`h-8 w-8 rounded-full border-2 cursor-pointer ${
                          brushColor === hex ? 'border-slate-950 scale-110' : 'border-white'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="min-h-9 inline-flex items-center gap-1 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 px-3 py-1.5 text-xs font-extrabold cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>رفع صورة</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              setUploadedPreview(reader.result);
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={clearDrawingCanvas}
                      className="min-h-9 inline-flex items-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 text-xs font-extrabold cursor-pointer"
                    >
                      <Eraser className="h-3.5 w-3.5" />
                      <span>مسح</span>
                    </button>
                  </div>
                </div>

                {uploadedPreview ? (
                  <img
                    src={uploadedPreview}
                    alt="رسمة الطفل"
                    className="w-full h-56 object-contain rounded-3xl border-4 border-sky-300 bg-amber-50"
                  />
                ) : (
                  <canvas
                    ref={canvasRef}
                    width={420}
                    height={250}
                    onPointerDown={(e) => {
                      const c = canvasRef.current;
                      if (!c) return;
                      drawingRef.current = true;
                      const rect = c.getBoundingClientRect();
                      const ctx = c.getContext('2d');
                      if (!ctx) return;
                      ctx.strokeStyle = brushColor;
                      ctx.lineWidth = 8;
                      ctx.lineCap = 'round';
                      ctx.beginPath();
                      ctx.moveTo(
                        ((e.clientX - rect.left) / rect.width) * c.width,
                        ((e.clientY - rect.top) / rect.height) * c.height
                      );
                    }}
                    onPointerMove={(e) => {
                      if (!drawingRef.current) return;
                      const c = canvasRef.current;
                      if (!c) return;
                      const rect = c.getBoundingClientRect();
                      const ctx = c.getContext('2d');
                      if (!ctx) return;
                      ctx.lineTo(
                        ((e.clientX - rect.left) / rect.width) * c.width,
                        ((e.clientY - rect.top) / rect.height) * c.height
                      );
                      ctx.stroke();
                    }}
                    onPointerUp={() => {
                      drawingRef.current = false;
                    }}
                    onPointerLeave={() => {
                      drawingRef.current = false;
                    }}
                    className="w-full rounded-3xl border-4 border-sky-300 bg-amber-50 touch-none cursor-crosshair"
                  />
                )}

                <input
                  type="text"
                  value={videoPrompt}
                  onChange={(e) => setVideoPrompt(e.target.value)}
                  className="w-full rounded-2xl border-2 border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm font-bold"
                  placeholder="صف كيف تتحرك رسمتك..."
                />

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAspectRatio('16:9')}
                      className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border cursor-pointer ${
                        aspectRatio === '16:9'
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      عرضي 16:9
                    </button>
                    <button
                      type="button"
                      onClick={() => setAspectRatio('9:16')}
                      className={`rounded-xl px-3 py-1.5 text-xs font-extrabold border cursor-pointer ${
                        aspectRatio === '9:16'
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      طولي 9:16
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={videoLoading}
                    onClick={() => void handleGenerateVideo()}
                    className="min-h-11 inline-flex items-center gap-2 rounded-2xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-extrabold px-5 py-2 text-sm shadow cursor-pointer"
                  >
                    <Film className="h-4 w-4" />
                    <span>{videoLoading ? 'جاري التحريك...' : 'حرّك رسمتي الآن!'}</span>
                  </button>
                </div>
              </div>

              {/* Video Output Theater */}
              <div className="rounded-3xl bg-slate-900 text-white p-5 flex flex-col items-center justify-center text-center min-h-64 space-y-3">
                {videoUrl ? (
                  <video
                    controls
                    autoPlay
                    loop
                    src={videoUrl}
                    className="max-h-64 rounded-2xl border-2 border-amber-300"
                  />
                ) : localMotionPreview ? (
                  <div className="space-y-3">
                    <div className="overflow-hidden rounded-2xl border-4 border-amber-300 bg-amber-50 p-2">
                      <img
                        src={localMotionPreview}
                        alt="عرض كرتوني متحرك"
                        className="max-h-52 mx-auto transition-transform duration-700 hover:scale-110 animate-bounce"
                      />
                    </div>
                    {videoNotice && (
                      <p className="text-xs font-bold text-amber-300">{videoNotice}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm font-bold text-slate-400">
                    ارسم شجرة أو حرفاً أو نجمة على اللوحة اليمنى ثم اضغط «حرّك رسمتي الآن» لمشاهدتها تنبض بالحياة!
                  </p>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: OFFLINE DOWNLOADED LESSONS */}
          {tab === 'offline' && (
            <div className="space-y-3">
              {offlineLessons.length === 0 ? (
                <div className="rounded-3xl bg-slate-50 border-2 border-slate-200 p-8 text-center space-y-2">
                  <p className="text-base font-extrabold text-slate-800">
                    جميع الألعاب الأساسية تعمل تلقائياً دون إنترنت!
                  </p>
                  <p className="text-xs font-bold text-slate-500">
                    ويمكنك أيضاً الضغط على زر «حفظ دون نت» داخل قارئ الكتاب الرقمي لإضافة دروسك المفضلة هنا للوصول السريع.
                  </p>
                </div>
              ) : (
                offlineLessons.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <h4 className="text-sm sm:text-base font-extrabold text-slate-900">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-500">محفوظ وجاهز للتشغيل بلا إنترنت</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDownloadedLesson(item.id)}
                      className="min-h-11 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-4 py-2 text-xs sm:text-sm cursor-pointer"
                    >
                      افتح الدرس الآن
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
