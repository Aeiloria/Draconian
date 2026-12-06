import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

export type EncounterStatus = 'unmet' | 'parleyed' | 'allied' | 'hostile' | 'defeated';
export type WorkspaceFileKind = 'drive' | 'sheet' | 'doc';

export interface DragonNoteRecord {
  ownerId: string;
  dragonId: string;
  campaignNotes: string;
  encounterStatus: EncounterStatus;
  isFavorite: boolean;
  lastMood: string;
}

export interface WorkspaceLinkRecord {
  id: string;
  ownerId: string;
  dragonId: string;
  fileId: string;
  fileName: string;
  fileKind: WorkspaceFileKind;
  webUrl: string;
}

// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_LIMITS = {
  DISPLAY_NAME_MAX: 120,
  DRAGON_ID_MAX: 40,
  CAMPAIGN_NOTES_MAX: 4000,
  LAST_MOOD_MAX: 32,
  FILE_ID_MAX: 160,
  FILE_NAME_MAX: 200,
  WEB_URL_MAX: 500,
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  DRAGON_ID_REGEX: /^[a-z0-9-]+$/,
  GOOGLE_WORKSPACE_URL_REGEX: /^https:\/\/(docs|drive)\.google\.com\/.*$/,
} as const;

const VALID_STATUSES: ReadonlySet<EncounterStatus> = new Set([
  'unmet',
  'parleyed',
  'allied',
  'hostile',
  'defeated',
]);

const VALID_FILE_KINDS: ReadonlySet<WorkspaceFileKind> = new Set(['drive', 'sheet', 'doc']);

export function isSafeGoogleWorkspaceUrl(url: string): boolean {
  return (
    url.length >= 1 &&
    url.length <= BLUEPRINT_LIMITS.WEB_URL_MAX &&
    BLUEPRINT_LIMITS.GOOGLE_WORKSPACE_URL_REGEX.test(url)
  );
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const safeDisplayName = (user.displayName || 'Dungeon Master')
    .trim()
    .slice(0, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        displayName: safeDisplayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (snap.data().displayName !== safeDisplayName) {
      await updateDoc(ref, {
        displayName: safeDisplayName,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listDragonNotes(uid: string): Promise<Record<string, DragonNoteRecord>> {
  const path = `users/${uid}/dragonNotes`;
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    const out: Record<string, DragonNoteRecord> = {};
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      out[docSnap.id] = {
        ownerId: String(d.ownerId || uid),
        dragonId: String(d.dragonId || docSnap.id),
        campaignNotes: String(d.campaignNotes || ''),
        encounterStatus: VALID_STATUSES.has(d.encounterStatus as EncounterStatus)
          ? (d.encounterStatus as EncounterStatus)
          : 'unmet',
        isFavorite: Boolean(d.isFavorite),
        lastMood: String(d.lastMood || 'Neutral'),
      };
    });
    return out;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveDragonNote(
  user: User,
  dragonId: string,
  draft: {
    campaignNotes: string;
    encounterStatus: EncounterStatus;
    isFavorite: boolean;
    lastMood: string;
  },
): Promise<DragonNoteRecord> {
  if (
    !dragonId ||
    dragonId.length > BLUEPRINT_LIMITS.DRAGON_ID_MAX ||
    !BLUEPRINT_LIMITS.DRAGON_ID_REGEX.test(dragonId)
  ) {
    throw new Error('Invalid dragon identifier.');
  }

  await ensureUserProfile(user);

  const path = `users/${user.uid}/dragonNotes/${dragonId}`;
  const ref = doc(db, 'users', user.uid, 'dragonNotes', dragonId);

  const sanitized = {
    campaignNotes: draft.campaignNotes.slice(0, BLUEPRINT_LIMITS.CAMPAIGN_NOTES_MAX),
    encounterStatus: VALID_STATUSES.has(draft.encounterStatus) ? draft.encounterStatus : 'unmet',
    isFavorite: Boolean(draft.isFavorite),
    lastMood: (draft.lastMood || 'Neutral').slice(0, BLUEPRINT_LIMITS.LAST_MOOD_MAX),
  };

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        ownerId: user.uid,
        dragonId,
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    }
    return {
      ownerId: user.uid,
      dragonId,
      ...sanitized,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listWorkspaceLinks(uid: string): Promise<WorkspaceLinkRecord[]> {
  const path = `users/${uid}/workspaceLinks`;
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(50));
    const snap = await getDocs(q);
    const items: WorkspaceLinkRecord[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      const webUrl = String(d.webUrl || '');
      if (!isSafeGoogleWorkspaceUrl(webUrl)) return;
      items.push({
        id: docSnap.id,
        ownerId: String(d.ownerId || uid),
        dragonId: String(d.dragonId || 'red'),
        fileId: String(d.fileId || ''),
        fileName: String(d.fileName || 'Untitled'),
        fileKind: VALID_FILE_KINDS.has(d.fileKind as WorkspaceFileKind)
          ? (d.fileKind as WorkspaceFileKind)
          : 'drive',
        webUrl,
      });
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveWorkspaceLink(
  user: User,
  input: {
    dragonId: string;
    fileId: string;
    fileName: string;
    fileKind: WorkspaceFileKind;
    webUrl: string;
  },
): Promise<WorkspaceLinkRecord> {
  if (
    !BLUEPRINT_LIMITS.DRAGON_ID_REGEX.test(input.dragonId) ||
    !BLUEPRINT_LIMITS.ID_REGEX.test(input.fileId) ||
    !isSafeGoogleWorkspaceUrl(input.webUrl)
  ) {
    throw new Error('Invalid Google Workspace file reference.');
  }

  await ensureUserProfile(user);

  const linkId = `${input.dragonId}_${input.fileId}`.slice(0, 128);
  const path = `users/${user.uid}/workspaceLinks/${linkId}`;
  const ref = doc(db, 'users', user.uid, 'workspaceLinks', linkId);

  const safeName =
    input.fileName.trim().slice(0, BLUEPRINT_LIMITS.FILE_NAME_MAX) || 'Untitled File';
  const safeKind: WorkspaceFileKind = VALID_FILE_KINDS.has(input.fileKind)
    ? input.fileKind
    : 'drive';

  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        ownerId: user.uid,
        dragonId: input.dragonId,
        fileId: input.fileId,
        fileName: safeName,
        fileKind: safeKind,
        webUrl: input.webUrl,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        dragonId: input.dragonId,
        fileName: safeName,
        fileKind: safeKind,
        webUrl: input.webUrl,
        updatedAt: serverTimestamp(),
      });
    }

    return {
      id: linkId,
      ownerId: user.uid,
      dragonId: input.dragonId,
      fileId: input.fileId,
      fileName: safeName,
      fileKind: safeKind,
      webUrl: input.webUrl,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteWorkspaceLink(uid: string, linkId: string): Promise<void> {
  if (!BLUEPRINT_LIMITS.ID_REGEX.test(linkId)) {
    throw new Error('Invalid link identifier.');
  }
  const path = `users/${uid}/workspaceLinks/${linkId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'workspaceLinks', linkId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
