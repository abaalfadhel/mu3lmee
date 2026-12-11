import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Award,
  Backpack,
  ChevronDown,
  ChevronUp,
  Flame,
  Play,
  Settings2,
  ShieldCheck,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import type {
  ChildProfile,
  DailyChallenge,
  LessonProgress,
  SubjectWorld,
} from '../../types/curriculum';
import { calculateLevelFromXp } from '../../data/curriculum';
import { audioService } from '../../services/audioService';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface MadrasatiWorld3DProps {
  subjects: SubjectWorld[];
  child: ChildProfile;
  progressMap: Record<string, LessonProgress>;
  dailyChallenge: DailyChallenge;
  onSelectSubject: (subjectId: string) => void;
  onContinueLastLesson: () => void;
  onStartDailyChallenge: (challenge: DailyChallenge) => void;
  onOpenBackpack: (initialTab?: 'badges' | 'music' | 'video' | 'offline') => void;
  onOpenParentPortal: () => void;
  onOpenAdminPortal: () => void;
  onChangeAvatar: (avatarId: ChildProfile['avatarId']) => void;
}

const AVATAR_OPTIONS: Array<{
  id: ChildProfile['avatarId'];
  label: string;
  emoji: string;
  shirtHex: string;
}> = [
  { id: 'explorer_boy', label: 'المستكشف الشجاع', emoji: '🧑‍🚀', shirtHex: '#2563EB' },
  { id: 'explorer_girl', label: 'المستكشفة الذكية', emoji: '👩‍🚀', shirtHex: '#EC4899' },
  { id: 'inventor_boy', label: 'المخترع المبدع', emoji: '🧑‍🔬', shirtHex: '#10B981' },
  { id: 'artist_girl', label: 'الفنانة الموهوبة', emoji: '👩‍🎨', shirtHex: '#F59E0B' },
];

const SUBJECT_EMOJIS: Record<string, string> = {
  qiraati: '📖',
  science: '🔬',
  math: '🧮',
  ethics: '💜',
  islamic: '🕌',
  english: '🔤',
};

export function MadrasatiWorld3D({
  subjects,
  child,
  progressMap,
  dailyChallenge,
  onSelectSubject,
  onContinueLastLesson,
  onStartDailyChallenge,
  onOpenBackpack,
  onOpenParentPortal,
  onOpenAdminPortal,
  onChangeAvatar,
}: MadrasatiWorld3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hoveredSubjectId, setHoveredSubjectId] = useState<string | null>(null);
  const [liteMode, setLiteMode] = useState(false);
  const [muted, setMuted] = useState(audioService.isMuted());
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [companionBubble, setCompanionBubble] = useState<string>(
    'أهلاً يا بطل! اضغط على أي جزيرة في البحر لتبدأ مغامرتك التعليمية!'
  );

  const onSelectRef = useRef(onSelectSubject);
  useEffect(() => {
    onSelectRef.current = onSelectSubject;
  }, [onSelectSubject]);

  const levelInfo = calculateLevelFromXp(child.xp);
  const activeAvatar =
    AVATAR_OPTIONS.find((a) => a.id === child.avatarId) || AVATAR_OPTIONS[0];

  const totalMasteredLessons = Object.values(progressMap).filter(
    (p) => p.masteryLevel >= 2
  ).length;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#BAE6FD');
    scene.fog = new THREE.Fog('#BAE6FD', 32, 78);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 140);
    let orbitAngle = 0.25;
    let targetOrbitAngle = 0.25;
    const cameraRadius = 25;
    const cameraHeight = 14.5;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !liteMode,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    // Detect software WebGL renderer (SwiftShader / llvmpipe) to keep frame rate silky on weak devices
    const gl = renderer.getContext();
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererName = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
      : '';
    const isSoftwareWebGL = /SwiftShader|llvmpipe|Software/i.test(rendererName);
    const useShadows = !liteMode && !isSoftwareWebGL;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, liteMode || isSoftwareWebGL ? 1 : 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = useShadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Environment & Warm Toybox Lighting
    let pmremGenerator: THREE.PMREMGenerator | null = null;
    if (!liteMode && !isSoftwareWebGL) {
      pmremGenerator = new THREE.PMREMGenerator(renderer);
      scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    }

    const hemiLight = new THREE.HemisphereLight('#FFFBEB', '#0284C7', 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#FFF7ED', 1.65);
    sunLight.position.set(16, 26, 14);
    if (useShadows) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 2;
      sunLight.shadow.camera.far = 65;
      sunLight.shadow.camera.left = -22;
      sunLight.shadow.camera.right = 22;
      sunLight.shadow.camera.top = 22;
      sunLight.shadow.camera.bottom = -22;
    }
    scene.add(sunLight);

    // Sparkling Cartoon Sea Plane
    const seaGeo = new THREE.CylinderGeometry(58, 58, 1.4, 48);
    const seaMat = new THREE.MeshStandardMaterial({
      color: '#0EA5E9',
      roughness: 0.25,
      metalness: 0.1,
    });
    const seaMesh = new THREE.Mesh(seaGeo, seaMat);
    seaMesh.position.y = -1.2;
    seaMesh.receiveShadow = useShadows;
    scene.add(seaMesh);

    // Central Madrasati Lighthouse Plaza + Kid Character + Parrot "Faseeh"
    const centerGroup = new THREE.Group();
    const centerSand = new THREE.Mesh(
      new THREE.CylinderGeometry(3.5, 4.1, 1.1, 24),
      new THREE.MeshStandardMaterial({ color: '#FDE68A', roughness: 0.7 })
    );
    centerSand.position.y = -0.15;
    centerSand.receiveShadow = useShadows;
    centerGroup.add(centerSand);

    const centerGrass = new THREE.Mesh(
      new THREE.CylinderGeometry(3.0, 3.3, 0.55, 24),
      new THREE.MeshStandardMaterial({ color: '#22C55E', roughness: 0.65 })
    );
    centerGrass.position.y = 0.45;
    centerGrass.receiveShadow = useShadows;
    centerGroup.add(centerGrass);

    // Toybox Lighthouse Tower
    const towerBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.88, 2.7, 16),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.4 })
    );
    towerBase.position.set(0, 1.9, -0.5);
    towerBase.castShadow = useShadows;
    centerGroup.add(towerBase);

    const towerBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.78, 0.65, 16),
      new THREE.MeshStandardMaterial({ color: '#EF4444', roughness: 0.45 })
    );
    towerBand.position.set(0, 1.9, -0.5);
    centerGroup.add(towerBand);

    const lanternBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.52, 16, 16),
      new THREE.MeshStandardMaterial({
        color: '#FACC15',
        emissive: '#F59E0B',
        emissiveIntensity: 0.65,
      })
    );
    lanternBeacon.position.set(0, 3.55, -0.5);
    centerGroup.add(lanternBeacon);

    const towerRoof = new THREE.Mesh(
      new THREE.ConeGeometry(0.82, 0.95, 16),
      new THREE.MeshStandardMaterial({ color: '#DC2626', roughness: 0.4 })
    );
    towerRoof.position.set(0, 4.25, -0.5);
    centerGroup.add(towerRoof);

    // 3D Child Character on Central Island
    const kidGroup = new THREE.Group();
    kidGroup.position.set(-0.95, 0.75, 1.15);
    const kidBody = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.32, 0.52, 8, 12),
      new THREE.MeshStandardMaterial({ color: activeAvatar.shirtHex, roughness: 0.45 })
    );
    kidBody.position.y = 0.55;
    kidBody.castShadow = useShadows;
    kidGroup.add(kidBody);

    const kidHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 16, 16),
      new THREE.MeshStandardMaterial({ color: '#FDE047', roughness: 0.5 })
    );
    kidHead.material.color.set('#FDBA74');
    kidHead.position.y = 1.25;
    kidHead.castShadow = useShadows;
    kidGroup.add(kidHead);

    const kidCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.4 })
    );
    kidCap.position.y = 1.3;
    kidGroup.add(kidCap);
    centerGroup.add(kidGroup);

    // 3D Speaking Companion Parrot "Faseeh"
    const parrotGroup = new THREE.Group();
    parrotGroup.position.set(1.1, 2.2, 1.0);
    const parrotBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 16, 16),
      new THREE.MeshStandardMaterial({ color: '#F97316', roughness: 0.35 })
    );
    parrotBody.scale.set(1, 1.25, 0.95);
    parrotGroup.add(parrotBody);

    const parrotBelly = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 12, 12),
      new THREE.MeshStandardMaterial({ color: '#FEF08A', roughness: 0.4 })
    );
    parrotBelly.position.set(0, -0.05, 0.18);
    parrotGroup.add(parrotBelly);

    const parrotBeak = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.3, 10),
      new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.3 })
    );
    parrotBeak.rotation.x = Math.PI / 2;
    parrotBeak.position.set(0, 0.12, 0.38);
    parrotGroup.add(parrotBeak);

    const leftWing = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.42, 0.28),
      new THREE.MeshStandardMaterial({ color: '#0EA5E9', roughness: 0.4 })
    );
    leftWing.position.set(-0.36, 0.02, 0);
    parrotGroup.add(leftWing);

    const rightWing = leftWing.clone();
    rightWing.position.set(0.36, 0.02, 0);
    parrotGroup.add(rightWing);

    centerGroup.add(parrotGroup);
    scene.add(centerGroup);

    // Build Subject Archipelago Islands around Central Lighthouse
    const islandGroups: Array<{
      id: string;
      group: THREE.Group;
      baseY: number;
      floatPhase: number;
      emblem: THREE.Object3D;
    }> = [];
    const pickableMeshes: THREE.Object3D[] = [];

    const ringRadius = 11.4;
    subjects.forEach((subj, idx) => {
      const angle = (idx / Math.max(1, subjects.length)) * Math.PI * 2 - Math.PI / 2;
      const ix = Math.cos(angle) * ringRadius;
      const iz = Math.sin(angle) * ringRadius;

      const island = new THREE.Group();
      island.position.set(ix, 0, iz);
      island.userData = { subjectId: subj.id };

      // Foam water ring
      const foam = new THREE.Mesh(
        new THREE.RingGeometry(2.75, 3.25, 28),
        new THREE.MeshBasicMaterial({
          color: '#E0F2FE',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.65,
        })
      );
      foam.rotation.x = -Math.PI / 2;
      foam.position.y = -0.45;
      island.add(foam);

      // Sandy cliff base
      const rockBase = new THREE.Mesh(
        new THREE.CylinderGeometry(2.55, 1.75, 1.35, 18),
        new THREE.MeshStandardMaterial({ color: '#FCD34D', roughness: 0.72 })
      );
      rockBase.position.y = -0.15;
      rockBase.castShadow = useShadows;
      rockBase.receiveShadow = useShadows;
      rockBase.userData = { subjectId: subj.id };
      island.add(rockBase);
      pickableMeshes.push(rockBase);

      // Colored turf top
      const turfTop = new THREE.Mesh(
        new THREE.CylinderGeometry(2.4, 2.55, 0.45, 20),
        new THREE.MeshStandardMaterial({ color: subj.accentHex, roughness: 0.5 })
      );
      turfTop.position.y = 0.65;
      turfTop.receiveShadow = useShadows;
      turfTop.userData = { subjectId: subj.id };
      island.add(turfTop);
      pickableMeshes.push(turfTop);

      // Subject-specific Toybox Monument (compound geometry)
      const emblemGroup = new THREE.Group();
      emblemGroup.position.y = 1.35;

      const houseBody = new THREE.Mesh(
        new THREE.BoxGeometry(1.45, 1.15, 1.35),
        new THREE.MeshStandardMaterial({ color: '#FFFBEB', roughness: 0.45 })
      );
      houseBody.castShadow = useShadows;
      houseBody.userData = { subjectId: subj.id };
      emblemGroup.add(houseBody);
      pickableMeshes.push(houseBody);

      if (subj.id === 'islamic') {
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.82, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
          new THREE.MeshStandardMaterial({ color: '#10B981', roughness: 0.35 })
        );
        dome.position.y = 0.58;
        dome.userData = { subjectId: subj.id };
        emblemGroup.add(dome);
        pickableMeshes.push(dome);

        const finial = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 12, 12),
          new THREE.MeshStandardMaterial({ color: '#FACC15', metalness: 0.3, roughness: 0.25 })
        );
        finial.position.y = 1.48;
        emblemGroup.add(finial);
      } else if (subj.id === 'science') {
        const nucleus = new THREE.Mesh(
          new THREE.SphereGeometry(0.45, 16, 16),
          new THREE.MeshStandardMaterial({ color: '#10B981', roughness: 0.3 })
        );
        nucleus.position.y = 1.15;
        nucleus.userData = { subjectId: subj.id };
        emblemGroup.add(nucleus);
        pickableMeshes.push(nucleus);

        const orbit1 = new THREE.Mesh(
          new THREE.TorusGeometry(0.85, 0.07, 10, 28),
          new THREE.MeshStandardMaterial({ color: '#38BDF8', roughness: 0.3 })
        );
        orbit1.position.y = 1.15;
        orbit1.rotation.x = Math.PI / 3;
        emblemGroup.add(orbit1);
      } else if (subj.id === 'math') {
        const cubeTop = new THREE.Mesh(
          new THREE.BoxGeometry(0.85, 0.85, 0.85),
          new THREE.MeshStandardMaterial({ color: '#38BDF8', roughness: 0.35 })
        );
        cubeTop.position.set(-0.25, 1.05, 0);
        cubeTop.rotation.y = 0.4;
        cubeTop.userData = { subjectId: subj.id };
        emblemGroup.add(cubeTop);
        pickableMeshes.push(cubeTop);

        const pyramid = new THREE.Mesh(
          new THREE.ConeGeometry(0.55, 0.95, 4),
          new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.35 })
        );
        pyramid.position.set(0.45, 1.05, 0.2);
        emblemGroup.add(pyramid);
      } else {
        const pitchedRoof = new THREE.Mesh(
          new THREE.ConeGeometry(1.22, 0.95, 4),
          new THREE.MeshStandardMaterial({ color: subj.accentHex, roughness: 0.4 })
        );
        pitchedRoof.position.y = 1.02;
        pitchedRoof.rotation.y = Math.PI / 4;
        pitchedRoof.castShadow = useShadows;
        pitchedRoof.userData = { subjectId: subj.id };
        emblemGroup.add(pitchedRoof);
        pickableMeshes.push(pitchedRoof);
      }

      // Stylized little palm/tree beside schoolhouse
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.16, 0.95, 8),
        new THREE.MeshStandardMaterial({ color: '#92400E', roughness: 0.8 })
      );
      trunk.position.set(1.35, 1.25, 0.65);
      island.add(trunk);

      const foliage = new THREE.Mesh(
        new THREE.SphereGeometry(0.52, 12, 12),
        new THREE.MeshStandardMaterial({ color: '#16A34A', roughness: 0.55 })
      );
      foliage.position.set(1.35, 1.9, 0.65);
      island.add(foliage);

      island.add(emblemGroup);
      scene.add(island);

      islandGroups.push({
        id: subj.id,
        group: island,
        baseY: 0,
        floatPhase: idx * 1.05,
        emblem: emblemGroup,
      });
    });

    // Soft puffy cartoon clouds
    const clouds: THREE.Group[] = [];
    if (!liteMode) {
      for (let i = 0; i < 6; i++) {
        const cg = new THREE.Group();
        const cMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.85 });
        const p1 = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 12), cMat);
        const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 12), cMat);
        p2.position.set(0.95, -0.15, 0.2);
        const p3 = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 12), cMat);
        p3.position.set(-0.9, -0.2, -0.1);
        cg.add(p1, p2, p3);
        const ca = (i / 6) * Math.PI * 2;
        cg.position.set(Math.cos(ca) * 23, 9.5 + (i % 2) * 1.8, Math.sin(ca) * 23);
        scene.add(cg);
        clouds.push(cg);
      }
    }

    // Pointer Drag Orbit + Raycaster Island Click/Hover
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let dragDistance = 0;
    let prevX = 0;

    const getHitSubjectId = (clientX: number, clientY: number): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pickableMeshes, true);
      for (const h of hits) {
        if (h.object.userData?.subjectId) {
          return String(h.object.userData.subjectId);
        }
      }
      return null;
    };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      prevX = e.clientX;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - prevX;
        dragDistance += Math.abs(dx);
        targetOrbitAngle -= dx * 0.0055;
        prevX = e.clientX;
      } else {
        const hitId = getHitSubjectId(e.clientX, e.clientY);
        setHoveredSubjectId(hitId);
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (isDragging && dragDistance < 8) {
        const hitId = getHitSubjectId(e.clientX, e.clientY);
        if (hitId) {
          onSelectRef.current(hitId);
        }
      }
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDragging && !liteMode) {
        targetOrbitAngle += 0.0007;
      }
      orbitAngle += (targetOrbitAngle - orbitAngle) * 0.08;

      camera.position.set(
        Math.sin(orbitAngle) * cameraRadius,
        cameraHeight,
        Math.cos(orbitAngle) * cameraRadius
      );
      camera.lookAt(0, 1.2, 0);

      // Gentle island bobbing & Faseeh wing flap
      islandGroups.forEach((ig) => {
        ig.group.position.y = ig.baseY + Math.sin(t * 1.5 + ig.floatPhase) * 0.14;
      });

      parrotGroup.position.y = 2.2 + Math.sin(t * 3.2) * 0.18;
      leftWing.rotation.z = Math.sin(t * 9) * 0.35;
      rightWing.rotation.z = -Math.sin(t * 9) * 0.35;
      kidGroup.rotation.y = Math.sin(t * 1.4) * 0.25;

      clouds.forEach((c, idx) => {
        c.rotation.y += 0.0005;
        c.position.y = 9.5 + (idx % 2) * 1.8 + Math.sin(t * 0.8 + idx) * 0.2;
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      domEl.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('resize', handleResize);
      pmremGenerator?.dispose();
      renderer.dispose();
    };
  }, [subjects, liteMode, activeAvatar.shirtHex]);

  const hoveredSubject = subjects.find((s) => s.id === hoveredSubjectId) || null;

  const handleCompanionSpeak = () => {
    const msg = `مرحباً يا ${child.nickname}! مستواك الآن ${levelInfo.level} ولديك ${child.stars} نجوم ذهبية. اختر جزيرة من الخريطة أو اضغط متابعة آخر درس!`;
    setCompanionBubble(msg);
    void audioService.speak(msg);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-sky-200" dir="rtl">
      {/* Full-Bleed Three.js 3D Archipelago Canvas */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Top Compact Status Bar (Solid semi-opaque surface — zero WebGL blur penalty) */}
      <header className="pointer-events-none absolute top-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2">
        {/* Kid Profile, Avatar, Level & Stars */}
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-3xl bg-slate-900/92 text-white px-3.5 py-2 shadow-xl border-2 border-sky-400/50">
          <button
            type="button"
            onClick={() => setShowAvatarPicker((v) => !v)}
            className="h-12 w-12 rounded-2xl bg-sky-500/30 hover:bg-sky-500/50 border-2 border-amber-300 flex items-center justify-center text-2xl transition cursor-pointer"
            title="اضغط لتغيير شخصيتك الكرتونية"
          >
            {activeAvatar.emoji}
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base text-white">
                {child.nickname}
              </span>
              <span className="rounded-lg bg-amber-400 text-slate-950 px-2 py-0.5 text-xs font-extrabold tabular-nums">
                مستوى {levelInfo.level}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-3 text-xs font-bold text-sky-200 tabular-nums">
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Star className="h-3.5 w-3.5 fill-amber-300" />
                {child.stars} نجمة
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-300">
                <Zap className="h-3.5 w-3.5" />
                {child.xp} XP
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-orange-300">
                <Flame className="h-3.5 w-3.5" />
                أكمل {totalMasteredLessons} دروس
              </span>
            </div>
          </div>
        </div>

        {/* Companion Faseeh + Quick System & Family/Admin Controls */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCompanionSpeak}
            className="min-h-11 inline-flex items-center gap-2 rounded-2xl bg-orange-500 hover:bg-orange-400 text-white font-extrabold px-3.5 py-2 text-xs sm:text-sm shadow-lg border-2 border-amber-200 transition active:scale-95 cursor-pointer"
            title="تحدث مع المرافق الذكي فصيح"
          >
            <span className="text-lg">🦜</span>
            <span>اسمع فصيح</span>
          </button>

          <PWAInstallButton />

          <button
            type="button"
            onClick={() => {
              const nextMute = audioService.toggleMute();
              setMuted(nextMute);
            }}
            className="h-11 w-11 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-white flex items-center justify-center border-2 border-slate-700 shadow-lg cursor-pointer"
            title={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
          >
            {muted ? <VolumeX className="h-5 w-5 text-rose-400" /> : <Volume2 className="h-5 w-5 text-emerald-400" />}
          </button>

          <button
            type="button"
            onClick={() => setLiteMode((v) => !v)}
            className={`min-h-11 rounded-2xl px-3 py-2 text-xs font-extrabold border-2 shadow-lg transition cursor-pointer ${
              liteMode
                ? 'bg-emerald-500 text-slate-950 border-emerald-200'
                : 'bg-slate-900/90 text-slate-200 border-slate-700 hover:bg-slate-800'
            }`}
            title="الوضع الخفيف للأجهزة الضعيفة"
          >
            {liteMode ? 'الوضع الخفيف: مفعّل' : 'وضع خفيف'}
          </button>

          <button
            type="button"
            onClick={onOpenParentPortal}
            className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-sky-200 font-bold px-3 py-2 text-xs sm:text-sm border-2 border-slate-700 shadow-lg cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4 text-sky-400" />
            <span>بوابة الأهل</span>
          </button>

          <button
            type="button"
            onClick={onOpenAdminPortal}
            className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-amber-200 font-bold px-3 py-2 text-xs sm:text-sm border-2 border-slate-700 shadow-lg cursor-pointer"
          >
            <Settings2 className="h-4 w-4 text-amber-400" />
            <span className="hidden md:inline">إدارة المناهج</span>
          </button>
        </div>
      </header>

      {/* Avatar Character Selector Popover */}
      {showAvatarPicker && (
        <div className="absolute top-20 right-4 z-30 w-72 rounded-3xl bg-slate-900/95 text-white p-4 shadow-2xl border-2 border-amber-300 space-y-3">
          <p className="text-sm font-extrabold text-amber-300">اختر شخصيتك في عالم مدرستي:</p>
          <div className="grid grid-cols-2 gap-2">
            {AVATAR_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  onChangeAvatar(opt.id);
                  setShowAvatarPicker(false);
                }}
                className={`rounded-2xl p-2.5 flex flex-col items-center gap-1 border-2 transition cursor-pointer ${
                  child.avatarId === opt.id
                    ? 'bg-sky-600/40 border-amber-300'
                    : 'bg-slate-800 border-slate-700 hover:border-sky-400'
                }`}
              >
                <span className="text-2xl">{opt.emoji}</span>
                <span className="text-xs font-bold text-center">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Hovered 3D Island Floating Callout */}
      {hoveredSubject && (
        <div className="pointer-events-none absolute top-24 left-1/2 -translate-x-1/2 z-20 rounded-2xl bg-slate-900/95 text-white px-5 py-2.5 shadow-xl border-2 border-amber-300 text-center">
          <p className="text-base font-extrabold text-amber-300">
            {SUBJECT_EMOJIS[hoveredSubject.id] || '🏝️'} {hoveredSubject.name} — {hoveredSubject.worldName}
          </p>
          <p className="text-xs text-slate-300">انقر على الجزيرة للدخول وفتح الكتاب والألعاب!</p>
        </div>
      )}

      {/* Collapsible Bottom Kid Adventure Dock (Preserves >=85% Open 3D Viewport) */}
      <section className="pointer-events-none absolute bottom-3 inset-x-3 z-20 flex flex-col items-center">
        <div className="pointer-events-auto w-full max-w-6xl rounded-3xl bg-slate-900/94 text-white border-2 border-sky-400/50 shadow-2xl px-4 py-3">
          {/* Top row inside dock: Companion message + Collapse toggle */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-xl shrink-0">🦜</span>
              <p className="text-xs sm:text-sm font-bold text-sky-100 truncate">
                {companionBubble}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDockCollapsed((v) => !v)}
              className="h-9 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <span>{dockCollapsed ? 'إظهار الجزر والمهام' : 'تصغير الشريط'}</span>
              {dockCollapsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>

          {!dockCollapsed && (
            <div className="mt-3 space-y-3">
              {/* Primary Kid Action Buttons: Continue Lesson + Daily Challenge + Backpack + Badges */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  onClick={onContinueLastLesson}
                  className="min-h-13 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2.5 flex items-center justify-center gap-2 shadow-md border-2 border-emerald-200 transition active:scale-95 cursor-pointer"
                >
                  <Play className="h-5 w-5 fill-slate-950 shrink-0" />
                  <span className="text-sm sm:text-base">متابعة آخر درس</span>
                </button>

                <button
                  type="button"
                  onClick={() => onStartDailyChallenge(dailyChallenge)}
                  className="min-h-13 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-4 py-2.5 flex items-center justify-center gap-2 shadow-md border-2 border-amber-100 transition active:scale-95 cursor-pointer"
                >
                  <Sparkles className="h-5 w-5 shrink-0" />
                  <span className="text-sm sm:text-base truncate">تحدي اليوم (+{dailyChallenge.rewardStars}⭐)</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenBackpack('music')}
                  className="min-h-13 rounded-2xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold px-4 py-2.5 flex items-center justify-center gap-2 shadow-md border-2 border-sky-200 transition active:scale-95 cursor-pointer"
                >
                  <Backpack className="h-5 w-5 shrink-0" />
                  <span className="text-sm sm:text-base">حقيبة التعلم والإبداع</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenBackpack('badges')}
                  className="min-h-13 rounded-2xl bg-violet-500 hover:bg-violet-400 text-white font-extrabold px-4 py-2.5 flex items-center justify-center gap-2 shadow-md border-2 border-violet-300 transition active:scale-95 cursor-pointer"
                >
                  <Award className="h-5 w-5 shrink-0" />
                  <span className="text-sm sm:text-base tabular-nums">
                    إنجازاتي ({child.badges.length})
                  </span>
                </button>
              </div>

              {/* 6 Subject Worlds Touch Selector Strip (Ideal for 6-year-olds on tablets & phones) */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {subjects.map((subj) => {
                  const totalL = subj.units.reduce((a, u) => a + u.lessons.length, 0);
                  const doneL = subj.units.reduce(
                    (a, u) =>
                      a + u.lessons.filter((l) => (progressMap[l.id]?.masteryLevel || 0) >= 2).length,
                    0
                  );
                  return (
                    <button
                      key={subj.id}
                      type="button"
                      onClick={() => onSelectSubject(subj.id)}
                      onMouseEnter={() => setHoveredSubjectId(subj.id)}
                      onMouseLeave={() => setHoveredSubjectId(null)}
                      className="min-h-14 rounded-2xl bg-slate-800/95 hover:bg-slate-700 border-2 border-slate-700 hover:border-amber-300 px-2.5 py-2 flex flex-col items-center justify-center text-center transition active:scale-95 cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-lg">{SUBJECT_EMOJIS[subj.id] || '🏝️'}</span>
                        <span className="text-xs sm:text-sm font-extrabold text-white truncate max-w-26">
                          {subj.name}
                        </span>
                      </div>
                      <span className="mt-0.5 text-[11px] font-bold text-amber-300 tabular-nums">
                        {doneL}/{totalL} دروس
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
