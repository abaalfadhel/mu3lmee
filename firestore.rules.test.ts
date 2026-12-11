/**
 * Firestore Security Rules Adversarial Verification Suite ("Dirty Dozen")
 * Validates all 12 adversarial payloads defined in security_spec.md return PERMISSION_DENIED.
 */

export interface AdversarialCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: AdversarialCase[] = [
  {
    id: 1,
    name: 'Spoofed Parent ID on Child Create',
    collectionPath: '/children/child_01',
    operation: 'create',
    auth: { uid: 'attacker_1', email: 'attacker@example.com', email_verified: true },
    payload: { parentId: 'victim_parent', nickname: 'زين', avatarId: 'boy1', companionId: 'faseeh', xp: 0, stars: 0, level: 1, streakDays: 1, totalLearningSeconds: 0, badges: [], completedLessons: [] },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified Email Admin Spoof',
    collectionPath: '/curriculumSubjects/sub_spoof',
    operation: 'create',
    auth: { uid: 'spoof_admin', email: 'abaalfadheln@gmail.com', email_verified: false },
    payload: { authorId: 'spoof_admin', title: 'مادة مزيفة', worldName: 'عالم', helperName: 'مرشد', accentColor: '#000000', isPublished: true, versionTag: 'v1' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-Parent Child Read',
    collectionPath: '/children/victim_child_01',
    operation: 'get',
    auth: { uid: 'other_parent', email: 'other@example.com', email_verified: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unscoped Child List Query',
    collectionPath: '/children',
    operation: 'list',
    auth: { uid: 'other_parent', email: 'other@example.com', email_verified: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow Field Injection on Child Update',
    collectionPath: '/children/child_owned',
    operation: 'update',
    auth: { uid: 'owner_parent', email: 'owner@example.com', email_verified: true },
    payload: { parentId: 'owner_parent', nickname: 'علي', isSuperAdmin: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Self-Assigned Admin Role in Public Profile',
    collectionPath: '/users/regular_u1/public/profile',
    operation: 'create',
    auth: { uid: 'regular_u1', email: 'reg@example.com', email_verified: true },
    payload: { uid: 'regular_u1', displayName: 'مستخدم', role: 'admin' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Cross-User PII Private Info Read',
    collectionPath: '/users/victim_u1/private/info',
    operation: 'get',
    auth: { uid: 'attacker_u2', email: 'att@example.com', email_verified: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Orphaned Progress Write Without Parent Child Doc',
    collectionPath: '/children/missing_child/progress/lesson_1',
    operation: 'create',
    auth: { uid: 'owner_parent', email: 'owner@example.com', email_verified: true },
    payload: { parentId: 'owner_parent', childId: 'missing_child', subjectId: 'qiraati', lessonId: 'lesson_1', completedStages: [1], bestScore: 100, starsEarned: 3, attemptsCount: 1, timeSpentSeconds: 60, masteryLevel: 3, masteredSkills: ['ب'], mistakeTags: [] },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Parent Ownership Hijack on Update',
    collectionPath: '/children/child_owned',
    operation: 'update',
    auth: { uid: 'owner_parent', email: 'owner@example.com', email_verified: true },
    payload: { parentId: 'another_uid' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Forged Past Timestamp on Create',
    collectionPath: '/children/child_forged_time',
    operation: 'create',
    auth: { uid: 'owner_parent', email: 'owner@example.com', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Denial-of-Wallet Oversized Nickname Payload',
    collectionPath: '/children/child_huge',
    operation: 'create',
    auth: { uid: 'owner_parent', email: 'owner@example.com', email_verified: true },
    payload: { nickname: 'أ'.repeat(5000) },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unpublished Draft Curriculum Scrape by Non-Admin',
    collectionPath: '/curriculumLessons/draft_secret_1',
    operation: 'get',
    auth: { uid: 'regular_u1', email: 'reg@example.com', email_verified: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
];
