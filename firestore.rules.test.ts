/**
 * Payload-First Security TDD specification for Draconomicon 3D Firestore rules.
 * Mirrors the 12 adversarial cases documented in security_spec.md against
 * /users/{userId}, /users/{userId}/dragonNotes/{dragonId}, and
 * /users/{userId}/workspaceLinks/{linkId}.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; emailVerified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_SECURITY_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated read on dragonNotes',
    operation: 'get',
    path: '/users/alice/dragonNotes/red',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified email user attempting profile create',
    operation: 'create',
    path: '/users/alice',
    auth: { uid: 'alice', emailVerified: false },
    payload: { uid: 'alice', displayName: 'Alice' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-user profile read (PII isolation)',
    operation: 'get',
    path: '/users/alice',
    auth: { uid: 'bob', emailVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'User collection enumeration via list',
    operation: 'list',
    path: '/users',
    auth: { uid: 'alice', emailVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Owner UID spoofing on dragonNote create',
    operation: 'create',
    path: '/users/alice/dragonNotes/red',
    auth: { uid: 'alice', emailVerified: true },
    payload: {
      ownerId: 'bob',
      dragonId: 'red',
      campaignNotes: 'Spoofed owner',
      encounterStatus: 'unmet',
      isFavorite: false,
      lastMood: 'Neutral',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow field injection (isAdmin) on UserProfile',
    operation: 'create',
    path: '/users/alice',
    auth: { uid: 'alice', emailVerified: true },
    payload: { uid: 'alice', displayName: 'Alice', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Orphaned subcollection create without parent UserProfile',
    operation: 'create',
    path: '/users/orphanUser/dragonNotes/red',
    auth: { uid: 'orphanUser', emailVerified: true },
    payload: {
      ownerId: 'orphanUser',
      dragonId: 'red',
      campaignNotes: 'No parent profile',
      encounterStatus: 'unmet',
      isFavorite: false,
      lastMood: 'Neutral',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'ID poisoning with invalid characters',
    operation: 'create',
    path: '/users/alice/dragonNotes/invalid$id!',
    auth: { uid: 'alice', emailVerified: true },
    payload: {
      ownerId: 'alice',
      dragonId: 'invalid$id!',
      campaignNotes: 'Bad ID',
      encounterStatus: 'unmet',
      isFavorite: false,
      lastMood: 'Neutral',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Client-forged backdated createdAt timestamp',
    operation: 'create',
    path: '/users/alice/dragonNotes/red',
    auth: { uid: 'alice', emailVerified: true },
    payload: {
      ownerId: 'alice',
      dragonId: 'red',
      campaignNotes: 'Backdated',
      encounterStatus: 'unmet',
      isFavorite: false,
      lastMood: 'Neutral',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable createdAt/ownerId mutation on update',
    operation: 'update',
    path: '/users/alice/dragonNotes/red',
    auth: { uid: 'alice', emailVerified: true },
    payload: { ownerId: 'bob', campaignNotes: 'Tampered' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Value poisoning with invalid encounterStatus enum',
    operation: 'update',
    path: '/users/alice/dragonNotes/red',
    auth: { uid: 'alice', emailVerified: true },
    payload: { encounterStatus: 'godmode' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'JavaScript URL injection in WorkspaceLink webUrl',
    operation: 'create',
    path: '/users/alice/workspaceLinks/link1',
    auth: { uid: 'alice', emailVerified: true },
    payload: {
      ownerId: 'alice',
      dragonId: 'red',
      fileId: 'abc123',
      fileName: 'Evil Link',
      fileKind: 'doc',
      webUrl: 'javascript:alert(1)',
    },
    expected: 'PERMISSION_DENIED',
  },
];
