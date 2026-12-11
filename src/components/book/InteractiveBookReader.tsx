import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { PageFlip } from 'page-flip/dist/js/page-flip.module.js';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  DownloadCloud,
  Gamepad2,
  Lightbulb,
  List,
  Maximize2,
  Minimize2,
  Sparkles,
  Volume2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { BookHotspot, Lesson, SubjectWorld } from '../../types/curriculum';
import { audioService } from '../../services/audioService';
import {
  getBookBookmark,
  markLessonDownloadedOffline,
  saveBookBookmark,
} from '../../services/offlineSyncService';

// Configure PDF.js worker via Vite ESM asset URL
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

interface InteractiveBookReaderProps {
  subject: SubjectWorld;
  childId: string;
  initialPdfPage?: number;
  initialLesson?: Lesson;
  onClose: () => void;
  onJumpToLessonJourney: (lesson: Lesson, startStage?: number) => void;
}

export function InteractiveBookReader({
  subject,
  childId,
  initialPdfPage,
  initialLesson,
  onClose,
  onJumpToLessonJourney,
}: InteractiveBookReaderProps) {
  const readerShellRef = useRef<HTMLDivElement | null>(null);
  const flipMountRef = useRef<HTMLDivElement | null>(null);
  const pageFlipRef = useRef<PageFlip | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const pageImageCacheRef = useRef<Map<number, string>>(new Map());

  const [totalPages, setTotalPages] = useState<number>(subject.totalPdfPages);
  const [currentPdfPage, setCurrentPdfPage] = useState<number>(initialPdfPage || 1);
  const [leftImg, setLeftImg] = useState<string | null>(null);
  const [rightImg, setRightImg] = useState<string | null>(null);
  const [loadingPdf, setLoadingPdf] = useState<boolean>(true);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const [zoom, setZoom] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showToc, setShowToc] = useState<boolean>(false);
  const [jumpInput, setJumpInput] = useState<string>('');
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [activeHotspot, setActiveHotspot] = useState<BookHotspot | null>(null);
  const [offlineSavedBanner, setOfflineSavedBanner] = useState<boolean>(false);
  const [flipAnimating, setFlipAnimating] = useState<'next' | 'prev' | null>(null);
  const [isMobileView, setIsMobileView] = useState<boolean>(
    typeof window !== 'undefined' ? window.innerWidth < 900 : false
  );

  // Touch swipe tracking for natural mobile page turn
  const swipeStartXRef = useRef<number | null>(null);

  useEffect(() => {
    const onResize = () => setIsMobileView(window.innerWidth < 900);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Load PDF Document + Restore Last Read Page Bookmark if initialPdfPage wasn't explicitly passed
  useEffect(() => {
    let cancelled = false;
    setLoadingPdf(true);
    setPdfError(null);
    pageImageCacheRef.current.clear();

    (async () => {
      try {
        const savedBookmark = !initialPdfPage
          ? await getBookBookmark(childId, subject.id)
          : null;
        const loadingTask = pdfjsLib.getDocument({ url: subject.pdfPath });
        const doc = await loadingTask.promise;
        if (cancelled) return;
        pdfDocRef.current = doc;
        setTotalPages(doc.numPages);

        const targetStart = Math.min(
          doc.numPages,
          Math.max(1, initialPdfPage || savedBookmark || 1)
        );
        setCurrentPdfPage(targetStart);
      } catch (err) {
        if (!cancelled) {
          setPdfError(
            err instanceof Error
              ? err.message
              : 'تعذر فتح ملف الكتاب المدرسي الرسمي. تأكد من الاتصال في المرة الأولى.'
          );
        }
      } finally {
        if (!cancelled) setLoadingPdf(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [subject.pdfPath, subject.id, childId, initialPdfPage]);

  // Render a single PDF page to a crisp cached PNG DataURL
  const renderPageToDataUrl = useCallback(async (pageNum: number): Promise<string | null> => {
    const doc = pdfDocRef.current;
    if (!doc || pageNum < 1 || pageNum > doc.numPages) return null;

    const cached = pageImageCacheRef.current.get(pageNum);
    if (cached) return cached;

    const page = await doc.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1.55 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    await page.render({
      canvasContext: ctx,
      viewport,
      canvas,
    }).promise;

    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    pageImageCacheRef.current.set(pageNum, dataUrl);
    return dataUrl;
  }, []);

  // Render current open-book spread (RTL: Right page = currentPdfPage, Left page = currentPdfPage + 1)
  useEffect(() => {
    if (loadingPdf || !pdfDocRef.current) return;
    let cancelled = false;

    void saveBookBookmark(childId, subject.id, currentPdfPage);

    (async () => {
      const rUrl = await renderPageToDataUrl(currentPdfPage);
      const lUrl =
        !isMobileView && currentPdfPage + 1 <= totalPages
          ? await renderPageToDataUrl(currentPdfPage + 1)
          : null;

      if (!cancelled) {
        setRightImg(rUrl);
        setLeftImg(lUrl);
      }

      // Pre-warm next page in background for zero-lag flipping
      if (currentPdfPage + 2 <= totalPages) {
        void renderPageToDataUrl(currentPdfPage + 2);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [currentPdfPage, isMobileView, loadingPdf, renderPageToDataUrl, totalPages, childId, subject.id]);

  // Attach subtle PageFlip controller instance for tactile corner/flip physics metadata
  useEffect(() => {
    const el = flipMountRef.current;
    if (!el) return;
    try {
      const pf = new PageFlip(el, {
        width: 320,
        height: 440,
        size: 'stretch',
        showCover: false,
      });
      pageFlipRef.current = pf;
      return () => {
        try {
          pf.destroy();
        } catch {
          // Safe cleanup
        }
      };
    } catch {
      return;
    }
  }, []);

  // Match lesson associated with the currently viewed PDF page(s)
  const matchedLesson = useMemo<Lesson | null>(() => {
    const flat = subject.units.flatMap((u) => u.lessons);
    const exact = flat.find(
      (l) =>
        currentPdfPage >= l.pdfPage &&
        currentPdfPage <= (l.pdfEndPage || l.pdfPage + 2)
    );
    return exact || initialLesson || flat[0] || null;
  }, [subject.units, currentPdfPage, initialLesson]);

  const stepSize = isMobileView ? 1 : 2;

  const goToPage = (target: number, dir?: 'next' | 'prev') => {
    const clamped = Math.min(totalPages, Math.max(1, target));
    if (clamped === currentPdfPage) return;
    audioService.playSfx('flip');
    setActiveHotspot(null);
    if (dir) {
      setFlipAnimating(dir);
      window.setTimeout(() => setFlipAnimating(null), 280);
    }
    setCurrentPdfPage(clamped);
  };

  const toggleFullscreen = async () => {
    if (!readerShellRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await readerShellRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const handleHotspotClick = (hs: BookHotspot) => {
    setActiveHotspot(hs);
    void audioService.speak(hs.speechText, {
      lang: subject.id === 'english' && /^[A-Za-z]/.test(hs.label) ? 'en-GB' : 'ar-SA',
    });
    if (hs.kind === 'game' && matchedLesson) {
      onJumpToLessonJourney(matchedLesson, 5);
    }
  };

  const handleDownloadLessonOffline = async () => {
    if (!matchedLesson) return;
    await markLessonDownloadedOffline(matchedLesson);
    audioService.playSfx('success');
    setOfflineSavedBanner(true);
    window.setTimeout(() => setOfflineSavedBanner(false), 3000);
  };

  const printedBookPage = currentPdfPage + (subject.bookPageOffset || 0);

  return (
    <div
      ref={readerShellRef}
      dir="rtl"
      className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col overflow-hidden"
    >
      {/* Hidden mount node for PageFlip module lifecycle */}
      <div ref={flipMountRef} className="hidden" aria-hidden="true" />

      {/* Reader Top Control Bar */}
      <header className="bg-slate-900 border-b-2 border-slate-800 px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              audioService.stopSpeech();
              onClose();
            }}
            className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold px-3.5 py-2 text-sm border border-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4 text-rose-400" />
            <span>إغلاق الكتاب</span>
          </button>

          <button
            type="button"
            onClick={() => setShowToc((v) => !v)}
            className={`min-h-11 inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-sm font-extrabold border transition cursor-pointer ${
              showToc
                ? 'bg-amber-400 text-slate-950 border-amber-200'
                : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'
            }`}
          >
            <List className="h-4 w-4" />
            <span>فهرس الوحدات</span>
          </button>

          <div className="hidden md:block pr-2">
            <h2 className="text-sm font-extrabold text-white">{subject.officialBookTitle}</h2>
            <p className="text-xs text-sky-300 tabular-nums">
              صفحة ملف الـ PDF: {currentPdfPage} من {totalPages} • صفحة الكتاب: {printedBookPage}
            </p>
          </div>
        </div>

        {/* Zoom, Page Jump, Smart Layer Toggle, Offline Save & Jump to Game */}
        <div className="flex flex-wrap items-center gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const num = Number(jumpInput);
              if (Number.isFinite(num) && num >= 1) {
                goToPage(num);
                setJumpInput('');
              }
            }}
            className="flex items-center gap-1 rounded-xl bg-slate-800 border border-slate-700 px-2 py-1"
          >
            <input
              type="number"
              min={1}
              max={totalPages}
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
              placeholder={`ص 1-${totalPages}`}
              className="w-18 bg-transparent text-xs font-bold text-white placeholder:text-slate-400 focus:outline-none tabular-nums"
            />
            <button
              type="submit"
              className="rounded-lg bg-sky-600 hover:bg-sky-500 px-2 py-1 text-xs font-bold cursor-pointer"
            >
              انتقال
            </button>
          </form>

          <div className="flex items-center rounded-2xl bg-slate-800 border border-slate-700 p-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.2).toFixed(2)))}
              className="h-9 w-9 rounded-xl hover:bg-slate-700 flex items-center justify-center cursor-pointer"
              title="تصغير"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <span className="px-2 text-xs font-bold tabular-nums">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.0, +(z + 0.2).toFixed(2)))}
              className="h-9 w-9 rounded-xl hover:bg-slate-700 flex items-center justify-center cursor-pointer"
              title="تكبير"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowHotspots((v) => !v)}
            className={`min-h-11 inline-flex items-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-extrabold border transition cursor-pointer ${
              showHotspots
                ? 'bg-emerald-500 text-slate-950 border-emerald-200'
                : 'bg-slate-800 text-slate-300 border-slate-700'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>النقاط الناطقة</span>
          </button>

          {matchedLesson && (
            <>
              <button
                type="button"
                onClick={() => void handleDownloadLessonOffline()}
                className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold px-3 py-2 text-xs border border-slate-700 cursor-pointer"
                title="حفظ هذا الدرس للعمل دون إنترنت"
              >
                <DownloadCloud className="h-4 w-4" />
                <span className="hidden sm:inline">حفظ دون نت</span>
              </button>

              <button
                type="button"
                onClick={() => onJumpToLessonJourney(matchedLesson, 5)}
                className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-3.5 py-2 text-xs sm:text-sm shadow-md cursor-pointer"
              >
                <Gamepad2 className="h-4 w-4" />
                <span>العب نشاط الصفحة</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className="h-11 w-11 rounded-2xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center border border-slate-700 cursor-pointer"
            title="ملء الشاشة"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {offlineSavedBanner && (
        <div className="bg-emerald-600 text-white text-center py-1.5 text-xs font-extrabold">
          تم حفظ الدرس ونشاطاته في حقيبة التعلم للعمل دون اتصال بالإنترنت!
        </div>
      )}

      {/* Main Open-Book Workspace */}
      <div className="relative flex-1 flex overflow-hidden">
        {/* Table of Contents Drawer */}
        {showToc && (
          <aside className="w-80 max-w-full bg-slate-900 border-l-2 border-slate-800 overflow-y-auto p-4 space-y-4 z-30">
            <h3 className="text-base font-extrabold text-amber-300 flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              <span>فهرس الوحدات والدروس</span>
            </h3>
            {subject.units.map((unit) => (
              <div key={unit.id} className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    goToPage(unit.pdfStartPage);
                    setShowToc(false);
                  }}
                  className="w-full text-right rounded-xl bg-slate-800 hover:bg-slate-700 px-3 py-2 text-xs font-extrabold text-sky-300 cursor-pointer"
                >
                  {unit.title} (ص {unit.bookStartPage})
                </button>
                <div className="pr-2 space-y-1">
                  {unit.lessons.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => {
                        goToPage(l.pdfPage);
                        setShowToc(false);
                      }}
                      className={`w-full text-right rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                        matchedLesson?.id === l.id
                          ? 'bg-amber-400 text-slate-950'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">{l.title}</span>
                      <span className="tabular-nums shrink-0 mr-2">ص{l.bookPage}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </aside>
        )}

        {/* Open-Book Spread Stage with Touch Swipe & Realistic Spine Shadow */}
        <div
          className="flex-1 overflow-auto flex items-center justify-center p-3 sm:p-6 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900"
          onTouchStart={(e) => {
            swipeStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (swipeStartXRef.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? swipeStartXRef.current;
            const deltaX = endX - swipeStartXRef.current;
            swipeStartXRef.current = null;
            if (Math.abs(deltaX) > 55) {
              // In Arabic RTL book: swiping right advances to next page, swiping left goes back
              if (deltaX > 0) {
                goToPage(currentPdfPage + stepSize, 'next');
              } else {
                goToPage(currentPdfPage - stepSize, 'prev');
              }
            }
          }}
        >
          {loadingPdf ? (
            <div className="text-center space-y-3">
              <div className="mx-auto h-14 w-14 rounded-2xl bg-sky-500/20 border-2 border-sky-400 flex items-center justify-center text-2xl">
                📖
              </div>
              <p className="text-base font-extrabold text-sky-200">
                جاري فتح الكتاب المدرسي الرسمي ({subject.name})...
              </p>
            </div>
          ) : pdfError ? (
            <div className="max-w-md rounded-3xl bg-slate-900 border-2 border-rose-400 p-6 text-center space-y-3">
              <p className="text-base font-extrabold text-rose-300">{pdfError}</p>
              {matchedLesson && (
                <button
                  type="button"
                  onClick={() => onJumpToLessonJourney(matchedLesson, 1)}
                  className="min-h-11 rounded-2xl bg-amber-400 text-slate-950 font-extrabold px-5 py-2.5 text-sm cursor-pointer"
                >
                  انتقل إلى شرح وألعاب الدرس التفاعلية
                </button>
              )}
            </div>
          ) : (
            <div
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center top' }}
              className={`transition-transform duration-300 ${
                flipAnimating === 'next'
                  ? '-rotate-y-3 scale-[0.985]'
                  : flipAnimating === 'prev'
                  ? 'rotate-y-3 scale-[0.985]'
                  : ''
              }`}
            >
              {/* Open Book Frame (Right page first in RTL, Spine in center, Left page second) */}
              <div className="relative flex flex-row rounded-2xl bg-amber-100 p-2 sm:p-3.5 shadow-[0_24px_60px_rgba(0,0,0,0.75)] border-4 border-amber-700/70">
                {/* Right Page (Current Page in Arabic RTL) */}
                <div className="relative bg-white rounded-r-xl overflow-hidden shadow-inner">
                  {rightImg ? (
                    <img
                      src={rightImg}
                      alt={`صفحة ${currentPdfPage}`}
                      className="max-h-[72vh] w-auto object-contain select-none pointer-events-none"
                    />
                  ) : (
                    <div className="h-[65vh] w-[44vw] max-w-md flex items-center justify-center text-slate-400 font-bold">
                      جاري رسم الصفحة...
                    </div>
                  )}

                  {/* Interactive Smart Hotspots Layer on Right Page */}
                  {showHotspots &&
                    matchedLesson?.hotspots?.map((hs) => (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => handleHotspotClick(hs)}
                        style={{ top: `${hs.y}%`, left: `${hs.x}%` }}
                        className={`-translate-x-1/2 -translate-y-1/2 absolute z-20 min-h-10 rounded-2xl px-3 py-1.5 text-xs font-extrabold shadow-lg border-2 flex items-center gap-1.5 transition hover:scale-105 cursor-pointer ${
                          hs.kind === 'game'
                            ? 'bg-amber-400 text-slate-950 border-white'
                            : hs.kind === 'explain'
                            ? 'bg-emerald-600 text-white border-emerald-200'
                            : 'bg-sky-600 text-white border-sky-200'
                        }`}
                      >
                        {hs.kind === 'game' ? (
                          <Gamepad2 className="h-3.5 w-3.5 shrink-0" />
                        ) : hs.kind === 'explain' ? (
                          <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span>{hs.label}</span>
                      </button>
                    ))}

                  <span className="absolute bottom-2 right-3 rounded-lg bg-slate-900/80 text-white px-2.5 py-0.5 text-xs font-bold tabular-nums">
                    PDF ص {currentPdfPage}
                  </span>
                </div>

                {/* Realistic Center Book Spine */}
                {!isMobileView && leftImg && (
                  <div className="w-4 bg-gradient-to-r from-slate-900/35 via-amber-950/60 to-slate-900/35 shrink-0" />
                )}

                {/* Left Page (Next Page in Arabic RTL Desktop Spread) */}
                {!isMobileView && leftImg && (
                  <div className="relative bg-white rounded-l-xl overflow-hidden shadow-inner">
                    <img
                      src={leftImg}
                      alt={`صفحة ${currentPdfPage + 1}`}
                      className="max-h-[72vh] w-auto object-contain select-none pointer-events-none"
                    />
                    <span className="absolute bottom-2 left-3 rounded-lg bg-slate-900/80 text-white px-2.5 py-0.5 text-xs font-bold tabular-nums">
                      PDF ص {currentPdfPage + 1}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Active Hotspot Simplified Explanation Popover */}
        {activeHotspot && (
          <div className="absolute bottom-20 right-6 z-30 max-w-sm rounded-3xl bg-slate-900 border-2 border-amber-300 p-4 shadow-2xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-amber-300 flex items-center gap-1.5">
                <Volume2 className="h-4 w-4" />
                {activeHotspot.label}
              </span>
              <button
                type="button"
                onClick={() => setActiveHotspot(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-slate-100 leading-relaxed">
              {activeHotspot.explanation || activeHotspot.speechText}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => void audioService.speak(activeHotspot.speechText)}
                className="rounded-xl bg-sky-600 hover:bg-sky-500 px-3 py-1.5 text-xs font-bold cursor-pointer"
              >
                أعد النطق الصوتي 🔊
              </button>
              {matchedLesson && (
                <button
                  type="button"
                  onClick={() => onJumpToLessonJourney(matchedLesson, 3)}
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-bold cursor-pointer"
                >
                  افتح شرح الدرس الكامل
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Book Page Flip Navigation Bar */}
      <footer className="bg-slate-900 border-t-2 border-slate-800 px-4 py-2.5 flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={currentPdfPage <= 1}
          onClick={() => goToPage(currentPdfPage - stepSize, 'prev')}
          className="min-h-12 inline-flex items-center gap-2 rounded-2xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 px-4 py-2 text-sm font-extrabold border border-slate-700 cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
          <span>الصفحة السابقة</span>
        </button>

        <div className="text-center">
          {matchedLesson && (
            <button
              type="button"
              onClick={() => onJumpToLessonJourney(matchedLesson, 1)}
              className="text-xs sm:text-sm font-extrabold text-amber-300 hover:underline cursor-pointer"
            >
              الدرس المرتبط بهذه الصفحة: {matchedLesson.title} ← ابدأ الشرح واللعبة
            </button>
          )}
          <p className="text-[11px] text-slate-400 tabular-nums">
            اسحب الصفحة يميناً أو يساراً للتقليب • محفوظة تلقائياً عند الصفحة {currentPdfPage}
          </p>
        </div>

        <button
          type="button"
          disabled={currentPdfPage >= totalPages}
          onClick={() => goToPage(currentPdfPage + stepSize, 'next')}
          className="min-h-12 inline-flex items-center gap-2 rounded-2xl bg-sky-600 hover:bg-sky-500 disabled:opacity-40 px-4 py-2 text-sm font-extrabold cursor-pointer"
        >
          <span>الصفحة التالية</span>
          <ChevronLeft className="h-5 w-5" />
        </button>
      </footer>
    </div>
  );
}
