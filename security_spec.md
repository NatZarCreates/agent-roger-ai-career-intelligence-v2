# Agent Roger 2.0 — Firestore Security Specification (Phase 0 TDD)

## 1. Core Data Invariants
1. **Strict Owner PII Isolation**: `/users/{userId}` holds user `email`, `displayName`, career preferences, and `activeResumeText`. Only the authenticated owner (`request.auth.uid == userId`) with a verified email (`request.auth.token.email_verified == true`) can read or write their profile. Zero blanket reads or cross-user access.
2. **Master Gate Parent Existence**: Subcollections (`/users/{userId}/discoveries/{discoveryId}`, `/users/{userId}/resumes/{resumeId}`, `/users/{userId}/audits/{auditId}`) require the parent `/users/{userId}` document to exist on single-document operations (`get`, `create`, `update`, `delete`), and enforce `resource.data.ownerId == request.auth.uid` on `list` queries without `get()`/`exists()` inside `allow list`.
3. **Immutable Ownership & Timestamps**: `uid` / `ownerId` and `createdAt` can never be altered after creation. All `createdAt` (on create) and `updatedAt` (on create and update) MUST equal `request.time`.
4. **Strict Key Allowlists & Volumetric Boundaries**: Every write validates exact required and allowed keys (`hasAll` + `hasOnly`), type safety, string `.size()` limits (matching `firebase-blueprint.json`), enum membership, bounded array lengths (`<= 15`), and ID regex `^[a-zA-Z0-9_\-]+$` (`<= 128` chars).

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unauthenticated Profile Read**: `GET /users/alice` with `auth == null`.
2. **Cross-User PII Read**: `GET /users/alice` authenticated as `bob`.
3. **Unverified Email Write**: `CREATE /users/alice` with `email_verified: false`.
4. **Identity Spoofing on Create**: `CREATE /users/alice` by `alice` setting `uid: "bob"`.
5. **Shadow / Ghost Field Injection**: `CREATE /users/alice` including undocumented `isAdmin: true` or `role: "superadmin"`.
6. **ID Poisoning Attack**: `CREATE /users/alice/resumes/<200-char-invalid-id!@#>` violating `isValidId()`.
7. **Timestamp Forgery**: `CREATE /users/alice/resumes/res1` supplying client-forged `createdAt` != `request.time`.
8. **Immutable Owner Tampering on Update**: `UPDATE /users/alice/resumes/res1` attempting to change `ownerId` or `createdAt`.
9. **Value Poisoning on Allowed Key**: `UPDATE /users/alice` setting `careerStage: "invalid_tier"` or `displayName: <500-char string>`.
10. **Array Exhaustion Attack**: `UPDATE /users/alice` setting `interestedFields` to an array of 20 items (`> 15`) or non-string first element (`[12345]`).
11. **Orphaned Subcollection Write**: `CREATE /users/ghost/discoveries/disc1` when parent `/users/ghost` does not exist.
12. **Unauthorized List Scraping**: `LIST /users/alice/audits` authenticated as `bob`.
