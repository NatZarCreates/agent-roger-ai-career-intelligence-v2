/**
 * Phase 0 Payload-First Security Rules Verification Spec
 * Validates the "Dirty Dozen" adversarial payloads against the Eight Pillars invariants
 * enforced by firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
  guardEnforced: string;
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Profile Read',
    operation: 'get',
    path: '/users/alice',
    auth: null,
    expectedOutcome: 'PERMISSION_DENIED',
    guardEnforced: 'isSignedIn() && isOwner(userId)',
  },
  {
    id: 2,
    name: 'Cross-User PII Read',
    operation: 'get',
    path: '/users/alice',
    auth: { uid: 'bob', email_verified: true },
    expectedOutcome: 'PERMISSION_DENIED',
    guardEnforced: 'isOwner(userId)',
  },
  {
    id: 3,
    name: 'Unverified Email Write',
    operation: 'create',
    path: '/users/alice',
    auth: { uid: 'alice', email_verified: false },
    payload: { uid: 'alice', displayName: 'Alice', email: 'alice@example.com' },
    expectedOutcome: 'PERMISSION_DENIED',
    guardEnforced: 'isVerifiedUser()',
  },
  {
    id: 4,
    name: 'Identity Spoofing on Create',
    operation: 'create',
    path: '/users/alice',
    auth: { uid: 'alice', email_verified: true },
    payload: { uid: 'bob', displayName: 'Alice', email: 'alice@example.com' },
    expectedOutcome: 'PERMISSION_DENIED',
    guardEnforced: 'data.uid == request.auth.uid',
  },
  {
    id: 5,
    name: 'Shadow / Ghost Field Injection (Privilege Escalation)',
    operation: 'create',
    path: '/users/alice',
    auth: { uid: 'alice', email_verified: true },
    payload: { uid: 'alice', displayName: 'Alice', email: 'alice@example.com', isAdmin: true },
    expectedOutcome: 'PERMISSION_DENIED',
    guardEnforced: 'data.keys().hasOnly([...])',
  },
  {
    id: 6,
    name: 'Path Variable ID Poisoning',
    operation: 'create',
    path: '/users/alice/resumes/' + 'x'.repeat(200) + '$$$',
    auth: { uid: 'alice', email_verified: true },
    payload: { ownerId: 'alice', title: 'Test', sourceType: 'built', targetRole: '', content: 'Resume' },
    expectedOutcome: 'PERMISSION_DENIED',
    guardEnforced: 'isValidId(resumeId)',
  },
  {
    id: 7,
    name: 'Client-Forged Timestamp Injection',
    operation: 'create',
    path: '/users/alice/resumes/res-1',
    auth: { uid: 'alice', email_verified: true },
    payload: { ownerId: 'alice', title: 'Test', sourceType: 'built', targetRole: '', content: 'Resume', createdAt: '1999-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
    guardEnforced: 'incoming().createdAt == request.time',
  },
  {
    id: 8,
    name: 'Immutable Owner & CreatedAt Tampering on Update',
    operation: 'update',
    path: '/users/alice/resumes/res-1',
    auth: { uid: 'alice', email_verified: true },
    payload: { ownerId: 'bob', createdAt: '2020-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
    guardEnforced: 'affectedKeys().hasOnly(...) && incoming().ownerId == existing().ownerId',
  },
  {
    id: 9,
    name: 'Value Poisoning on Allowed Key',
    operation: 'update',
    path: '/users/alice',
    auth: { uid: 'alice', email_verified: true },
    payload: { careerStage: 'super_ceo_hack', displayName: 'A'.repeat(300) },
    expectedOutcome: 'PERMISSION_DENIED',
    guardEnforced: 'isValidUserProfile(incoming())',
  },
  {
    id: 10,
    name: 'Array Exhaustion & Element Type Poisoning',
    operation: 'update',
    path: '/users/alice',
    auth: { uid: 'alice', email_verified: true },
    payload: { interestedFields: Array.from({ length: 20 }, (_, i) => `Field ${i}`) },
    expectedOutcome: 'PERMISSION_DENIED',
    guardEnforced: 'isValidStringList(data.interestedFields, 15)',
  },
  {
    id: 11,
    name: 'Orphaned Subcollection Write Without Parent Profile',
    operation: 'create',
    path: '/users/ghost/discoveries/disc-1',
    auth: { uid: 'ghost', email_verified: true },
    payload: { ownerId: 'ghost', headline: 'Engineer', experienceLevel: 'Mid', selectedFields: [], profileData: {} },
    expectedOutcome: 'PERMISSION_DENIED',
    guardEnforced: 'parentUserExists(userId)',
  },
  {
    id: 12,
    name: 'Cross-User List Query Scraping',
    operation: 'list',
    path: '/users/alice/audits',
    auth: { uid: 'bob', email_verified: true },
    expectedOutcome: 'PERMISSION_DENIED',
    guardEnforced: 'isOwner(userId) && resource.data.ownerId == request.auth.uid',
  },
];
