import { openDB, type IDBPDatabase } from 'idb';
import {
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  collection,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import type {
  ChildProfile,
  LessonProgress,
  Lesson,
  SubjectWorld,
  CurriculumVersionSnapshot,
} from '../types/curriculum';

const DB_NAME = 'madrasati_offline_db';
const DB_VERSION = 1;

interface SyncQueueItem {
  idempotencyKey: string;
  entityType: 'child' | 'progress';
  entityId: string;
  childId?: string;
  payload: Record<string, unknown>;
  queuedAtIso: string;
}

let dbPromise: Promise<IDBPDatabase> | null = null;

function getLocalDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(database) {
        if (!database.objectStoreNames.contains('children')) {
          database.createObjectStore('children', { keyPath: 'id' });
        }
        if (!database.objectStoreNames.contains('progress')) {
          database.createObjectStore('progress', { keyPath: 'id' });
        }
        if (!database.objectStoreNames.contains('bookmarks')) {
          database.createObjectStore('bookmarks', { keyPath: 'id' });
        }
        if (!database.objectStoreNames.contains('downloadedLessons')) {
          database.createObjectStore('downloadedLessons', { keyPath: 'id' });
        }
        if (!database.objectStoreNames.contains('ttsCache')) {
          database.createObjectStore('ttsCache', { keyPath: 'key' });
        }
        if (!database.objectStoreNames.contains('customSubjects')) {
          database.createObjectStore('customSubjects', { keyPath: 'id' });
        }
        if (!database.objectStoreNames.contains('customLessons')) {
          database.createObjectStore('customLessons', { keyPath: 'id' });
        }
        if (!database.objectStoreNames.contains('curriculumVersions')) {
          database.createObjectStore('curriculumVersions', { keyPath: 'id' });
        }
        if (!database.objectStoreNames.contains('syncQueue')) {
          database.createObjectStore('syncQueue', { keyPath: 'idempotencyKey' });
        }
      },
    });
  }
  return dbPromise;
}

export async function getCachedTtsAudio(key: string): Promise<string | null> {
  const local = await getLocalDb();
  const row = await local.get('ttsCache', key);
  return row?.dataUrl ?? null;
}

export async function saveCachedTtsAudio(key: string, dataUrl: string): Promise<void> {
  const local = await getLocalDb();
  await local.put('ttsCache', { key, dataUrl, savedAt: Date.now() });
}

export async function saveBookBookmark(childId: string, subjectId: string, pdfPage: number): Promise<void> {
  const local = await getLocalDb();
  await local.put('bookmarks', {
    id: `${childId}_${subjectId}`,
    childId,
    subjectId,
    pdfPage,
    updatedAt: new Date().toISOString(),
  });
}

export async function getBookBookmark(childId: string, subjectId: string): Promise<number | null> {
  const local = await getLocalDb();
  const row = await local.get('bookmarks', `${childId}_${subjectId}`);
  return typeof row?.pdfPage === 'number' ? row.pdfPage : null;
}

export async function markLessonDownloadedOffline(lesson: Lesson): Promise<void> {
  const local = await getLocalDb();
  await local.put('downloadedLessons', {
    id: lesson.id,
    subjectId: lesson.subjectId,
    title: lesson.title,
    lesson,
    downloadedAtIso: new Date().toISOString(),
  });
}

export async function getDownloadedLessons(): Promise<Array<{ id: string; subjectId: string; title: string; downloadedAtIso: string }>> {
  const local = await getLocalDb();
  return local.getAll('downloadedLessons');
}

export async function loadLocalChildren(): Promise<ChildProfile[]> {
  const local = await getLocalDb();
  const list = (await local.getAll('children')) as ChildProfile[];
  if (list.length > 0) return list;

  const now = new Date().toISOString();
  const starterChild: ChildProfile = {
    id: 'local_hero_1',
    parentId: auth.currentUser?.uid || 'local_family',
    nickname: 'بطل مدرستي',
    avatarId: 'explorer_boy',
    companionId: 'faseeh',
    xp: 40,
    stars: 3,
    level: 1,
    streakDays: 1,
    totalLearningSeconds: 0,
    lastSubjectId: 'qiraati',
    lastLessonId: 'qiraati-u1-ba',
    lastBookPage: 14,
    badges: ['welcome_explorer'],
    completedLessons: [],
    completedDailyChallenges: [],
    createdAtIso: now,
    updatedAtIso: now,
  };
  await local.put('children', starterChild);
  return [starterChild];
}

export async function saveChildProfileOfflineFirst(child: ChildProfile): Promise<void> {
  const local = await getLocalDb();
  const sanitized: ChildProfile = {
    ...child,
    nickname: child.nickname.trim().slice(0, 40) || 'بطل مدرستي',
    badges: child.badges.slice(0, 50),
    completedLessons: child.completedLessons.slice(0, 250),
    updatedAtIso: new Date().toISOString(),
  };
  await local.put('children', sanitized);

  if (auth.currentUser) {
    const queueItem: SyncQueueItem = {
      idempotencyKey: `child_${sanitized.id}`,
      entityType: 'child',
      entityId: sanitized.id,
      payload: { ...sanitized, parentId: auth.currentUser.uid },
      queuedAtIso: sanitized.updatedAtIso,
    };
    await local.put('syncQueue', queueItem);
    if (navigator.onLine) {
      await flushOfflineSyncQueue();
    }
  }
}

export async function loadChildProgressMap(childId: string): Promise<Record<string, LessonProgress>> {
  const local = await getLocalDb();
  const all = (await local.getAll('progress')) as LessonProgress[];
  const map: Record<string, LessonProgress> = {};
  for (const item of all) {
    if (item.childId === childId) {
      map[item.lessonId] = item;
    }
  }
  return map;
}

export async function saveLessonProgressOfflineFirst(progress: LessonProgress): Promise<void> {
  const local = await getLocalDb();
  const existing = (await local.get('progress', progress.id)) as LessonProgress | undefined;

  const mergedStages = Array.from(
    new Set([...(existing?.completedStages || []), ...progress.completedStages])
  )
    .filter((s) => s >= 1 && s <= 7)
    .sort((a, b) => a - b);

  const mergedSkills = Array.from(
    new Set([...(existing?.masteredSkills || []), ...progress.masteredSkills])
  ).slice(0, 20);

  const mergedMistakes = Array.from(
    new Set([...progress.mistakeTags])
  ).slice(0, 20);

  const merged: LessonProgress = {
    ...progress,
    completedStages: mergedStages,
    bestScore: Math.max(existing?.bestScore || 0, progress.bestScore),
    starsEarned: Math.min(3, Math.max(existing?.starsEarned || 0, progress.starsEarned)),
    attemptsCount: Math.max((existing?.attemptsCount || 0) + 1, progress.attemptsCount),
    timeSpentSeconds: Math.max(existing?.timeSpentSeconds || 0, progress.timeSpentSeconds),
    masteryLevel: Math.min(3, Math.max(existing?.masteryLevel || 0, progress.masteryLevel)) as 0 | 1 | 2 | 3,
    masteredSkills: mergedSkills,
    mistakeTags: mergedMistakes,
    updatedAtIso: new Date().toISOString(),
  };

  await local.put('progress', merged);

  if (auth.currentUser) {
    const queueItem: SyncQueueItem = {
      idempotencyKey: `progress_${merged.childId}_${merged.lessonId}`,
      entityType: 'progress',
      entityId: merged.lessonId,
      childId: merged.childId,
      payload: { ...merged, parentId: auth.currentUser.uid },
      queuedAtIso: merged.updatedAtIso,
    };
    await local.put('syncQueue', queueItem);
    if (navigator.onLine) {
      await flushOfflineSyncQueue();
    }
  }
}

export async function deleteChildAccountAndData(childId: string): Promise<void> {
  const local = await getLocalDb();
  await local.delete('children', childId);

  const allProgress = (await local.getAll('progress')) as LessonProgress[];
  for (const p of allProgress) {
    if (p.childId === childId) {
      await local.delete('progress', p.id);
    }
  }

  if (auth.currentUser && navigator.onLine) {
    const progressPath = `children/${childId}/progress`;
    try {
      const q = query(
        collection(db, progressPath),
        where('parentId', '==', auth.currentUser.uid)
      );
      const snap = await getDocs(q);
      for (const docSnap of snap.docs) {
        await deleteDoc(doc(db, progressPath, docSnap.id));
      }
      await deleteDoc(doc(db, 'children', childId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `children/${childId}`);
    }
  }
}

export async function flushOfflineSyncQueue(): Promise<{ syncedCount: number }> {
  const user = auth.currentUser;
  if (!user || !navigator.onLine) return { syncedCount: 0 };

  const local = await getLocalDb();
  const queue = (await local.getAll('syncQueue')) as SyncQueueItem[];
  let syncedCount = 0;

  const sorted = [...queue].sort((a, b) =>
    a.entityType === 'child' && b.entityType !== 'child' ? -1 : 1
  );

  for (const item of sorted) {
    if (item.entityType === 'child') {
      const c = item.payload as unknown as ChildProfile;
      const path = `children/${c.id}`;
      try {
        const ref = doc(db, 'children', c.id);
        const snap = await getDoc(ref);
        const firestorePayload: Record<string, unknown> = {
          parentId: user.uid,
          nickname: String(c.nickname).slice(0, 40),
          avatarId: String(c.avatarId).slice(0, 32),
          companionId: String(c.companionId || 'faseeh').slice(0, 32),
          xp: Math.max(0, Number(c.xp) || 0),
          stars: Math.max(0, Number(c.stars) || 0),
          level: Math.max(1, Number(c.level) || 1),
          streakDays: Math.max(0, Number(c.streakDays) || 1),
          totalLearningSeconds: Math.max(0, Number(c.totalLearningSeconds) || 0),
          badges: (c.badges || []).slice(0, 50),
          completedLessons: (c.completedLessons || []).slice(0, 250),
          updatedAt: serverTimestamp(),
        };
        if (c.lastSubjectId) firestorePayload.lastSubjectId = String(c.lastSubjectId).slice(0, 64);
        if (c.lastLessonId) firestorePayload.lastLessonId = String(c.lastLessonId).slice(0, 128);
        if (typeof c.lastBookPage === 'number') firestorePayload.lastBookPage = c.lastBookPage;

        if (!snap.exists()) {
          firestorePayload.createdAt = serverTimestamp();
          await setDoc(ref, firestorePayload);
        } else {
          firestorePayload.createdAt = snap.data().createdAt;
          await setDoc(ref, firestorePayload);
        }
        await local.delete('syncQueue', item.idempotencyKey);
        syncedCount++;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    } else if (item.entityType === 'progress' && item.childId) {
      const p = item.payload as unknown as LessonProgress;
      const path = `children/${item.childId}/progress/${p.lessonId}`;
      try {
        const ref = doc(db, 'children', item.childId, 'progress', p.lessonId);
        const snap = await getDoc(ref);
        const firestorePayload: Record<string, unknown> = {
          parentId: user.uid,
          childId: item.childId,
          subjectId: String(p.subjectId).slice(0, 64),
          lessonId: String(p.lessonId).slice(0, 128),
          completedStages: (p.completedStages || []).slice(0, 7),
          bestScore: Math.min(100, Math.max(0, Number(p.bestScore) || 0)),
          starsEarned: Math.min(3, Math.max(0, Number(p.starsEarned) || 0)),
          attemptsCount: Math.max(1, Number(p.attemptsCount) || 1),
          timeSpentSeconds: Math.max(0, Number(p.timeSpentSeconds) || 0),
          masteryLevel: Math.min(3, Math.max(0, Number(p.masteryLevel) || 0)),
          masteredSkills: (p.masteredSkills || []).slice(0, 20),
          mistakeTags: (p.mistakeTags || []).slice(0, 20),
          updatedAt: serverTimestamp(),
        };

        if (!snap.exists()) {
          firestorePayload.createdAt = serverTimestamp();
          await setDoc(ref, firestorePayload);
        } else {
          firestorePayload.createdAt = snap.data().createdAt;
          await setDoc(ref, firestorePayload);
        }
        await local.delete('syncQueue', item.idempotencyKey);
        syncedCount++;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
  }

  return { syncedCount };
}

export async function pullParentChildrenFromCloud(): Promise<ChildProfile[]> {
  const user = auth.currentUser;
  if (!user || !navigator.onLine) {
    return loadLocalChildren();
  }

  const local = await getLocalDb();
  try {
    const q = query(collection(db, 'children'), where('parentId', '==', user.uid));
    const snap = await getDocs(q);
    for (const d of snap.docs) {
      const data = d.data();
      const profile: ChildProfile = {
        id: d.id,
        parentId: data.parentId,
        nickname: data.nickname,
        avatarId: data.avatarId || 'explorer_boy',
        companionId: data.companionId || 'faseeh',
        xp: data.xp || 0,
        stars: data.stars || 0,
        level: data.level || 1,
        streakDays: data.streakDays || 1,
        totalLearningSeconds: data.totalLearningSeconds || 0,
        lastSubjectId: data.lastSubjectId,
        lastLessonId: data.lastLessonId,
        lastBookPage: data.lastBookPage,
        badges: data.badges || [],
        completedLessons: data.completedLessons || [],
        createdAtIso: new Date().toISOString(),
        updatedAtIso: new Date().toISOString(),
      };
      await local.put('children', profile);

      const pq = query(
        collection(db, 'children', d.id, 'progress'),
        where('parentId', '==', user.uid)
      );
      const pSnap = await getDocs(pq);
      for (const pd of pSnap.docs) {
        const pData = pd.data();
        const prog: LessonProgress = {
          id: `${d.id}_${pd.id}`,
          parentId: pData.parentId,
          childId: d.id,
          subjectId: pData.subjectId,
          lessonId: pd.id,
          completedStages: pData.completedStages || [],
          bestScore: pData.bestScore || 0,
          starsEarned: pData.starsEarned || 0,
          attemptsCount: pData.attemptsCount || 1,
          timeSpentSeconds: pData.timeSpentSeconds || 0,
          masteryLevel: pData.masteryLevel || 0,
          masteredSkills: pData.masteredSkills || [],
          mistakeTags: pData.mistakeTags || [],
          updatedAtIso: new Date().toISOString(),
        };
        await local.put('progress', prog);
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'children');
  }

  return loadLocalChildren();
}

export async function saveCustomLesson(lesson: Lesson): Promise<void> {
  const local = await getLocalDb();
  await local.put('customLessons', lesson);

  if (auth.currentUser && navigator.onLine) {
    try {
      const ref = doc(db, 'curriculumLessons', lesson.id);
      const snap = await getDoc(ref);
      const docData: Record<string, unknown> = {
        authorId: auth.currentUser.uid,
        subjectId: lesson.subjectId.slice(0, 64),
        unitId: lesson.unitId.slice(0, 64),
        title: lesson.title.slice(0, 160),
        summary: (lesson.explanation.paragraphs.join(' ') || lesson.subtitle).slice(0, 1500),
        pdfPage: lesson.pdfPage || 1,
        bookPage: lesson.bookPage || 1,
        gameType: lesson.game.type,
        isPublished: lesson.isPublished !== false,
        versionTag: lesson.versionTag || '2026.1',
        updatedAt: serverTimestamp(),
      };
      if (!snap.exists()) {
        docData.createdAt = serverTimestamp();
      } else {
        docData.createdAt = snap.data().createdAt;
      }
      await setDoc(ref, docData);
    } catch {
      // Stored locally for offline or non-admin preview
    }
  }
}

export async function getCustomLessons(): Promise<Lesson[]> {
  const local = await getLocalDb();
  return local.getAll('customLessons');
}

export async function deleteCustomLesson(lessonId: string): Promise<void> {
  const local = await getLocalDb();
  await local.delete('customLessons', lessonId);
  if (auth.currentUser && navigator.onLine) {
    try {
      await deleteDoc(doc(db, 'curriculumLessons', lessonId));
    } catch {
      // Ignore if local-only
    }
  }
}

export async function saveCustomSubject(subject: SubjectWorld): Promise<void> {
  const local = await getLocalDb();
  await local.put('customSubjects', subject);
  if (auth.currentUser && navigator.onLine) {
    try {
      const ref = doc(db, 'curriculumSubjects', subject.id);
      const snap = await getDoc(ref);
      const docData: Record<string, unknown> = {
        authorId: auth.currentUser.uid,
        title: subject.name.slice(0, 100),
        worldName: subject.worldName.slice(0, 100),
        helperName: subject.helperCharacter.name.slice(0, 80),
        accentColor: subject.accentHex.slice(0, 16),
        isPublished: subject.isPublished,
        versionTag: subject.versionTag || '2026.1',
        updatedAt: serverTimestamp(),
      };
      if (!snap.exists()) {
        docData.createdAt = serverTimestamp();
      } else {
        docData.createdAt = snap.data().createdAt;
      }
      await setDoc(ref, docData);
    } catch {
      // Stored locally
    }
  }
}

export async function getCustomSubjects(): Promise<SubjectWorld[]> {
  const local = await getLocalDb();
  return local.getAll('customSubjects');
}

export async function deleteCustomSubject(subjectId: string): Promise<void> {
  const local = await getLocalDb();
  await local.delete('customSubjects', subjectId);
  if (auth.currentUser && navigator.onLine) {
    try {
      await deleteDoc(doc(db, 'curriculumSubjects', subjectId));
    } catch {
      // Ignore if local-only
    }
  }
}

export async function saveCurriculumVersion(snapshot: CurriculumVersionSnapshot): Promise<void> {
  const local = await getLocalDb();
  await local.put('curriculumVersions', snapshot);
}

export async function getCurriculumVersions(): Promise<CurriculumVersionSnapshot[]> {
  const local = await getLocalDb();
  return local.getAll('curriculumVersions');
}
