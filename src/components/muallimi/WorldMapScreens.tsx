import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Backpack,
  BookOpen,
  CheckCircle2,
  Compass,
  Home,
  Play,
  Rocket,
  Sparkles,
  Star,
  UserCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ARCHIPELAGO_BACKDROP,
  ARCHIPELAGO_NODES,
  MUALLIMI_ASSETS,
  QIRAATI_STAGES,
  type ArchipelagoNode,
  type MuallimiScreenId,
  type MuallimiStudent,
} from '../../data/muallimiData';
import { audioService } from '../../services/audioService';
import { HoopoeAvatar } from './MuallimiShared';

/* ============================================================================
 * SCREEN 6: FULL-SCREEN INTERACTIVE ARCHIPELAGO WORLD MAP (100vw Edge-to-Edge)
 * Sky-to-Space Vertical Adventure Backdrop + 8 Floating Transparent Island Sprites
 * ============================================================================ */
export function WorldMapScreen({
  student,
  onNavigate,
  onOpenBackpack,
  onOpenParent,
  onOpenBook,
}: {
  student: MuallimiStudent;
  onNavigate: (screen: MuallimiScreenId) => void;
  onOpenBackpack: () => void;
  onOpenParent: () => void;
  onOpenBook: (bookSubjectId: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [selectedNode, setSelectedNode] = useState<ArchipelagoNode | null>(
    () => ARCHIPELAGO_NODES.find((n) => n.id === 'letters-tree') || null
  );
  const [hoopoeNodeId, setHoopoeNodeId] = useState<string>('start-island');
  const [muted, setMuted] = useState(() => audioService.isMuted());
  const [activeZone, setActiveZone] = useState<'coast' | 'sky' | 'space'>('coast');

  // Start at the bottom coastline (Start Island -> Letters Tree) so kids ascend into Space!
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const el = document.getElementById('archipelago-zone-coast');
      el?.scrollIntoView({ behavior: 'auto', block: 'end' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, []);

  // Track vertical scroll altitude zone
  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const ratio = window.scrollY / docHeight;
      if (ratio < 0.3) setActiveZone('space');
      else if (ratio < 0.7) setActiveZone('sky');
      else setActiveZone('coast');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToZone = (zone: 'space' | 'sky' | 'coast') => {
    audioService.playSfx('click');
    const id = `archipelago-zone-${zone}`;
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: zone === 'coast' ? 'end' : zone === 'space' ? 'start' : 'center',
    });
  };

  const handleSelectIsland = (node: ArchipelagoNode) => {
    audioService.playSfx('click');
    setHoopoeNodeId(node.id);
    setSelectedNode(node);
    void audioService.speak(`جزيرة ${node.titleAr}! ${node.subtitleAr}`);
  };

  const handleEnterIsland = (screen: MuallimiScreenId, spokenTitle: string) => {
    audioService.playSfx('portal');
    void audioService.speak(`هيا ننطلق إلى ${spokenTitle}!`);
    onNavigate(screen);
  };

  const toggleSound = () => {
    const next = audioService.toggleMute();
    setMuted(next);
    if (!next) audioService.playSfx('click');
  };

  const hoopoeNode =
    ARCHIPELAGO_NODES.find((n) => n.id === hoopoeNodeId) ||
    ARCHIPELAGO_NODES[ARCHIPELAGO_NODES.length - 1];

  // Build smooth SVG path connecting islands in ascending step order (1 -> 8)
  const orderedNodes = [...ARCHIPELAGO_NODES].sort(
    (a, b) => a.stepNumber - b.stepNumber
  );
  const pathPoints = orderedNodes
    .map((n, idx) => {
      if (idx === 0) return `M ${n.xPct} ${n.yPct}`;
      const prev = orderedNodes[idx - 1];
      const cx = (prev.xPct + n.xPct) / 2 + (idx % 2 === 0 ? 10 : -10);
      const cy = (prev.yPct + n.yPct) / 2;
      return `Q ${cx} ${cy} ${n.xPct} ${n.yPct}`;
    })
    .join(' ');

  return (
    <div
      ref={containerRef}
      className="relative w-full min-h-screen bg-[#0D1635] overflow-x-hidden select-none"
    >
      {/* Fixed Floating Glass Top HUD (Edge-to-Edge Backdrop Flows Behind It) */}
      <header className="fixed top-0 inset-x-0 z-40 px-3 sm:px-6 pt-3 pointer-events-none">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          {/* Brand & Student Greeting */}
          <div className="pointer-events-auto flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#0D1E44]/75 border border-white/25 backdrop-blur-md shadow-xl">
            <button
              type="button"
              onClick={() => {
                audioService.playSfx('click');
                onNavigate('welcome');
              }}
              aria-label="العودة للواجهة الرئيسية"
              className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <Home className="w-4 h-4" />
            </button>
            <HoopoeAvatar size="sm" variant="welcome" />
            <div className="text-right">
              <div className="text-sm sm:text-base font-black text-white leading-tight">
                أرخبيل مُعلمي
              </div>
              <div className="text-[11px] sm:text-xs font-bold text-sky-200">
                البطل {student.name} · المستوى {student.level}
              </div>
            </div>
          </div>

          {/* Right HUD Controls */}
          <div className="pointer-events-auto flex items-center gap-2 flex-wrap">
            <div className="h-11 px-3.5 rounded-2xl bg-[#FFFDF7]/95 border-2 border-[#F4CF7B] shadow-lg flex items-center gap-1.5">
              <Star className="w-5 h-5 fill-[#F59E0B] text-[#D97706]" />
              <span className="font-mono font-black text-lg text-[#173654] tabular-nums">
                {student.stars}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                audioService.playSfx('click');
                onOpenBackpack();
              }}
              className="h-11 px-3.5 sm:px-4 rounded-2xl btn-muallimi-orange text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Backpack className="w-4 h-4" />
              <span>حقيبة الأبطال</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioService.playSfx('click');
                onOpenParent();
              }}
              className="h-11 px-3 rounded-2xl bg-[#FFFDF7]/95 border-2 border-[#E7CFA2] text-[#173654] font-bold text-xs sm:text-sm flex items-center gap-1.5 hover:bg-[#FFF4D6] shadow-md cursor-pointer whitespace-nowrap"
            >
              <UserCheck className="w-4 h-4 text-[#119488]" />
              <span className="hidden sm:inline">ولي الأمر</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
              className="w-11 h-11 rounded-2xl bg-[#0D1E44]/75 border border-white/25 backdrop-blur-md text-white flex items-center justify-center hover:bg-[#173654] shadow-lg cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-5 h-5 text-rose-300" />
              ) : (
                <Volume2 className="w-5 h-5 text-amber-300" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Floating Side Altitude Navigator (Space -> Sky -> Coast) */}
      <aside className="fixed left-3 sm:left-5 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-2 p-2 rounded-2xl bg-[#0D1E44]/70 border border-white/20 backdrop-blur-md shadow-2xl">
        {[
          { id: 'space' as const, label: 'الفضاء', emoji: '🚀' },
          { id: 'sky' as const, label: 'السماء', emoji: '☁️' },
          { id: 'coast' as const, label: 'الساحل', emoji: '🌊' },
        ].map((z) => {
          const isActive = activeZone === z.id;
          return (
            <button
              key={z.id}
              type="button"
              onClick={() => scrollToZone(z.id)}
              className={`px-2.5 py-2 rounded-xl text-[11px] font-black flex flex-col items-center gap-0.5 transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#F59E0B] text-white shadow-md scale-105'
                  : 'text-sky-100 hover:bg-white/15'
              }`}
              title={`انتقل إلى ${z.label}`}
            >
              <span className="text-base leading-none">{z.emoji}</span>
              <span className="hidden sm:inline">{z.label}</span>
            </button>
          );
        })}
      </aside>

      {/* ====================================================================
       * FULL-BLEED VERTICAL SKY-TO-SPACE INTERACTIVE ARCHIPELAGO STAGE (100vw)
       * ==================================================================== */}
      <main className="relative w-full min-h-[2250px] sm:min-h-[2600px] lg:min-h-[2950px]">
        {/* Seamless Full-Width Sky-to-Space Painted Backdrop */}
        <img
          src={ARCHIPELAGO_BACKDROP}
          alt="خريطة أرخبيل مُعلمي التفاعلية من الساحل إلى الفضاء"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        />

        {/* Zone Scroll Anchors */}
        <div id="archipelago-zone-space" className="absolute top-0 inset-x-0 h-16 pointer-events-none" />
        <div id="archipelago-zone-sky" className="absolute top-[46%] inset-x-0 h-16 pointer-events-none" />
        <div id="archipelago-zone-coast" className="absolute bottom-0 inset-x-0 h-24 pointer-events-none" />

        {/* Subtle Twinkling Stars in Upper Space Zone */}
        <div className="absolute inset-x-0 top-0 h-[36%] pointer-events-none overflow-hidden">
          {[
            { top: '6%', left: '12%', delay: '0s' },
            { top: '11%', left: '84%', delay: '0.6s' },
            { top: '19%', left: '38%', delay: '1.2s' },
            { top: '16%', left: '66%', delay: '0.3s' },
            { top: '26%', left: '15%', delay: '1.5s' },
            { top: '29%', left: '88%', delay: '0.9s' },
            { top: '34%', left: '52%', delay: '1.9s' },
          ].map((st, idx) => (
            <span
              key={idx}
              style={{ top: st.top, left: st.left, animationDelay: st.delay }}
              className="absolute w-2.5 h-2.5 rounded-full bg-amber-200 shadow-[0_0_14px_#FDE68A] animate-star-twinkle"
            />
          ))}
        </div>

        {/* Animated Golden Starlight Journey Path SVG connecting all 8 Islands */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
        >
          <defs>
            <linearGradient id="archipelagoTrail" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#FFE082" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FACC15" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          {/* Soft Outer Glow Trail */}
          <path
            d={pathPoints}
            fill="none"
            stroke="#FDE68A"
            strokeOpacity="0.28"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Crisp Dashed Adventure Path */}
          <path
            d={pathPoints}
            fill="none"
            stroke="url(#archipelagoTrail)"
            strokeWidth="0.55"
            strokeDasharray="1.3 1.4"
            strokeLinecap="round"
          />
        </svg>

        {/* Flying Hoopoe Traveler Marker gliding smoothly between selected islands */}
        <div
          style={{
            left: `${hoopoeNode.xPct}%`,
            top: `${Math.max(4, hoopoeNode.yPct - 6.5)}%`,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none transition-all duration-700 ease-out"
        >
          <div className="flex flex-col items-center">
            <div className="px-3 py-1 rounded-full bg-[#FFFDF7] border-2 border-[#F59E0B] text-[#173654] text-[11px] font-black shadow-lg mb-1 whitespace-nowrap">
              أنا هنا يا {student.name}! ✨
            </div>
            <div className="w-12 h-12 rounded-full ring-4 ring-amber-300/80 shadow-[0_8px_22px_rgba(0,0,0,0.45)] animate-gentle-float">
              <HoopoeAvatar size="sm" variant="welcome" />
            </div>
          </div>
        </div>

        {/* All 8 Interactive Floating Transparent Island Sprites */}
        {ARCHIPELAGO_NODES.map((node, idx) => {
          const isSelected = selectedNode?.id === node.id;
          const earnedStars = node.subjectKey
            ? student.subjectStars[node.subjectKey] ?? 3
            : student.examPassed
              ? 3
              : 2;

          return (
            <div
              key={node.id}
              style={{
                left: `${node.xPct}%`,
                top: `${node.yPct}%`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 ${
                isSelected ? 'z-30' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => handleSelectIsland(node)}
                onDoubleClick={() =>
                  handleEnterIsland(node.targetScreen, node.titleAr)
                }
                aria-label={`جزيرة ${node.titleAr} — ${node.subtitleAr}`}
                className="group relative flex flex-col items-center cursor-pointer focus-visible:outline-none"
              >
                {/* Hover / Active Luminous Aura Behind the Floating Island */}
                <div
                  style={{
                    background: `radial-gradient(circle, ${node.glowColor}66 0%, transparent 68%)`,
                  }}
                  className={`absolute inset-0 -m-6 rounded-full transition-opacity duration-300 pointer-events-none ${
                    isSelected
                      ? 'opacity-100 scale-110'
                      : 'opacity-40 group-hover:opacity-95'
                  }`}
                />

                {/* Floating Transparent Island Sprite */}
                <div
                  className={`relative transition-transform duration-300 ease-out ${
                    node.id === 'annual-exam'
                      ? 'w-52 sm:w-64 lg:w-76'
                      : node.id === 'start-island' || node.id === 'letters-tree'
                        ? 'w-52 sm:w-64 lg:w-72'
                        : 'w-44 sm:w-56 lg:w-64'
                  } ${
                    isSelected
                      ? 'scale-110'
                      : 'group-hover:scale-108 group-active:scale-95'
                  }`}
                >
                  <img
                    src={node.spritePath}
                    alt={node.titleAr}
                    loading={idx > 4 ? 'eager' : 'lazy'}
                    style={{ animationDelay: `${idx * 0.45}s` }}
                    className={`w-full h-auto drop-shadow-[0_22px_28px_rgba(9,17,42,0.48)] ${
                      idx % 2 === 0
                        ? 'animate-island-float'
                        : 'animate-island-float-alt'
                    }`}
                  />

                  {/* Floating Step Number & Stars Ribbon */}
                  <div className="mt-1 flex items-center justify-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0D1E44]/85 border border-amber-300/60 backdrop-blur-sm shadow-lg">
                      <span className="text-[11px] font-black text-amber-300">
                        {node.stepNumber}
                      </span>
                      <span className="flex items-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= earnedStars
                                ? 'fill-[#FACC15] text-[#F59E0B]'
                                : 'text-white/30'
                            }`}
                          />
                        ))}
                      </span>
                    </span>
                  </div>

                  {/* Direct Quick Play Pill Appearing on Hover / Selection */}
                  <div
                    className={`mt-1.5 flex justify-center transition-all duration-200 ${
                      isSelected
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0'
                    }`}
                  >
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEnterIsland(node.targetScreen, node.titleAr);
                      }}
                      className="px-4 py-1.5 rounded-xl btn-muallimi-orange text-xs sm:text-sm font-black inline-flex items-center gap-1.5 shadow-xl whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>ادخل {node.titleAr}</span>
                    </span>
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </main>

      {/* Interactive Floating Island Mission Dock at Bottom of Viewport */}
      {selectedNode && (
        <div className="fixed bottom-4 inset-x-3 sm:inset-x-6 z-40 pointer-events-none flex justify-center">
          <div className="pointer-events-auto w-full max-w-3xl parchment-card rounded-[2rem] border-[3px] border-[#F4CF7B] p-4 sm:p-5 shadow-[0_24px_54px_rgba(9,17,42,0.5)]">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Mini Island Preview */}
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-b from-[#E0F2FE] to-[#FFF7E0] border-2 border-[#EEDBB7] flex items-center justify-center p-1.5 shrink-0">
                <img
                  src={selectedNode.spritePath}
                  alt={selectedNode.titleAr}
                  className="w-full h-full object-contain drop-shadow-md"
                />
              </div>

              {/* Island Description */}
              <div className="flex-1 text-center sm:text-right min-w-0">
                <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#FFF3D1] border border-[#F3D58D] text-[#B55B00] text-xs font-black">
                    المحطة {selectedNode.stepNumber} من 8
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-[#173654]">
                    {selectedNode.titleAr}
                  </h2>
                </div>
                <p className="text-xs sm:text-sm font-bold text-[#0F8A7F] mt-0.5">
                  {selectedNode.subtitleAr}
                </p>
                <p className="text-xs sm:text-sm text-[#5E4B35] mt-1 leading-relaxed line-clamp-2">
                  {selectedNode.descriptionAr}
                </p>

                {/* Secondary Sub-Games / Books Strip */}
                <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleEnterIsland(
                        selectedNode.targetScreen,
                        selectedNode.titleAr
                      )
                    }
                    className="py-2.5 px-5 rounded-xl btn-muallimi-orange text-sm font-black inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Rocket className="w-4 h-4" />
                    <span>ابدأ اللعب الآن</span>
                  </button>

                  {selectedNode.secondaryActions?.map((act) => (
                    <button
                      key={act.screen}
                      type="button"
                      onClick={() => handleEnterIsland(act.screen, act.labelAr)}
                      className="py-2.5 px-3.5 rounded-xl btn-muallimi-teal text-xs sm:text-sm font-black cursor-pointer whitespace-nowrap"
                    >
                      {act.labelAr}
                    </button>
                  ))}

                  {selectedNode.bookSubjectId && (
                    <button
                      type="button"
                      onClick={() => {
                        audioService.playSfx('click');
                        onOpenBook(selectedNode.bookSubjectId!);
                      }}
                      className="py-2.5 px-3.5 rounded-xl bg-[#FFF4D6] hover:bg-[#FDE6B3] border border-[#E7CFA2] text-[#7D4B16] text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>الكتاب المدرسي</span>
                    </button>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedNode(null)}
                aria-label="إخفاء البطاقة"
                className="absolute top-3 left-3 sm:static w-9 h-9 rounded-xl bg-[#FFF4D6] hover:bg-[#FCE6B3] text-[#173654] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * NEW SCREEN: Full-Screen Interactive عالم الحروف - قراءتي (6-Stage Adventure Map)
 * Uses 1796874778922_c2deb42f.jpg edge-to-edge with 6 live clickable stages
 * ============================================================================ */
export function QiraatiWorldMapScreen({
  student,
  onNavigate,
  onOpenBackpack,
  onOpenBook,
}: {
  student: MuallimiStudent;
  onNavigate: (screen: MuallimiScreenId) => void;
  onOpenBackpack: () => void;
  onOpenBook: (bookSubjectId: string) => void;
}) {
  const [hoveredStage, setHoveredStage] = useState<number | null>(null);
  const [helpBanner, setHelpBanner] = useState<string | null>(null);

  const launchStage = (screen: MuallimiScreenId, title: string) => {
    audioService.playSfx('portal');
    void audioService.speak(`هيا نلعب ${title}!`);
    onNavigate(screen);
  };

  const handleHelpClick = () => {
    audioService.playSfx('click');
    const msg =
      'اضغط على أي مرحلة مرقمة من 1 إلى 6 على طريق الجزيرة لتلعب ألعاب قراءتي التفاعلية، أو اعبر الجسر الخشبي إلى شجرة الحروف الكلاسيكية!';
    setHelpBanner(msg);
    void audioService.speak(msg);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#1C2E4A] flex flex-col overflow-x-hidden select-none">
      {/* Compact Top Overlay Navigation Bar */}
      <header className="relative z-30 w-full px-3 sm:px-6 py-2.5 bg-[#122645]/85 border-b border-white/15 backdrop-blur-md flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioService.playSfx('click');
              onNavigate('world-map');
            }}
            className="h-10 px-3.5 rounded-xl bg-[#FFFDF7] border-2 border-[#E7CFA2] text-[#173654] font-black text-xs sm:text-sm inline-flex items-center gap-1.5 hover:bg-[#FFF4D6] cursor-pointer whitespace-nowrap"
          >
            <ArrowRight className="w-4 h-4" />
            <span>خريطة الأرخبيل</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioService.playSfx('click');
              onOpenBook('qiraati');
            }}
            className="h-10 px-3.5 rounded-xl btn-muallimi-teal text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" />
            <span>كتاب قراءتي</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioService.playSfx('click');
              onOpenBackpack();
            }}
            className="h-10 px-3.5 rounded-xl btn-muallimi-orange text-xs sm:text-sm font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Backpack className="w-4 h-4" />
            <span>حقيبة الأبطال</span>
          </button>
        </div>
      </header>

      {/* Full-Bleed Interactive 16:9 Qiraati World Stage */}
      <main className="relative flex-1 w-full flex items-center justify-center bg-[#0F2038]">
        <div className="relative w-full aspect-[16/9] max-h-[calc(100vh-132px)] overflow-hidden shadow-2xl">
          <img
            src={MUALLIMI_ASSETS['qiraati-map']}
            alt="خريطة عالم الحروف - قراءتي ذات المراحل الست"
            referrerPolicy="no-referrer"
            className="w-full h-full object-fill"
          />

          {/* Dynamic Live Star Counter Placed Inside the Painted Top-Left Wooden Plaque */}
          <div
            aria-label={`عدد النجوم ${student.stars}`}
            className="absolute top-[4.4%] left-[5.5%] w-[8.5%] h-[6.2%] flex items-center justify-center pointer-events-none"
          >
            <span className="font-mono font-black text-sm sm:text-lg lg:text-2xl text-[#FFF9E6] drop-shadow-[0_2px_3px_rgba(78,36,8,0.9)] tabular-nums">
              {student.stars}
            </span>
          </div>

          {/* 6 Real Interactive Glowing Stage Hotspots Locked onto Painted Wooden Stones */}
          {QIRAATI_STAGES.map((stage) => {
            const completed = student.completedGames.includes(stage.screen);
            const isHovered = hoveredStage === stage.number;
            return (
              <button
                key={stage.number}
                type="button"
                onClick={() =>
                  launchStage(stage.screen, `${stage.titleAr} — ${stage.gameTitleAr}`)
                }
                onMouseEnter={() => setHoveredStage(stage.number)}
                onMouseLeave={() => setHoveredStage(null)}
                style={{
                  left: `${stage.xPct}%`,
                  top: `${stage.yPct}%`,
                }}
                aria-label={`${stage.titleAr}: ${stage.gameTitleAr}`}
                className="group absolute -translate-x-1/2 -translate-y-1/2 w-[11.5%] h-[11%] rounded-full cursor-pointer transition-transform duration-200 hover:scale-110 focus-visible:ring-4 focus-visible:ring-amber-300 flex items-center justify-center"
              >
                {/* Luminous Selection Ring */}
                <span
                  className={`absolute inset-0 rounded-full border-[3px] transition-all duration-200 ${
                    isHovered
                      ? 'border-[#FFE066] bg-[#FACC15]/25 shadow-[0_0_24px_rgba(250,204,21,0.85)]'
                      : 'border-amber-200/60 bg-amber-300/10 animate-soft-ring'
                  }`}
                />

                {/* Completed Badge */}
                {completed && (
                  <span className="absolute -top-2 -right-1 w-6 h-6 rounded-full bg-[#16A34A] border-2 border-white text-white flex items-center justify-center shadow-md">
                    <CheckCircle2 className="w-4 h-4" />
                  </span>
                )}

                {/* Floating Tooltip with Game Title */}
                <span
                  className={`absolute -top-11 left-1/2 -translate-x-1/2 px-3 py-1 rounded-xl bg-[#173654]/95 border border-amber-300 text-white text-xs sm:text-sm font-black whitespace-nowrap shadow-xl transition-all pointer-events-none ${
                    isHovered
                      ? 'opacity-100 -translate-y-1'
                      : 'opacity-0 translate-y-1'
                  }`}
                >
                  {stage.emoji} {stage.gameTitleAr}
                </span>
              </button>
            );
          })}

          {/* Interactive Wooden Bridge -> Classic Level 1 Path (بالونات وصيد وقطار الكلمات) */}
          <button
            type="button"
            onClick={() =>
              launchStage('level-path', 'شجرة الحروف الكلاسيكية عبر الجسر الخشبي')
            }
            aria-label="اعبر الجسر إلى ألعاب شجرة الحروف الإضافية"
            className="group absolute left-[69%] top-[57%] -translate-x-1/2 -translate-y-1/2 w-[21%] h-[19%] rounded-3xl cursor-pointer hover:bg-amber-300/20 focus-visible:ring-4 focus-visible:ring-amber-300 transition-colors flex items-start justify-center"
          >
            <span className="opacity-0 group-hover:opacity-100 -mt-7 px-3.5 py-1 rounded-xl bg-[#7C4718]/95 border border-amber-200 text-white text-xs sm:text-sm font-black whitespace-nowrap shadow-xl">
              🌉 ألعاب شجرة الحروف الإضافية
            </span>
          </button>

          {/* Interactive Painted ? Signpost -> Spoken Hoopoe Guide */}
          <button
            type="button"
            onClick={handleHelpClick}
            aria-label="مساعدة الهدهد"
            className="group absolute left-[8%] top-[69%] -translate-x-1/2 -translate-y-1/2 w-[7.5%] h-[14%] rounded-full cursor-pointer hover:bg-amber-300/30 focus-visible:ring-4 focus-visible:ring-amber-300 transition-colors"
          />

          {/* Spoken Help Toast */}
          {helpBanner && (
            <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-30 parchment-card rounded-2xl p-3.5 flex items-start gap-3 shadow-2xl">
              <HoopoeAvatar size="sm" variant="welcome" />
              <div className="flex-1 text-xs sm:text-sm font-bold text-[#173654] leading-relaxed">
                {helpBanner}
              </div>
              <button
                type="button"
                onClick={() => setHelpBanner(null)}
                className="w-7 h-7 rounded-lg bg-[#FFF4D6] text-[#173654] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Bottom Interactive 6-Stage Dock (Instant Touch Access on Every Screen Size) */}
      <footer className="relative z-30 w-full bg-[#122645]/95 border-t border-white/15 px-3 sm:px-5 py-2.5">
        <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {QIRAATI_STAGES.map((stage) => {
            const done = student.completedGames.includes(stage.screen);
            return (
              <button
                key={stage.number}
                type="button"
                onClick={() =>
                  launchStage(stage.screen, `${stage.titleAr} — ${stage.gameTitleAr}`)
                }
                className={`px-3 py-2 rounded-xl border-2 text-right transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  done
                    ? 'bg-[#DCFCE7] border-[#4ADE80] text-[#14532D]'
                    : 'bg-[#FFFDF7] border-[#E7CFA2] text-[#173654] hover:border-[#F59E0B] hover:-translate-y-0.5'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold text-[#B55B00] truncate">
                    {stage.titleAr}
                  </div>
                  <div className="text-xs font-black truncate">
                    {stage.gameTitleAr}
                  </div>
                </div>
                <span className="text-lg shrink-0">{stage.emoji}</span>
              </button>
            );
          })}
        </div>
      </footer>
    </div>
  );
}

/* ============================================================================
 * SCREEN 7: Classic Level 1 Path Map — مستوى 1 - شجرة الحروف (Full-Screen Edge-to-Edge)
 * ============================================================================ */
export function LevelPathScreen({
  student,
  onNavigate,
  onOpenBackpack,
}: {
  student: MuallimiStudent;
  onNavigate: (screen: MuallimiScreenId) => void;
  onOpenBackpack: () => void;
}) {
  const launch = (screen: MuallimiScreenId, spoken: string) => {
    audioService.playSfx('portal');
    void audioService.speak(spoken);
    onNavigate(screen);
  };

  return (
    <div className="min-h-screen w-full bg-[#1C2E4A] flex flex-col">
      {/* Top Bar */}
      <header className="w-full px-4 sm:px-6 py-2.5 bg-[#122645]/90 border-b border-white/15 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioService.playSfx('click');
              onNavigate('qiraati-map');
            }}
            className="h-10 px-4 rounded-xl bg-[#FFFDF7] border-2 border-[#E7CFA2] text-[#173654] font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-sm hover:bg-[#FFF4D6] cursor-pointer whitespace-nowrap"
          >
            <ArrowRight className="w-4 h-4" />
            <span>عالم الحروف (قراءتي)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioService.playSfx('click');
              onNavigate('world-map');
            }}
            className="h-10 px-3.5 rounded-xl bg-white/15 text-white border border-white/25 font-bold text-xs sm:text-sm flex items-center gap-1.5 hover:bg-white/25 cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-4 h-4" />
            <span>الأرخبيل</span>
          </button>
        </div>

        <div className="px-5 py-1.5 rounded-xl btn-muallimi-wood font-black text-sm sm:text-lg whitespace-nowrap">
          مستوى 1 — شجرة الحروف
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioService.playSfx('click');
              onOpenBackpack();
            }}
            className="h-10 px-3.5 rounded-xl btn-muallimi-orange text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Backpack className="w-4 h-4" />
            <span>حقيبة الأبطال</span>
          </button>
          <div className="h-10 px-3.5 rounded-xl bg-[#FFFDF7] border-2 border-[#E7CFA2] shadow-sm flex items-center gap-1.5">
            <Star className="w-4 h-4 fill-[#F59E0B] text-[#D97706]" />
            <span className="font-mono font-black text-sm text-[#173654] tabular-nums">
              {student.stars}
            </span>
          </div>
        </div>
      </header>

      {/* Main Full-Bleed 16:9 Interactive Illustrated Stepping-Stone Board */}
      <main className="flex-1 w-full flex flex-col items-center justify-center bg-[#0F2038]">
        <div className="relative w-full aspect-[16/9] max-h-[calc(100vh-140px)] overflow-hidden select-none">
          <img
            src={MUALLIMI_ASSETS['level-path']}
            alt="خريطة مستوى 1 - شجرة الحروف"
            referrerPolicy="no-referrer"
            className="w-full h-full object-fill"
          />

          {/* Interactive Hotspot 1: ابدأ! Pedestal -> بالونات الحروف */}
          <button
            type="button"
            onClick={() => launch('letter-balloons', 'هيا نلعب لعبة بالونات الحروف!')}
            aria-label="ابدأ لعبة بالونات الحروف"
            className="group absolute bottom-[4%] left-[8%] w-[19%] h-[20%] rounded-2xl bg-transparent hover:bg-amber-300/25 focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer flex items-start justify-center"
          >
            <span className="opacity-0 group-hover:opacity-100 -mt-8 px-3 py-1 rounded-xl bg-[#173654]/90 text-white text-xs font-extrabold whitespace-nowrap shadow-md">
              بالونات الحروف 🎈
            </span>
          </button>

          {/* Interactive Hotspot 2: Stepping Stones أ & ب -> بالونات الحروف */}
          <button
            type="button"
            onClick={() => launch('letter-balloons', 'هيا نصطاد البالونات مع حرف الألف والباء!')}
            aria-label="مرحلة حرف أ و ب - بالونات الحروف"
            className="group absolute bottom-[10%] left-[30%] w-[19%] h-[20%] rounded-full bg-transparent hover:bg-amber-300/25 focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer flex items-center justify-center"
          >
            <span className="opacity-0 group-hover:opacity-100 px-3 py-1 rounded-xl bg-[#173654]/90 text-white text-xs font-extrabold whitespace-nowrap shadow-md">
              بالونات الحروف 🎈
            </span>
          </button>

          {/* Interactive Hotspot 3: Stepping Stone ج -> صيد الحروف */}
          <button
            type="button"
            onClick={() => launch('letter-fishing', 'هيا نذهب إلى النهر لنصطاد حرف الجيم!')}
            aria-label="مرحلة حرف ج - صيد الحروف"
            className="group absolute top-[54%] left-[38%] w-[15%] h-[18%] rounded-full bg-transparent hover:bg-sky-300/25 focus-visible:ring-4 focus-visible:ring-sky-300 cursor-pointer flex items-center justify-center"
          >
            <span className="opacity-0 group-hover:opacity-100 px-3 py-1 rounded-xl bg-[#173654]/90 text-white text-xs font-extrabold whitespace-nowrap shadow-md">
              صيد الحروف 🎣
            </span>
          </button>

          {/* Interactive Hotspot 4: لوحة فرز الحروف -> قطار الكلمات */}
          <button
            type="button"
            onClick={() => launch('word-train', 'هيا نركب الكلمات في قطار الكلمات!')}
            aria-label="لوحة فرز الحروف - قطار الكلمات"
            className="group absolute top-[32%] left-[40%] w-[17%] h-[22%] rounded-2xl bg-transparent hover:bg-amber-300/25 focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer flex items-center justify-center"
          >
            <span className="opacity-0 group-hover:opacity-100 px-3 py-1 rounded-xl bg-[#173654]/90 text-white text-xs font-extrabold whitespace-nowrap shadow-md">
              قطار الكلمات 🚂
            </span>
          </button>

          {/* Interactive Hotspot 5: النهاية Golden Treasure Chest */}
          <button
            type="button"
            onClick={() => launch('annual-exam', 'وصلت إلى صندوق الكنز! أنت مستعد للامتحان!')}
            aria-label="صندوق الكنز النهاية"
            className="group absolute top-[26%] right-[7%] w-[18%] h-[26%] rounded-3xl bg-transparent hover:bg-amber-300/30 focus-visible:ring-4 focus-visible:ring-amber-300 cursor-pointer flex items-end justify-center pb-2"
          >
            <span className="opacity-0 group-hover:opacity-100 px-3 py-1 rounded-xl bg-[#B55B00]/95 text-white text-xs font-black whitespace-nowrap shadow-md">
              صندوق الكنز 🏆
            </span>
          </button>
        </div>
      </main>

      {/* Bottom 3-Game Dock */}
      <footer className="w-full bg-[#122645]/95 border-t border-white/15 px-4 py-2.5">
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => launch('letter-balloons', 'هيا نلعب بالونات الحروف!')}
            className="parchment-card rounded-xl px-4 py-2.5 hover:border-[#F59E0B] transition-all flex items-center justify-between gap-2 cursor-pointer text-right"
          >
            <div>
              <div className="text-[11px] font-bold text-[#D97706]">المرحلة ١ · أ - ب - ت</div>
              <div className="text-sm font-black text-[#173654]">بالونات الحروف 🎈</div>
            </div>
            <span className="w-8 h-8 rounded-lg btn-muallimi-orange flex items-center justify-center shrink-0">
              <Play className="w-4 h-4 fill-white" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => launch('letter-fishing', 'هيا نصطاد حرف الجيم من النهر!')}
            className="parchment-card rounded-xl px-4 py-2.5 hover:border-[#129B8E] transition-all flex items-center justify-between gap-2 cursor-pointer text-right"
          >
            <div>
              <div className="text-[11px] font-bold text-[#0F8A7F]">المرحلة ٢ · ج - د - م</div>
              <div className="text-sm font-black text-[#173654]">صيد الحروف 🎣</div>
            </div>
            <span className="w-8 h-8 rounded-lg btn-muallimi-teal flex items-center justify-center shrink-0">
              <Play className="w-4 h-4 fill-white" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => launch('word-train', 'هيا نرتب الحروف في قطار الكلمات!')}
            className="parchment-card rounded-xl px-4 py-2.5 hover:border-[#F59E0B] transition-all flex items-center justify-between gap-2 cursor-pointer text-right"
          >
            <div>
              <div className="text-[11px] font-bold text-[#B55B00]">المرحلة ٣ · دَار - بَاب</div>
              <div className="text-sm font-black text-[#173654]">قطار الكلمات 🚂</div>
            </div>
            <span className="w-8 h-8 rounded-lg btn-muallimi-wood flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
          </button>
        </div>
      </footer>
    </div>
  );
}
