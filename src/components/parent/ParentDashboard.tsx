import { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileSpreadsheet,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import type {
  ChildProfile,
  LessonProgress,
  SubjectWorld,
} from '../../types/curriculum';
import {
  type SlidesExportResult,
  exportParentReportToGoogleSlides,
} from '../../services/slidesService';

interface ParentDashboardProps {
  user: User | null;
  hasSlidesToken: boolean;
  childrenList: ChildProfile[];
  activeChild: ChildProfile;
  progressMap: Record<string, LessonProgress>;
  subjects: SubjectWorld[];
  onClose: () => void;
  onSignInGoogle: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSelectChild: (childId: string) => void;
  onCreateChild: (nickname: string, avatarId: ChildProfile['avatarId']) => Promise<void>;
  onDeleteChild: (childId: string) => Promise<void>;
  onSyncNow: () => Promise<void>;
}

export function ParentDashboard({
  user,
  hasSlidesToken,
  childrenList,
  activeChild,
  progressMap,
  subjects,
  onClose,
  onSignInGoogle,
  onSignOut,
  onSelectChild,
  onCreateChild,
  onDeleteChild,
  onSyncNow,
}: ParentDashboardProps) {
  // Simple parental math gate so a 6-year-old doesn't accidentally delete progress
  const [gateUnlocked, setGateUnlocked] = useState<boolean>(Boolean(user));
  const [gateInput, setGateInput] = useState<string>('');
  const [gateError, setGateError] = useState<boolean>(false);

  const [newNickname, setNewNickname] = useState<string>('');
  const [newAvatar, setNewAvatar] =
    useState<ChildProfile['avatarId']>('explorer_girl');
  const [showAddChild, setShowAddChild] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState<boolean>(false);

  const [slidesLoading, setSlidesLoading] = useState<boolean>(false);
  const [slidesResult, setSlidesResult] = useState<SlidesExportResult | null>(null);
  const [slidesError, setSlidesError] = useState<string | null>(null);

  const analytics = useMemo(() => {
    const entries = Object.values(progressMap);
    const masteredSet = new Set<string>();
    const reviewSet = new Set<string>();

    for (const p of entries) {
      p.masteredSkills.forEach((s) => masteredSet.add(s));
      p.mistakeTags.forEach((m) => reviewSet.add(m));
    }

    const learningMinutes = Math.max(
      1,
      Math.round((activeChild.totalLearningSeconds || 0) / 60)
    );

    return {
      masteredSkills: Array.from(masteredSet),
      reviewSkills: Array.from(reviewSet),
      learningMinutes,
    };
  }, [progressMap, activeChild.totalLearningSeconds]);

  const handleExportWeeklySlides = async () => {
    setSlidesLoading(true);
    setSlidesError(null);
    setSlidesResult(null);
    try {
      if (!user || !hasSlidesToken) {
        await onSignInGoogle();
      }
      const res = await exportParentReportToGoogleSlides(
        activeChild,
        subjects,
        progressMap
      );
      setSlidesResult(res);
    } catch (err) {
      setSlidesError(
        err instanceof Error
          ? err.message
          : 'تعذر تصدير التقرير الأسبوعي إلى Google Slides.'
      );
    } finally {
      setSlidesLoading(false);
    }
  };

  if (!gateUnlocked && !user) {
    return (
      <div
        dir="rtl"
        className="min-h-screen w-full bg-slate-950 text-white flex items-center justify-center p-4"
      >
        <div className="max-w-md w-full rounded-3xl bg-slate-900 border-2 border-sky-400/50 p-6 sm:p-8 space-y-5 text-center shadow-2xl">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-sky-500/20 border border-sky-400 flex items-center justify-center text-sky-300">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">بوابة ولي الأمر الآمنة</h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            حفاظاً على خصوصية وسجلات الطفل، يرجى الإجابة عن سؤال التحقق السريع للكبار أو تسجيل الدخول بحساب Google:
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (gateInput.trim() === '15') {
                setGateUnlocked(true);
                setGateError(false);
              } else {
                setGateError(true);
              }
            }}
            className="space-y-3"
          >
            <label className="block text-sm font-extrabold text-amber-300">
              كم حاصل جمع: 8 + 7 ؟
            </label>
            <input
              type="number"
              value={gateInput}
              onChange={(e) => setGateInput(e.target.value)}
              placeholder="اكتب الناتج بالأرقام..."
              className="w-full rounded-2xl bg-slate-950 border-2 border-slate-700 px-4 py-3 text-center text-lg font-extrabold text-white focus:outline-none focus:border-sky-400 tabular-nums"
            />
            {gateError && (
              <p className="text-xs font-bold text-rose-400">
                الإجابة غير صحيحة، حاول مرة أخرى (8 + 7 = 15).
              </p>
            )}
            <button
              type="submit"
              className="w-full min-h-12 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-extrabold py-3 cursor-pointer"
            >
              دخول لوحة ولي الأمر
            </button>
          </form>

          <button
            type="button"
            onClick={onClose}
            className="text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
          >
            العودة إلى عالم الطفل ثلاثي الأبعاد
          </button>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen w-full bg-slate-50 text-slate-900 pb-24">
      {/* Header */}
      <header className="bg-slate-900 text-white border-b-4 border-sky-500">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-slate-800 hover:bg-slate-700 px-4 py-2 text-sm font-extrabold cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
              <span>عالم المغامرة</span>
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white">
                بوابة ولي الأمر وتقارير الإتقان
              </h1>
              <p className="text-xs text-sky-300">
                متابعة مستقلة وآمنة لكل طفل • مزامنة سحابية محمية
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user ? (
              <>
                <span className="text-xs font-bold text-emerald-300 bg-slate-800 px-3 py-2 rounded-xl">
                  متصل سحابياً: {user.email}
                </span>
                <button
                  type="button"
                  disabled={syncing}
                  onClick={async () => {
                    setSyncing(true);
                    try {
                      await onSyncNow();
                    } finally {
                      setSyncing(false);
                    }
                  }}
                  className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-sky-600 hover:bg-sky-500 px-3.5 py-2 text-xs font-extrabold cursor-pointer"
                >
                  <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
                  <span>مزامنة الآن</span>
                </button>
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-rose-300 px-3.5 py-2 text-xs font-bold cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>خروج</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => void onSignInGoogle()}
                className="min-h-11 inline-flex items-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-2 text-xs sm:text-sm cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>تسجيل دخول Google للمزامنة السحابية وتقارير Slides</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
        {/* Multi-Child Family Selector */}
        <section className="rounded-3xl bg-white border-2 border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-slate-900">
              ملفات الأبناء المسجلة في الأسرة ({childrenList.length})
            </h2>
            <button
              type="button"
              onClick={() => setShowAddChild((v) => !v)}
              className="min-h-11 inline-flex items-center gap-1.5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-extrabold px-4 py-2 text-xs sm:text-sm cursor-pointer"
            >
              <UserPlus className="h-4 w-4" />
              <span>إضافة ملف طفل جديد</span>
            </button>
          </div>

          {showAddChild && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newNickname.trim()) return;
                await onCreateChild(newNickname, newAvatar);
                setNewNickname('');
                setShowAddChild(false);
              }}
              className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-4 flex flex-wrap items-end gap-3"
            >
              <div className="flex-1 min-w-48">
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  الاسم اللطيف للطفل (لا يُشترط الاسم الكامل حفاظاً على الخصوصية):
                </label>
                <input
                  type="text"
                  maxLength={35}
                  value={newNickname}
                  onChange={(e) => setNewNickname(e.target.value)}
                  placeholder="مثال: زينب البطلة"
                  className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  الشخصية:
                </label>
                <select
                  value={newAvatar}
                  onChange={(e) =>
                    setNewAvatar(e.target.value as ChildProfile['avatarId'])
                  }
                  className="rounded-xl bg-white border border-slate-300 px-3 py-2.5 text-sm font-bold"
                >
                  <option value="explorer_girl">المستكشفة الذكية 👩‍🚀</option>
                  <option value="explorer_boy">المستكشف الشجاع 🧑‍🚀</option>
                  <option value="inventor_boy">المخترع المبدع 🧑‍🔬</option>
                  <option value="artist_girl">الفنانة الموهوبة 👩‍🎨</option>
                </select>
              </div>
              <button
                type="submit"
                className="min-h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-5 py-2.5 text-sm cursor-pointer"
              >
                حفظ ملف الطفل
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {childrenList.map((kid) => {
              const selected = kid.id === activeChild.id;
              return (
                <div
                  key={kid.id}
                  className={`rounded-2xl p-4 border-2 flex items-center justify-between gap-3 transition ${
                    selected
                      ? 'bg-sky-50 border-sky-500 shadow-sm'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectChild(kid.id)}
                    className="flex-1 text-right cursor-pointer"
                  >
                    <p className="text-base font-extrabold text-slate-900">
                      {kid.nickname} {selected && ' (النشط حالياً)'}
                    </p>
                    <p className="text-xs font-bold text-slate-600 tabular-nums mt-0.5">
                      المستوى {kid.level} • {kid.stars} ⭐ • {kid.xp} XP
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(kid.id)}
                    className="h-10 w-10 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center cursor-pointer"
                    title="حذف ملف الطفل وجميع بياناته"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>

          {confirmDeleteId && (
            <div className="rounded-2xl bg-rose-50 border-2 border-rose-300 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-rose-900 text-sm font-bold">
                <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0" />
                <span>
                  هل أنت متأكد من حذف ملف هذا الطفل وجميع سجلات تقدمه نهائياً من الجهاز والسحابة؟
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const id = confirmDeleteId;
                    setConfirmDeleteId(null);
                    await onDeleteChild(id);
                  }}
                  className="rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold px-4 py-2 text-xs cursor-pointer"
                >
                  نعم، احذف البيانات نهائياً
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(null)}
                  className="rounded-xl bg-white border border-slate-300 text-slate-700 font-bold px-4 py-2 text-xs cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Weekly Summary KPIs + Google Slides Weekly Report Export */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-3xl bg-white border-2 border-slate-200 p-5 space-y-1">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-sky-600" />
              وقت التعلم المسجل
            </span>
            <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {analytics.learningMinutes} دقيقة
            </p>
          </div>

          <div className="rounded-3xl bg-white border-2 border-slate-200 p-5 space-y-1">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              الدروس المكتملة
            </span>
            <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {activeChild.completedLessons.length} دروس
            </p>
          </div>

          <div className="rounded-3xl bg-white border-2 border-slate-200 p-5 space-y-1">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
              <Award className="h-4 w-4 text-violet-600" />
              الأوسمة والنجوم
            </span>
            <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {activeChild.stars} ⭐ / {activeChild.badges.length} 🏅
            </p>
          </div>

          <div className="rounded-3xl bg-emerald-600 text-white p-5 flex flex-col justify-between gap-3">
            <span className="text-xs font-extrabold text-emerald-100">
              التقرير الأسبوعي للعروض التقديمية
            </span>
            <button
              type="button"
              disabled={slidesLoading}
              onClick={() => void handleExportWeeklySlides()}
              className="min-h-11 rounded-2xl bg-white hover:bg-emerald-50 text-emerald-900 font-extrabold px-3 py-2 text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="h-4 w-4 shrink-0" />
              <span>
                {slidesLoading ? 'جاري التصدير...' : 'تصدير التقرير لـ Google Slides'}
              </span>
            </button>
          </div>
        </section>

        {slidesResult && (
          <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-extrabold text-emerald-950">
              تم إنشاء تقرير Google Slides الأسبوعي بنجاح: {slidesResult.title}
            </span>
            <a
              href={slidesResult.presentationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white font-extrabold px-4 py-2 text-xs"
            >
              <span>فتح التقرير في Google Slides</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        )}

        {slidesError && (
          <div className="rounded-2xl bg-rose-50 border-2 border-rose-200 p-4 text-xs font-bold text-rose-800">
            {slidesError}
          </div>
        )}

        {/* Per-Subject Progress Breakdown */}
        <section className="rounded-3xl bg-white border-2 border-slate-200 p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            تقدم {activeChild.nickname} في الكتب العراقية الستة الرسمية
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {subjects.map((subj) => {
              const lessons = subj.units.flatMap((u) => u.lessons);
              const done = lessons.filter(
                (l) => (progressMap[l.id]?.masteryLevel || 0) >= 2
              ).length;
              const pct =
                lessons.length > 0 ? Math.round((done / lessons.length) * 100) : 0;

              return (
                <div
                  key={subj.id}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between font-extrabold text-sm">
                    <span>{subj.name}</span>
                    <span className="tabular-nums text-sky-700">
                      {done} / {lessons.length} دروس ({pct}%)
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: subj.accentHex,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Mastered Skills vs Skills Needing Gentle Review */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-3xl bg-white border-2 border-emerald-200 p-6 space-y-3">
            <h3 className="text-base font-extrabold text-emerald-900">
              ✅ المهارات التي أتقنها الطفل بثقة
            </h3>
            {analytics.masteredSkills.length === 0 ? (
              <p className="text-xs font-bold text-slate-500">
                ستظهر هنا المهارات المتقنة فور إتمام الطفل لأول درس واختبار قصير!
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {analytics.masteredSkills.map((sk) => (
                  <span
                    key={sk}
                    className="rounded-xl bg-emerald-50 border border-emerald-300 px-3 py-1.5 text-xs font-extrabold text-emerald-900"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-white border-2 border-amber-200 p-6 space-y-3">
            <h3 className="text-base font-extrabold text-amber-900">
              💡 مهارات يُنصح بمراجعتها بهدوء
            </h3>
            {analytics.reviewSkills.length === 0 ? (
              <p className="text-xs font-bold text-slate-500">
                لا توجد أخطاء متكررة مسجلة حالياً — أداء ممتاز!
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {analytics.reviewSkills.map((sk) => (
                  <span
                    key={sk}
                    className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-1.5 text-xs font-extrabold text-amber-950"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
