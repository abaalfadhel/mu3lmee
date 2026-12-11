/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Component,
  type ErrorInfo,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { OFFICIAL_SUBJECT_WORLDS } from './data/curriculum';
import {
  INITIAL_ENROLLMENT_REQUEST,
  INITIAL_STUDENTS,
  type EnrollmentRequest,
  type MuallimiScreenId,
  type MuallimiStudent,
  type SubjectKey,
} from './data/muallimiData';
import { audioService } from './services/audioService';
import { InteractiveBookReader } from './components/book/InteractiveBookReader';
import {
  HeroBackpackModal,
  ScreenNavigatorDrawer,
} from './components/muallimi/MuallimiShared';
import {
  ChildRequestStatusScreen,
  ParentDashboardScreen,
  ParentOtpScreen,
  StudentLoginScreen,
  WelcomeScreen,
} from './components/muallimi/AuthAndParentScreens';
import {
  LevelPathScreen,
  QiraatiWorldMapScreen,
  WorldMapScreen,
} from './components/muallimi/WorldMapScreens';
import {
  LetterBasketsGame,
  ShaddaHammerGame,
  SunMoonGateGame,
  SyllableTrainGame,
  TaaMarbutaGame,
  TanweenRocketsGame,
  Unit1BalloonsColorsGame,
} from './components/muallimi/QiraatiAndUnit1Games';
import {
  AbcBalloonPopGame,
  EnglishWordFlightGame,
  LetterBalloonsGame,
  LetterFishingGame,
  WordTrainGame,
} from './components/muallimi/ArabicAndEnglishGames';
import {
  EthicsVillageGame,
  MosqueGardenGame,
  NumberFactoryGame,
  VolcanoLabGame,
} from './components/muallimi/StemAndValuesGames';
import {
  AnnualExamScreen,
  CertificateScreen,
} from './components/muallimi/ExamAndCertificateScreens';

const STORAGE_KEY = 'muallimi_platform_state_v1';

interface PersistedState {
  students: MuallimiStudent[];
  activeStudentId: string;
  enrollmentRequest: EnrollmentRequest;
}

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        students: INITIAL_STUDENTS,
        activeStudentId: INITIAL_STUDENTS[0].id,
        enrollmentRequest: INITIAL_ENROLLMENT_REQUEST,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const students =
      Array.isArray(parsed.students) && parsed.students.length > 0
        ? parsed.students
        : INITIAL_STUDENTS;
    return {
      students,
      activeStudentId: parsed.activeStudentId || students[0].id,
      enrollmentRequest: parsed.enrollmentRequest || INITIAL_ENROLLMENT_REQUEST,
    };
  } catch {
    return {
      students: INITIAL_STUDENTS,
      activeStudentId: INITIAL_STUDENTS[0].id,
      enrollmentRequest: INITIAL_ENROLLMENT_REQUEST,
    };
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class MuallimiErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : String(error),
    };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('Muallimi boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen w-full bg-[#FFF9EB] flex items-center justify-center p-6"
        >
          <div className="parchment-card rounded-3xl max-w-md w-full p-7 text-center">
            <h1 className="text-2xl font-black text-[#173654] mb-2">
              عذراً، حدث خطأ مؤقت
            </h1>
            <p className="text-sm font-semibold text-[#6B5439] mb-5">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="py-3 px-6 rounded-2xl btn-muallimi-orange font-black text-base cursor-pointer"
            >
              إعادة تحميل منصة مُعلمي
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const initial = useMemo(() => loadPersistedState(), []);

  const [screen, setScreen] = useState<MuallimiScreenId>('welcome');
  const [students, setStudents] = useState<MuallimiStudent[]>(initial.students);
  const [activeStudentId, setActiveStudentId] = useState<string>(
    initial.activeStudentId
  );
  const [enrollmentRequest, setEnrollmentRequest] = useState<EnrollmentRequest>(
    initial.enrollmentRequest
  );
  const [backpackOpen, setBackpackOpen] = useState(false);
  const [openBookSubjectId, setOpenBookSubjectId] = useState<string | null>(null);

  const activeStudent = useMemo(
    () =>
      students.find((s) => s.id === activeStudentId) ||
      students[0] ||
      INITIAL_STUDENTS[0],
    [students, activeStudentId]
  );

  const activeBookSubject = useMemo(
    () =>
      openBookSubjectId
        ? OFFICIAL_SUBJECT_WORLDS.find((w) => w.id === openBookSubjectId) || null
        : null,
    [openBookSubjectId]
  );

  // Persist changes locally
  useEffect(() => {
    try {
      const payload: PersistedState = {
        students,
        activeStudentId,
        enrollmentRequest,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [students, activeStudentId, enrollmentRequest]);

  // Stop speech cleanly when transitioning between screens
  const navigateTo = useCallback((next: MuallimiScreenId) => {
    audioService.stopSpeech();
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAwardStars = useCallback(
    (delta: number, subjectKey: SubjectKey, gameId: MuallimiScreenId) => {
      setStudents((prev) =>
        prev.map((st) => {
          if (st.id !== activeStudent.id) return st;
          const nextStars = st.stars + delta;
          const nextCompleted = st.completedGames.includes(gameId)
            ? st.completedGames
            : [...st.completedGames, gameId];
          const nextProgress = Math.min(100, st.progressPercent + 4);
          return {
            ...st,
            stars: nextStars,
            level: Math.max(st.level, Math.floor(nextStars / 80) + 1),
            progressPercent: nextProgress,
            completedGames: nextCompleted,
            subjectStars: {
              ...st.subjectStars,
              [subjectKey]: 3,
            },
          };
        })
      );
    },
    [activeStudent.id]
  );

  const handlePassExam = useCallback(
    (score: number, total: number) => {
      const bonus = Math.max(30, score * 15);
      setStudents((prev) =>
        prev.map((st) =>
          st.id !== activeStudent.id
            ? st
            : {
                ...st,
                stars: st.stars + bonus,
                progressPercent: Math.max(st.progressPercent, Math.round((score / total) * 100)),
                examPassed: true,
                subjectStars: {
                  arabic: 3,
                  math: 3,
                  islamic: 3,
                  science: 3,
                  english: 3,
                  ethics: 3,
                },
              }
        )
      );
    },
    [activeStudent.id]
  );

  const handleCreateChildRequest = useCallback(
    (childName: string, grade: string, avatarVariant: 'boy' | 'girl') => {
      setEnrollmentRequest((prev) => ({
        orderNumber: prev.orderNumber + 1,
        childName,
        grade,
        avatarVariant,
        feeIqd: 15000,
        status: 'awaiting_payment',
      }));
      navigateTo('child-request');
    },
    [navigateTo]
  );

  const handleAdvancePayment = useCallback(() => {
    setEnrollmentRequest((prev) => {
      if (prev.status === 'awaiting_payment') {
        return { ...prev, status: 'under_review' };
      }
      if (prev.status === 'under_review') {
        const accountCode = `313-${prev.orderNumber}2026`;
        const newStudent: MuallimiStudent = {
          id: `student-${prev.orderNumber}`,
          name: prev.childName,
          grade: prev.grade,
          accountCode,
          avatarVariant: prev.avatarVariant,
          progressPercent: 18,
          level: 1,
          stars: 50,
          presentToday: true,
          subjectStars: {
            arabic: 3,
            math: 3,
            islamic: 3,
            science: 3,
            english: 3,
            ethics: 3,
          },
          completedGames: [],
          examPassed: false,
        };
        setStudents((existing) =>
          existing.some((s) => s.id === newStudent.id)
            ? existing
            : [...existing, newStudent]
        );
        return {
          ...prev,
          status: 'approved',
          generatedAccountCode: accountCode,
        };
      }
      return prev;
    });
  }, []);

  return (
    <MuallimiErrorBoundary>
      <div dir="rtl" className="min-h-screen w-full relative">
        {screen === 'welcome' && (
          <WelcomeScreen
            onSelectStudent={() => navigateTo('student-login')}
            onSelectParent={() => navigateTo('parent-otp')}
            onQuickWorld={() => navigateTo('world-map')}
            onJumpToScreen={navigateTo}
          />
        )}

        {screen === 'student-login' && (
          <StudentLoginScreen
            students={students}
            onLoginSuccess={(st) => {
              setActiveStudentId(st.id);
              navigateTo('world-map');
            }}
            onBack={() => navigateTo('welcome')}
          />
        )}

        {screen === 'parent-otp' && (
          <ParentOtpScreen
            onVerified={() => navigateTo('parent-dashboard')}
            onBack={() => navigateTo('welcome')}
          />
        )}

        {screen === 'parent-dashboard' && (
          <ParentDashboardScreen
            students={students}
            pendingRequest={enrollmentRequest}
            onSelectChildWorld={(st) => {
              setActiveStudentId(st.id);
              navigateTo('world-map');
            }}
            onViewChildCertificate={(st) => {
              setActiveStudentId(st.id);
              navigateTo('certificate');
            }}
            onCreateChildRequest={handleCreateChildRequest}
            onViewPendingRequest={() => navigateTo('child-request')}
            onBackHome={() => navigateTo('welcome')}
          />
        )}

        {screen === 'child-request' && (
          <ChildRequestStatusScreen
            request={enrollmentRequest}
            onAdvancePayment={handleAdvancePayment}
            onBackToDashboard={() => navigateTo('parent-dashboard')}
          />
        )}

        {screen === 'world-map' && (
          <WorldMapScreen
            student={activeStudent}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
            onOpenParent={() => navigateTo('parent-dashboard')}
            onOpenBook={(bookId) => setOpenBookSubjectId(bookId)}
          />
        )}

        {screen === 'qiraati-map' && (
          <QiraatiWorldMapScreen
            student={activeStudent}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
            onOpenBook={(bookId) => setOpenBookSubjectId(bookId)}
          />
        )}

        {screen === 'syllable-train' && (
          <SyllableTrainGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'taa-marbuta' && (
          <TaaMarbutaGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'tanween-rockets' && (
          <TanweenRocketsGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'letter-baskets' && (
          <LetterBasketsGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'shadda-hammer' && (
          <ShaddaHammerGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'sun-moon-gate' && (
          <SunMoonGateGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'unit1-balloons-colors' && (
          <Unit1BalloonsColorsGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'level-path' && (
          <LevelPathScreen
            student={activeStudent}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'letter-balloons' && (
          <LetterBalloonsGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'letter-fishing' && (
          <LetterFishingGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'word-train' && (
          <WordTrainGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'abc-balloon-pop' && (
          <AbcBalloonPopGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'english-flight' && (
          <EnglishWordFlightGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'number-factory' && (
          <NumberFactoryGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'volcano-lab' && (
          <VolcanoLabGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'mosque-garden' && (
          <MosqueGardenGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'ethics-village' && (
          <EthicsVillageGame
            stars={activeStudent.stars}
            onAwardStars={handleAwardStars}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'annual-exam' && (
          <AnnualExamScreen
            student={activeStudent}
            onPassExam={handlePassExam}
            onNavigate={navigateTo}
            onOpenBackpack={() => setBackpackOpen(true)}
          />
        )}

        {screen === 'certificate' && (
          <CertificateScreen student={activeStudent} onNavigate={navigateTo} />
        )}

        {/* Hero Backpack Modal (حقيبة الأبطال) */}
        {backpackOpen && (
          <HeroBackpackModal
            student={activeStudent}
            onClose={() => setBackpackOpen(false)}
            onNavigate={navigateTo}
            onOpenBook={(bookId) => setOpenBookSubjectId(bookId)}
          />
        )}

        {/* Official Iraqi 1st-Grade Digital Textbook Reader Modal */}
        {activeBookSubject && (
          <InteractiveBookReader
            subject={activeBookSubject}
            childId={activeStudent.id}
            onClose={() => setOpenBookSubjectId(null)}
            onJumpToLessonJourney={() => {
              setOpenBookSubjectId(null);
              navigateTo('world-map');
            }}
          />
        )}

        {/* Quick 18-Screen Explorer Drawer */}
        <ScreenNavigatorDrawer
          currentScreen={screen}
          onSelectScreen={navigateTo}
        />
      </div>
    </MuallimiErrorBoundary>
  );
}
