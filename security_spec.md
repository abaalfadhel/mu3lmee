# MADRASATI — Payload-First Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Default Deny**: Any path not explicitly matched is unconditionally denied (`allow read, write: if false`).
2. **Child Isolation**: A `ChildProfile` at `/children/{childId}` can only be read, queried (`list`), updated, or deleted by the authenticated parent whose `request.auth.uid == resource.data.parentId` (or a verified administrator). No parent can ever inspect another parent's child.
3. **Master Gate on Progress**: Every `/children/{childId}/progress/{lessonId}` document write/get verifies that `/children/{childId}` exists and `get(/children/{childId}).data.parentId == request.auth.uid`.
4. **PII Split Isolation**: Parent `email` and `parentPinCode` live exclusively in `/users/{userId}/private/{docId}` and are unreadable by anyone except `request.auth.uid == userId` or `isAdmin()`.
5. **No Self-Assigned Admin Role**: Regular users creating `/users/{userId}/public/profile` can only set `role == 'parent'`; only `isAdmin()` can assign `role == 'admin'` or write to `/admins/{adminId}` or curriculum collections.
6. **Strict Schema, Bounded Sizes & Server Timestamps**: Every string/list is bounded in length, shadow fields are rejected via `keys().hasOnly(...)`, `createdAt == request.time` on creation, and `updatedAt == request.time` on update with immutable ownership fields (`parentId`, `childId`, `createdAt`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Spoofed Parent ID on Child Create**: `{ parentId: "victim-uid", nickname: "Ali", ... }` sent by `attacker-uid` → `PERMISSION_DENIED`.
2. **Unverified Email Admin Spoof**: Token with `email: "abaalfadheln@gmail.com"` and `email_verified: false` writing to `/curriculumLessons/l1` → `PERMISSION_DENIED`.
3. **Cross-Parent Child Read (`get`)**: `attacker-uid` reading `/children/victim-child-1` → `PERMISSION_DENIED`.
4. **Unscoped Child Scrape (`list`)**: `attacker-uid` running unfiltered `collection(db, 'children')` without `where('parentId', '==', 'attacker-uid')` → `PERMISSION_DENIED`.
5. **Shadow Field Injection on Child Update**: Adding `{ isVip: true }` alongside valid fields on `/children/{childId}` → `PERMISSION_DENIED`.
6. **Privilege Escalation on Public Profile**: Regular user creating `/users/{uid}/public/profile` with `role: "admin"` → `PERMISSION_DENIED`.
7. **PII Leak Attempt**: Authenticated `attacker-uid` reading `/users/victim-uid/private/info` → `PERMISSION_DENIED`.
8. **Orphaned Progress Write**: Creating `/children/nonexistent-child/progress/qiraati-1` when parent `/children/nonexistent-child` does not exist → `PERMISSION_DENIED`.
9. **Ownership Hijack on Update**: Updating `parentId` on `/children/{childId}` from `uid1` to `uid2` → `PERMISSION_DENIED`.
10. **Forged Client Timestamp**: Creating `/children/{childId}` with `createdAt: Timestamp(2020, 1, 1)` instead of `serverTimestamp()` (`request.time`) → `PERMISSION_DENIED`.
11. **Denial-of-Wallet Oversized String/ID**: Creating `/children/{150_char_id}` or `nickname` with 5,000 characters → `PERMISSION_DENIED`.
12. **Draft Curriculum Scraping**: Non-admin user listing `/curriculumLessons` without `where('isPublished', '==', true)` → `PERMISSION_DENIED`.
