import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  Bookmark,
  Check,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  HardDrive,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DRAGONS, type DragonSpec } from '../data/dragons';
import type { DragonMood } from '../data/dragonInteractions';
import {
  BLUEPRINT_LIMITS,
  deleteWorkspaceLink,
  isSafeGoogleWorkspaceUrl,
  listDragonNotes,
  listWorkspaceLinks,
  saveDragonNote,
  saveWorkspaceLink,
  type DragonNoteRecord,
  type EncounterStatus,
  type WorkspaceFileKind,
  type WorkspaceLinkRecord,
} from '../lib/dragonCloudStore';
import {
  clearAccessToken,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from '../lib/firebase';
import {
  appendDragonRowToSheet,
  appendNotesToGoogleDoc,
  createBestiarySpreadsheet,
  createDragonDossierDoc,
  deleteDriveFile,
  getSpreadsheetMetadata,
  listDriveFiles,
  MIME_DOC,
  MIME_SHEET,
  readGoogleDoc,
  readSheetRange,
  WorkspaceAuthError,
  type DriveFileItem,
  type GoogleDocContent,
  type SheetMetadata,
  type SheetPreviewData,
} from '../lib/googleWorkspace';

interface WorkspaceTabProps {
  dragon: DragonSpec;
  currentMood: DragonMood;
}

type WorkspaceSubTab = 'notes' | 'drive' | 'sheets' | 'docs';

interface PendingConfirmation {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => Promise<void>;
}

const ENCOUNTER_STATUS_OPTIONS: { value: EncounterStatus; label: string }[] = [
  { value: 'unmet', label: 'Unmet' },
  { value: 'parleyed', label: 'Parleyed' },
  { value: 'allied', label: 'Allied' },
  { value: 'hostile', label: 'Hostile' },
  { value: 'defeated', label: 'Defeated' },
];

function GoogleSignInButton({
  onClick,
  loading,
  label = 'Sign in with Google',
}: {
  onClick: () => void;
  loading: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="inline-flex items-center justify-center gap-3 px-4 py-2.5 rounded-md bg-white hover:bg-[#f5f6f8] text-[#1f1f1f] text-sm font-medium border border-[#dadce0] shadow-sm transition-colors disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d4a559]"
    >
      <svg
        version="1.1"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        className="w-5 h-5 shrink-0 block"
        aria-hidden="true"
      >
        <path
          fill="#EA4335"
          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        />
        <path
          fill="#4285F4"
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        />
        <path
          fill="#FBBC05"
          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
        />
        <path
          fill="#34A853"
          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
        />
        <path fill="none" d="M0 0h48v48H0z" />
      </svg>
      <span>{loading ? 'Signing in...' : label}</span>
    </button>
  );
}

export function WorkspaceTab({ dragon, currentMood }: WorkspaceTabProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => getAccessToken());
  const [authReady, setAuthReady] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [subTab, setSubTab] = useState<WorkspaceSubTab>('notes');
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmation | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  // Cloud Firestore state (campaign notes + pinned links)
  const [notesMap, setNotesMap] = useState<Record<string, DragonNoteRecord>>({});
  const [workspaceLinks, setWorkspaceLinks] = useState<WorkspaceLinkRecord[]>([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [savingNote, setSavingNote] = useState(false);

  // Draft note fields for the currently selected dragon
  const [draftNotes, setDraftNotes] = useState('');
  const [draftStatus, setDraftStatus] = useState<EncounterStatus>('unmet');
  const [draftFavorite, setDraftFavorite] = useState(false);

  // Google Drive state
  const [driveFiles, setDriveFiles] = useState<DriveFileItem[]>([]);
  const [driveSearch, setDriveSearch] = useState('');
  const [driveFilter, setDriveFilter] = useState<'all' | 'sheets' | 'docs'>('all');
  const [driveLoading, setDriveLoading] = useState(false);

  // Google Sheets state
  const [selectedSheetMeta, setSelectedSheetMeta] = useState<SheetMetadata | null>(null);
  const [selectedTabTitle, setSelectedTabTitle] = useState<string>('');
  const [sheetPreview, setSheetPreview] = useState<SheetPreviewData | null>(null);
  const [sheetLoading, setSheetLoading] = useState(false);

  // Google Docs state
  const [selectedDoc, setSelectedDoc] = useState<GoogleDocContent | null>(null);
  const [docLoading, setDocLoading] = useState(false);

  useEffect(() => {
    const unsub = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setAuthReady(true);
      },
      () => {
        setUser(null);
        setToken(null);
        setAuthReady(true);
      },
    );
    return unsub;
  }, []);

  // Load Firestore cloud notes & pinned links once authenticated
  useEffect(() => {
    if (!authReady || !user) {
      setNotesMap({});
      setWorkspaceLinks([]);
      return;
    }

    let cancelled = false;
    setNotesLoading(true);
    Promise.all([listDragonNotes(user.uid), listWorkspaceLinks(user.uid)])
      .then(([notes, links]) => {
        if (cancelled) return;
        setNotesMap(notes);
        setWorkspaceLinks(links);
      })
      .catch((err) => {
        if (cancelled) return;
        setFeedback({
          kind: 'error',
          text: err instanceof Error ? err.message : 'Unable to load saved cloud notes.',
        });
      })
      .finally(() => {
        if (!cancelled) setNotesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Sync draft editor whenever dragon or stored notes change
  useEffect(() => {
    const existing = notesMap[dragon.id];
    setDraftNotes(existing?.campaignNotes || '');
    setDraftStatus(existing?.encounterStatus || 'unmet');
    setDraftFavorite(existing?.isFavorite || false);
  }, [dragon.id, notesMap]);

  const handleWorkspaceError = useCallback((err: unknown, fallback: string) => {
    if (err instanceof WorkspaceAuthError) {
      clearAccessToken();
      setToken(null);
      setFeedback({ kind: 'error', text: err.message });
      return;
    }
    setFeedback({
      kind: 'error',
      text: err instanceof Error ? err.message : fallback,
    });
  }, []);

  const handleSignIn = async () => {
    setIsLoggingIn(true);
    setFeedback(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setToken(result.accessToken);
      setFeedback({
        kind: 'success',
        text: 'Connected to Google Workspace and cloud campaign notes.',
      });
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Sign-in was canceled or failed.',
      });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setDriveFiles([]);
    setSelectedSheetMeta(null);
    setSheetPreview(null);
    setSelectedDoc(null);
    setFeedback(null);
  };

  const handleSaveCloudNote = async () => {
    if (!user) return;
    setSavingNote(true);
    setFeedback(null);
    try {
      const saved = await saveDragonNote(user, dragon.id, {
        campaignNotes: draftNotes,
        encounterStatus: draftStatus,
        isFavorite: draftFavorite,
        lastMood: currentMood,
      });
      setNotesMap((prev) => ({ ...prev, [dragon.id]: saved }));
      setFeedback({ kind: 'success', text: `Saved campaign notes for ${dragon.name}.` });
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to save campaign notes.',
      });
    } finally {
      setSavingNote(false);
    }
  };

  const fetchDriveList = useCallback(
    async (filterOverride?: 'all' | 'sheets' | 'docs') => {
      const activeToken = getAccessToken() || token;
      if (!activeToken) return;
      setDriveLoading(true);
      setFeedback(null);
      try {
        const files = await listDriveFiles(activeToken, {
          search: driveSearch,
          filter: filterOverride ?? driveFilter,
        });
        setDriveFiles(files);
      } catch (err) {
        handleWorkspaceError(err, 'Unable to load Google Drive files.');
      } finally {
        setDriveLoading(false);
      }
    },
    [driveFilter, driveSearch, handleWorkspaceError, token],
  );

  // Auto-load Drive files when opening Drive/Sheets/Docs tabs with a valid token
  useEffect(() => {
    if (!token) return;
    if (subTab === 'drive') {
      void fetchDriveList();
    } else if (subTab === 'sheets') {
      void fetchDriveList('sheets');
    } else if (subTab === 'docs') {
      void fetchDriveList('docs');
    }
  }, [subTab, token]); // eslint-disable-line react-hooks/exhaustive-deps

  const handlePinDriveFile = async (file: DriveFileItem) => {
    if (!user) return;
    const kind: WorkspaceFileKind =
      file.mimeType === MIME_SHEET ? 'sheet' : file.mimeType === MIME_DOC ? 'doc' : 'drive';
    const webUrl =
      file.webViewLink && isSafeGoogleWorkspaceUrl(file.webViewLink)
        ? file.webViewLink
        : kind === 'sheet'
          ? `https://docs.google.com/spreadsheets/d/${file.id}/edit`
          : kind === 'doc'
            ? `https://docs.google.com/document/d/${file.id}/edit`
            : `https://drive.google.com/file/d/${file.id}/view`;

    try {
      const saved = await saveWorkspaceLink(user, {
        dragonId: dragon.id,
        fileId: file.id,
        fileName: file.name,
        fileKind: kind,
        webUrl,
      });
      setWorkspaceLinks((prev) => [saved, ...prev.filter((l) => l.id !== saved.id)]);
      setFeedback({ kind: 'success', text: `Pinned "${file.name}" to ${dragon.name}.` });
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Unable to pin file link.',
      });
    }
  };

  const requestDeletePinnedLink = (link: WorkspaceLinkRecord) => {
    if (!user) return;
    setPendingConfirm({
      title: 'Remove Pinned Link?',
      description: `Remove the saved link to "${link.fileName}" from ${dragon.name}? The file itself in Google Drive will not be touched.`,
      confirmLabel: 'Remove Link',
      destructive: true,
      onConfirm: async () => {
        await deleteWorkspaceLink(user.uid, link.id);
        setWorkspaceLinks((prev) => prev.filter((item) => item.id !== link.id));
        setFeedback({ kind: 'success', text: `Removed pinned link "${link.fileName}".` });
      },
    });
  };

  const requestDeleteDriveFile = (file: DriveFileItem) => {
    const activeToken = getAccessToken() || token;
    if (!activeToken) return;
    setPendingConfirm({
      title: 'Delete File from Google Drive?',
      description: `Permanently delete "${file.name}" from your Google Drive? This cannot be undone.`,
      confirmLabel: 'Delete File',
      destructive: true,
      onConfirm: async () => {
        await deleteDriveFile(activeToken, file.id);
        setDriveFiles((prev) => prev.filter((f) => f.id !== file.id));
        if (selectedSheetMeta?.spreadsheetId === file.id) {
          setSelectedSheetMeta(null);
          setSheetPreview(null);
        }
        if (selectedDoc?.documentId === file.id) {
          setSelectedDoc(null);
        }
        setFeedback({ kind: 'success', text: `Deleted "${file.name}" from Google Drive.` });
      },
    });
  };

  const handleInspectSheet = async (spreadsheetId: string) => {
    const activeToken = getAccessToken() || token;
    if (!activeToken) return;
    setSubTab('sheets');
    setSheetLoading(true);
    setFeedback(null);
    try {
      const meta = await getSpreadsheetMetadata(activeToken, spreadsheetId);
      setSelectedSheetMeta(meta);
      const firstTab = meta.sheetTitles[0] || '';
      setSelectedTabTitle(firstTab);
      if (firstTab) {
        const preview = await readSheetRange(activeToken, spreadsheetId, firstTab);
        setSheetPreview(preview);
      } else {
        setSheetPreview(null);
      }
    } catch (err) {
      handleWorkspaceError(err, 'Unable to read Google Sheet.');
    } finally {
      setSheetLoading(false);
    }
  };

  const handleSelectSheetTab = async (tabTitle: string) => {
    const activeToken = getAccessToken() || token;
    if (!activeToken || !selectedSheetMeta) return;
    setSelectedTabTitle(tabTitle);
    setSheetLoading(true);
    try {
      const preview = await readSheetRange(activeToken, selectedSheetMeta.spreadsheetId, tabTitle);
      setSheetPreview(preview);
    } catch (err) {
      handleWorkspaceError(err, 'Unable to load sheet tab.');
    } finally {
      setSheetLoading(false);
    }
  };

  const requestCreateBestiarySheet = () => {
    const activeToken = getAccessToken() || token;
    if (!activeToken) return;
    const sheetTitle = 'Draconomicon 3D — 18 Dragon Bestiary';
    setPendingConfirm({
      title: 'Create Google Sheet in Drive?',
      description: `Create a new Google Sheet named "${sheetTitle}" containing all 18 dragons' stats, lairs, and signature powers?`,
      confirmLabel: 'Create Sheet',
      onConfirm: async () => {
        const created = await createBestiarySpreadsheet(activeToken, sheetTitle, DRAGONS);
        setSelectedSheetMeta(created);
        setSelectedTabTitle(created.sheetTitles[0] || 'Dragon Roster');
        const preview = await readSheetRange(
          activeToken,
          created.spreadsheetId,
          created.sheetTitles[0] || 'Dragon Roster',
        );
        setSheetPreview(preview);
        if (user && isSafeGoogleWorkspaceUrl(created.spreadsheetUrl)) {
          const saved = await saveWorkspaceLink(user, {
            dragonId: dragon.id,
            fileId: created.spreadsheetId,
            fileName: created.title,
            fileKind: 'sheet',
            webUrl: created.spreadsheetUrl,
          });
          setWorkspaceLinks((prev) => [saved, ...prev.filter((l) => l.id !== saved.id)]);
        }
        setFeedback({ kind: 'success', text: `Created "${created.title}" in Google Sheets.` });
      },
    });
  };

  const requestAppendDragonRow = () => {
    const activeToken = getAccessToken() || token;
    if (!activeToken || !selectedSheetMeta || !selectedTabTitle) return;
    setPendingConfirm({
      title: 'Append Row to Google Sheet?',
      description: `Append a new row for ${dragon.name} (CR ${dragon.challengeRating}, status: ${draftStatus}) to tab "${selectedTabTitle}" in "${selectedSheetMeta.title}"?`,
      confirmLabel: 'Append Row',
      onConfirm: async () => {
        await appendDragonRowToSheet(
          activeToken,
          selectedSheetMeta.spreadsheetId,
          selectedTabTitle,
          dragon,
          draftStatus,
          draftNotes,
        );
        const refreshed = await readSheetRange(
          activeToken,
          selectedSheetMeta.spreadsheetId,
          selectedTabTitle,
        );
        setSheetPreview(refreshed);
        setFeedback({
          kind: 'success',
          text: `Appended ${dragon.name} to "${selectedTabTitle}".`,
        });
      },
    });
  };

  const handleInspectDoc = async (documentId: string) => {
    const activeToken = getAccessToken() || token;
    if (!activeToken) return;
    setSubTab('docs');
    setDocLoading(true);
    setFeedback(null);
    try {
      const content = await readGoogleDoc(activeToken, documentId);
      setSelectedDoc(content);
    } catch (err) {
      handleWorkspaceError(err, 'Unable to read Google Doc.');
    } finally {
      setDocLoading(false);
    }
  };

  const requestCreateDragonDoc = () => {
    const activeToken = getAccessToken() || token;
    if (!activeToken) return;
    setPendingConfirm({
      title: 'Create Campaign Dossier in Google Docs?',
      description: `Create a new Google Doc titled "${dragon.name} — Campaign Dossier" containing stats, lore, lair actions, Do/Don't field guide, and your notes?`,
      confirmLabel: 'Create Doc',
      onConfirm: async () => {
        const created = await createDragonDossierDoc(activeToken, dragon, draftStatus, draftNotes);
        const docContent = await readGoogleDoc(activeToken, created.documentId);
        setSelectedDoc(docContent);
        if (user && isSafeGoogleWorkspaceUrl(created.webUrl)) {
          const saved = await saveWorkspaceLink(user, {
            dragonId: dragon.id,
            fileId: created.documentId,
            fileName: created.title,
            fileKind: 'doc',
            webUrl: created.webUrl,
          });
          setWorkspaceLinks((prev) => [saved, ...prev.filter((l) => l.id !== saved.id)]);
        }
        setFeedback({ kind: 'success', text: `Created "${created.title}" in Google Docs.` });
      },
    });
  };

  const requestAppendToDoc = () => {
    const activeToken = getAccessToken() || token;
    if (!activeToken || !selectedDoc) return;
    setPendingConfirm({
      title: 'Append Notes to Google Doc?',
      description: `Append a campaign entry for ${dragon.name} (status: ${draftStatus}) to the end of "${selectedDoc.title}"?`,
      confirmLabel: 'Append to Doc',
      onConfirm: async () => {
        const updated = await appendNotesToGoogleDoc(
          activeToken,
          selectedDoc.documentId,
          dragon,
          draftStatus,
          draftNotes,
        );
        setSelectedDoc(updated);
        setFeedback({ kind: 'success', text: `Appended ${dragon.name} notes to "${updated.title}".` });
      },
    });
  };

  const handleRunConfirmedAction = async () => {
    if (!pendingConfirm) return;
    setConfirmBusy(true);
    setFeedback(null);
    try {
      await pendingConfirm.onConfirm();
      setPendingConfirm(null);
    } catch (err) {
      setPendingConfirm(null);
      handleWorkspaceError(err, 'The requested Google Workspace action failed.');
    } finally {
      setConfirmBusy(false);
    }
  };

  const dragonLinks = useMemo(
    () => workspaceLinks.filter((l) => l.dragonId === dragon.id),
    [dragon.id, workspaceLinks],
  );

  const sheetFiles = useMemo(
    () => driveFiles.filter((f) => f.mimeType === MIME_SHEET),
    [driveFiles],
  );
  const docFiles = useMemo(
    () => driveFiles.filter((f) => f.mimeType === MIME_DOC),
    [driveFiles],
  );

  if (!authReady) {
    return (
      <div className="py-10 text-center text-xs text-[#9e9990]">Checking account session...</div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-5 pb-4">
        <div className="p-5 rounded-xl bg-[#161922] border border-white/10 space-y-4">
          <div className="space-y-1.5">
            <h3
              className="text-base font-bold text-[#e2b66c]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Google Workspace &amp; Cloud Campaign Sync
            </h3>
            <p className="text-[13px] leading-relaxed text-[#cfc9be]">
              Sign in with Google to save per-dragon campaign notes across sessions, browse Google
              Drive files, export dragon stat blocks to Google Sheets, and generate campaign
              dossiers in Google Docs.
            </p>
          </div>
          <div className="pt-1">
            <GoogleSignInButton onClick={handleSignIn} loading={isLoggingIn} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-6">
      {/* Account Summary Strip */}
      <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#161922] border border-white/10">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-[#f4efe4] truncate">
            {user.displayName || 'Signed In'}
          </div>
          <div className="text-[11px] text-[#9b978f] truncate">
            {token ? 'Google Drive, Sheets & Docs ready' : 'Cloud notes active · Connect Workspace for Drive/Sheets/Docs'}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {!token && (
            <button
              type="button"
              onClick={handleSignIn}
              disabled={isLoggingIn}
              className="px-2.5 py-1.5 text-[11px] font-semibold rounded-md bg-[#c89648] text-[#0c0e13] hover:bg-[#d8a95d] transition-colors whitespace-nowrap cursor-pointer"
            >
              {isLoggingIn ? 'Connecting...' : 'Reconnect Workspace'}
            </button>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-[#b5b0a6] hover:text-[#f4efe4] bg-[#1e222f] hover:bg-[#282d3d] rounded-md border border-white/10 transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-3 h-3" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Sub-Section Switcher */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[#161922] border border-white/8">
        {(
          [
            { id: 'notes', label: 'Cloud Notes', icon: Bookmark },
            { id: 'drive', label: 'Drive', icon: HardDrive },
            { id: 'sheets', label: 'Sheets', icon: FileSpreadsheet },
            { id: 'docs', label: 'Docs', icon: FileText },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`flex items-center justify-center gap-1.5 px-2 py-1.5 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                active ? 'bg-[#292e3d] text-[#f4efe4]' : 'text-[#9b978f] hover:text-[#ebe6dc]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Inline Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-start justify-between gap-3 px-3.5 py-2.5 rounded-lg border text-xs ${
            feedback.kind === 'success'
              ? 'bg-[#15241e] border-[#6ee7b7]/35 text-[#bbf7d0]'
              : 'bg-[#29161b] border-[#f87171]/40 text-[#fecaca]'
          }`}
        >
          <span className="leading-relaxed">{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="text-white/60 hover:text-white shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 1: CLOUD CAMPAIGN NOTES (FIRESTORE)                       */}
      {/* ================================================================= */}
      {subTab === 'notes' && (
        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-[#161922] border border-white/10 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-semibold text-[#e2b66c]">
                {dragon.name} — Campaign Record
              </h4>
              <button
                type="button"
                onClick={() => setDraftFavorite((prev) => !prev)}
                aria-pressed={draftFavorite}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  draftFavorite
                    ? 'bg-[#2a2417] border-[#d4a559]/60 text-[#f5d07a]'
                    : 'bg-[#1b1f2b] border-white/10 text-[#9e9990] hover:text-[#f4efe4]'
                }`}
              >
                <Star
                  className={`w-3 h-3 ${draftFavorite ? 'fill-[#f5d07a]' : ''}`}
                  aria-hidden="true"
                />
                <span>{draftFavorite ? 'Starred' : 'Star'}</span>
              </button>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="encounter-status" className="block text-[11px] text-[#9e9990]">
                Campaign Status
              </label>
              <select
                id="encounter-status"
                value={draftStatus}
                onChange={(e) => setDraftStatus(e.target.value as EncounterStatus)}
                className="w-full px-3 py-2 rounded-md bg-[#11141c] border border-white/12 text-xs text-[#f4efe4] focus:outline-none focus:border-[#d4a559]"
              >
                {ENCOUNTER_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-[#9e9990]">
                <label htmlFor="dragon-campaign-notes">Dungeon Master Notes</label>
                <span className="font-mono tabular-nums">
                  {draftNotes.length} / {BLUEPRINT_LIMITS.CAMPAIGN_NOTES_MAX}
                </span>
              </div>
              <textarea
                id="dragon-campaign-notes"
                rows={5}
                maxLength={BLUEPRINT_LIMITS.CAMPAIGN_NOTES_MAX}
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
                placeholder={`Record lair clues, faction deals, or party encounters with ${dragon.name}...`}
                className="w-full px-3 py-2 rounded-md bg-[#11141c] border border-white/12 text-xs leading-relaxed text-[#ece7dd] placeholder:text-[#6f6c66] focus:outline-none focus:border-[#d4a559] resize-y"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-[#8d8980]">
                {notesLoading ? 'Syncing cloud notes...' : `Current mood: ${currentMood}`}
              </span>
              <button
                type="button"
                onClick={handleSaveCloudNote}
                disabled={savingNote}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md bg-[#c89648] text-[#0c0e13] hover:bg-[#d8a95d] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{savingNote ? 'Saving...' : 'Save Notes'}</span>
              </button>
            </div>
          </div>

          {/* Pinned Google Workspace Links for this Dragon */}
          <div className="p-4 rounded-lg bg-[#161922] border border-white/10 space-y-3">
            <h4 className="text-xs font-semibold text-[#e2b66c]">
              Pinned Drive, Sheets &amp; Docs ({dragonLinks.length})
            </h4>
            {dragonLinks.length === 0 ? (
              <p className="text-xs text-[#9b978f]">
                No Google Workspace files pinned to {dragon.name} yet. Export a sheet/doc or pin a
                file from the Drive tab.
              </p>
            ) : (
              <div className="space-y-2">
                {dragonLinks.map((link) => (
                  <div
                    key={link.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-[#11141c] border border-white/8"
                  >
                    <div className="min-w-0 flex items-center gap-2">
                      {link.fileKind === 'sheet' ? (
                        <FileSpreadsheet className="w-3.5 h-3.5 text-[#6ee7b7] shrink-0" />
                      ) : link.fileKind === 'doc' ? (
                        <FileText className="w-3.5 h-3.5 text-[#93c5fd] shrink-0" />
                      ) : (
                        <FolderOpen className="w-3.5 h-3.5 text-[#e2b66c] shrink-0" />
                      )}
                      <span className="text-xs text-[#ebe6dc] truncate">{link.fileName}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {link.fileKind === 'sheet' && token && (
                        <button
                          type="button"
                          onClick={() => handleInspectSheet(link.fileId)}
                          className="px-2 py-1 text-[11px] text-[#d4a559] hover:text-[#f4efe4] bg-[#1a1e29] rounded cursor-pointer"
                        >
                          View
                        </button>
                      )}
                      {link.fileKind === 'doc' && token && (
                        <button
                          type="button"
                          onClick={() => handleInspectDoc(link.fileId)}
                          className="px-2 py-1 text-[11px] text-[#d4a559] hover:text-[#f4efe4] bg-[#1a1e29] rounded cursor-pointer"
                        >
                          Read
                        </button>
                      )}
                      {isSafeGoogleWorkspaceUrl(link.webUrl) && (
                        <a
                          href={link.webUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${link.fileName} in Google Workspace`}
                          className="p-1 text-[#9e9990] hover:text-[#f4efe4]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => requestDeletePinnedLink(link)}
                        aria-label={`Remove pinned link ${link.fileName}`}
                        className="p-1 text-[#9e9990] hover:text-[#fca5a5] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Workspace OAuth Gate for Drive / Sheets / Docs if token is not yet in memory */}
      {subTab !== 'notes' && !token && (
        <div className="p-5 rounded-xl bg-[#161922] border border-white/10 space-y-3">
          <p className="text-xs leading-relaxed text-[#cfc9be]">
            Your Google Workspace access token is stored strictly in memory for security. Sign in
            with Google to browse Drive, inspect Sheets, or edit Docs during this session.
          </p>
          <GoogleSignInButton
            onClick={handleSignIn}
            loading={isLoggingIn}
            label="Connect Google Workspace"
          />
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 2: GOOGLE DRIVE BROWSER                                   */}
      {/* ================================================================= */}
      {subTab === 'drive' && token && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                className="w-3.5 h-3.5 text-[#8d8980] absolute left-2.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={driveSearch}
                onChange={(e) => setDriveSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void fetchDriveList();
                }}
                placeholder="Search Google Drive files..."
                className="w-full pl-8 pr-3 py-1.5 rounded-md bg-[#11141c] border border-white/12 text-xs text-[#f4efe4] placeholder:text-[#736f68] focus:outline-none focus:border-[#d4a559]"
              />
            </div>
            <button
              type="button"
              onClick={() => void fetchDriveList()}
              disabled={driveLoading}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md bg-[#1d2230] hover:bg-[#272d40] text-[#f4efe4] border border-white/10 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${driveLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {(['all', 'sheets', 'docs'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setDriveFilter(f);
                  void fetchDriveList(f);
                }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer ${
                  driveFilter === f
                    ? 'bg-[#262b3a] border-[#c89648]/60 text-[#f4efe4]'
                    : 'bg-[#151822] border-white/8 text-[#9b978f] hover:text-[#e6e1d7]'
                }`}
              >
                {f === 'all' ? 'All Files' : f === 'sheets' ? 'Spreadsheets' : 'Docs'}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {driveLoading ? (
              <div className="py-6 text-center text-xs text-[#9b978f]">Loading Drive files...</div>
            ) : driveFiles.length === 0 ? (
              <div className="p-4 rounded-lg bg-[#161922] border border-white/8 text-xs text-[#9b978f]">
                No matching Google Drive files found.
              </div>
            ) : (
              driveFiles.map((file) => {
                const isSheet = file.mimeType === MIME_SHEET;
                const isDoc = file.mimeType === MIME_DOC;
                const safeHref =
                  file.webViewLink && isSafeGoogleWorkspaceUrl(file.webViewLink)
                    ? file.webViewLink
                    : null;
                return (
                  <div
                    key={file.id}
                    className="p-3 rounded-lg bg-[#161922] border border-white/10 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {isSheet ? (
                          <FileSpreadsheet className="w-3.5 h-3.5 text-[#6ee7b7] shrink-0" />
                        ) : isDoc ? (
                          <FileText className="w-3.5 h-3.5 text-[#93c5fd] shrink-0" />
                        ) : (
                          <FolderOpen className="w-3.5 h-3.5 text-[#e2b66c] shrink-0" />
                        )}
                        <span className="text-xs font-medium text-[#f4efe4] truncate">
                          {file.name}
                        </span>
                      </div>
                      {file.modifiedTime && (
                        <div className="mt-0.5 text-[11px] text-[#8d8980]">
                          Modified {new Date(file.modifiedTime).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {isSheet && (
                        <button
                          type="button"
                          onClick={() => handleInspectSheet(file.id)}
                          className="px-2 py-1 text-[11px] font-medium text-[#6ee7b7] bg-[#162721] hover:bg-[#1d342b] rounded cursor-pointer"
                        >
                          Inspect
                        </button>
                      )}
                      {isDoc && (
                        <button
                          type="button"
                          onClick={() => handleInspectDoc(file.id)}
                          className="px-2 py-1 text-[11px] font-medium text-[#93c5fd] bg-[#162133] hover:bg-[#1e2d45] rounded cursor-pointer"
                        >
                          Read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handlePinDriveFile(file)}
                        title={`Pin to ${dragon.name}`}
                        className="p-1.5 text-[#9e9990] hover:text-[#e2b66c] rounded cursor-pointer"
                      >
                        <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      {safeHref && (
                        <a
                          href={safeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${file.name}`}
                          className="p-1.5 text-[#9e9990] hover:text-[#f4efe4]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => requestDeleteDriveFile(file)}
                        aria-label={`Delete ${file.name} from Google Drive`}
                        className="p-1.5 text-[#9e9990] hover:text-[#fca5a5] rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 3: GOOGLE SHEETS EXPORT & LIVE VIEWER                     */}
      {/* ================================================================= */}
      {subTab === 'sheets' && token && (
        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-[#161922] border border-white/10 space-y-2.5">
            <h4 className="text-xs font-semibold text-[#e2b66c]">Google Sheets Bestiary Export</h4>
            <p className="text-xs text-[#b9b4aa] leading-relaxed">
              Create a new spreadsheet populated with all 18 dragons&apos; stats, lairs, and
              signature powers, or inspect an existing sheet below.
            </p>
            <button
              type="button"
              onClick={requestCreateBestiarySheet}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#c89648] text-[#0c0e13] hover:bg-[#d8a95d] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export All 18 Dragons to New Sheet</span>
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-[#cfc9be]">Your Google Sheets</h4>
              <button
                type="button"
                onClick={() => void fetchDriveList('sheets')}
                className="text-[11px] text-[#d4a559] hover:text-[#f4efe4] cursor-pointer"
              >
                Refresh list
              </button>
            </div>
            {sheetFiles.length === 0 ? (
              <p className="text-xs text-[#8d8980]">No spreadsheets listed yet.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {sheetFiles.slice(0, 8).map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => handleInspectSheet(file.id)}
                    className={`px-2.5 py-1.5 text-xs rounded-md border transition-colors truncate max-w-full cursor-pointer ${
                      selectedSheetMeta?.spreadsheetId === file.id
                        ? 'bg-[#1a2b24] border-[#6ee7b7]/55 text-[#f4efe4]'
                        : 'bg-[#161922] border-white/10 text-[#cfc9be] hover:bg-[#1e2230]'
                    }`}
                  >
                    {file.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {sheetLoading && (
            <div className="py-4 text-center text-xs text-[#9b978f]">Loading spreadsheet...</div>
          )}

          {selectedSheetMeta && !sheetLoading && (
            <div className="p-4 rounded-lg bg-[#161922] border border-white/10 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#f4efe4] truncate">
                  {selectedSheetMeta.title}
                </span>
                {isSafeGoogleWorkspaceUrl(selectedSheetMeta.spreadsheetUrl) && (
                  <a
                    href={selectedSheetMeta.spreadsheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-[#d4a559] hover:text-[#f4efe4] shrink-0"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>

              {selectedSheetMeta.sheetTitles.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {selectedSheetMeta.sheetTitles.map((tabName) => (
                    <button
                      key={tabName}
                      type="button"
                      onClick={() => handleSelectSheetTab(tabName)}
                      className={`px-2.5 py-1 text-[11px] rounded border cursor-pointer ${
                        selectedTabTitle === tabName
                          ? 'bg-[#292e3d] border-[#c89648]/60 text-[#f4efe4]'
                          : 'bg-[#12151e] border-white/8 text-[#9b978f]'
                      }`}
                    >
                      {tabName}
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={requestAppendDragonRow}
                disabled={!selectedTabTitle}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#1d2834] hover:bg-[#253445] text-[#e6f4ff] border border-[#6ee7b7]/35 disabled:opacity-50 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#6ee7b7]" aria-hidden="true" />
                <span>Append {dragon.shortName} Dragon Row</span>
              </button>

              {sheetPreview && sheetPreview.rows.length > 0 ? (
                <div className="overflow-x-auto dragon-scroll border border-white/8 rounded-md">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <tbody>
                      {sheetPreview.rows.slice(0, 15).map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          className={
                            rIdx === 0
                              ? 'bg-[#1d2130] text-[#e2b66c] font-semibold'
                              : 'border-t border-white/6 text-[#d6d1c7]'
                          }
                        >
                          {row.slice(0, 8).map((cell, cIdx) => (
                            <td key={cIdx} className="px-2 py-1.5 whitespace-nowrap max-w-[140px] truncate">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-[#8d8980]">This tab currently has no cell values.</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 4: GOOGLE DOCS DOSSIERS & READER                          */}
      {/* ================================================================= */}
      {subTab === 'docs' && token && (
        <div className="space-y-4">
          <div className="p-4 rounded-lg bg-[#161922] border border-white/10 space-y-2.5">
            <h4 className="text-xs font-semibold text-[#e2b66c]">Google Docs Campaign Dossier</h4>
            <p className="text-xs text-[#b9b4aa] leading-relaxed">
              Generate a full lore, stat block, lair action, and Field Guide dossier for{' '}
              {dragon.name} in Google Docs, or read and append to an existing document below.
            </p>
            <button
              type="button"
              onClick={requestCreateDragonDoc}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-[#c89648] text-[#0c0e13] hover:bg-[#d8a95d] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Create {dragon.shortName} Dossier Doc</span>
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-[#cfc9be]">Your Google Docs</h4>
              <button
                type="button"
                onClick={() => void fetchDriveList('docs')}
                className="text-[11px] text-[#d4a559] hover:text-[#f4efe4] cursor-pointer"
              >
                Refresh list
              </button>
            </div>
            {docFiles.length === 0 ? (
              <p className="text-xs text-[#8d8980]">No Google Docs listed yet.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {docFiles.slice(0, 8).map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => handleInspectDoc(file.id)}
                    className={`px-2.5 py-1.5 text-xs rounded-md border transition-colors truncate max-w-full cursor-pointer ${
                      selectedDoc?.documentId === file.id
                        ? 'bg-[#182436] border-[#93c5fd]/55 text-[#f4efe4]'
                        : 'bg-[#161922] border-white/10 text-[#cfc9be] hover:bg-[#1e2230]'
                    }`}
                  >
                    {file.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {docLoading && (
            <div className="py-4 text-center text-xs text-[#9b978f]">Reading Google Doc...</div>
          )}

          {selectedDoc && !docLoading && (
            <div className="p-4 rounded-lg bg-[#161922] border border-white/10 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#f4efe4] truncate">
                  {selectedDoc.title}
                </span>
                {isSafeGoogleWorkspaceUrl(selectedDoc.webUrl) && (
                  <a
                    href={selectedDoc.webUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-[#d4a559] hover:text-[#f4efe4] shrink-0"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={requestAppendToDoc}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#182436] hover:bg-[#21324b] text-[#e6f0ff] border border-[#93c5fd]/35 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#93c5fd]" aria-hidden="true" />
                <span>Append {dragon.shortName} Notes to Doc</span>
              </button>

              <div className="max-h-56 overflow-y-auto dragon-scroll p-3 rounded-md bg-[#11141c] border border-white/8 space-y-2 text-xs leading-relaxed text-[#d9d4ca]">
                {selectedDoc.paragraphs.length === 0 ? (
                  <p className="text-[#8d8980]">This document is currently empty.</p>
                ) : (
                  selectedDoc.paragraphs.slice(0, 40).map((para, idx) => <p key={idx}>{para}</p>)
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================================================================= */}
      {/* MANDATORY EXPLICIT USER CONFIRMATION MODAL                        */}
      {/* ================================================================= */}
      {pendingConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="workspace-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
        >
          <div className="w-full max-w-md bg-[#141720] border border-white/15 rounded-xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-start gap-3">
              {pendingConfirm.destructive ? (
                <AlertTriangle className="w-5 h-5 text-[#fca5a5] shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <Check className="w-5 h-5 text-[#d4a559] shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="space-y-1.5">
                <h3
                  id="workspace-confirm-title"
                  className="text-sm font-bold text-[#f4efe4]"
                >
                  {pendingConfirm.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#cfc9be]">
                  {pendingConfirm.description}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPendingConfirm(null)}
                disabled={confirmBusy}
                className="px-3.5 py-1.5 text-xs font-medium rounded-md bg-[#1f2330] hover:bg-[#2a3040] text-[#d6d1c7] border border-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRunConfirmedAction}
                disabled={confirmBusy}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors disabled:opacity-60 cursor-pointer ${
                  pendingConfirm.destructive
                    ? 'bg-[#dc2626] hover:bg-[#ef4444] text-white'
                    : 'bg-[#c89648] hover:bg-[#d8a95d] text-[#0c0e13]'
                }`}
              >
                {confirmBusy ? 'Working...' : pendingConfirm.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
