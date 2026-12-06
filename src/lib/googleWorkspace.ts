import type { DragonSpec } from '../data/dragons';
import { getDragonCompendium } from '../data/dragonCompendium';
import { getDragonFieldInteractions } from '../data/dragonInteractions';

export const MIME_SHEET = 'application/vnd.google-apps.spreadsheet';
export const MIME_DOC = 'application/vnd.google-apps.document';

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface SheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheetTitles: string[];
}

export interface SheetPreviewData {
  sheetTitle: string;
  rows: string[][];
}

export interface GoogleDocContent {
  documentId: string;
  title: string;
  webUrl: string;
  paragraphs: string[];
  endIndex: number;
}

export class WorkspaceAuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WorkspaceAuthError';
  }
}

async function workspaceFetch<T>(
  url: string,
  accessToken: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers || {}),
    },
  });

  if (res.status === 401 || res.status === 403) {
    let detail = 'Google Workspace permission expired or missing. Please sign in again.';
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) {
        detail = String(errBody.error.message);
      }
    } catch {
      // Ignore JSON parse errors on empty bodies
    }
    throw new WorkspaceAuthError(detail);
  }

  if (!res.ok) {
    let detail = `Google Workspace request failed (${res.status}).`;
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) {
        detail = String(errBody.error.message);
      }
    } catch {
      // Ignore JSON parse errors
    }
    throw new Error(detail);
  }

  if (res.status === 204) {
    return {} as T;
  }
  return (await res.json()) as T;
}

function escapeDriveQueryLiteral(raw: string): string {
  return raw.replace(/\\/g, '\\\\').replace(/'/g, "\\'").trim();
}

function escapeSheetTitle(title: string): string {
  return `'${title.replace(/'/g, "''")}'`;
}

// ============================================================================
// GOOGLE DRIVE API
// ============================================================================
export async function listDriveFiles(
  accessToken: string,
  options: { search?: string; filter?: 'all' | 'sheets' | 'docs' } = {},
): Promise<DriveFileItem[]> {
  const clauses: string[] = ['trashed = false'];
  if (options.filter === 'sheets') {
    clauses.push(`mimeType = '${MIME_SHEET}'`);
  } else if (options.filter === 'docs') {
    clauses.push(`mimeType = '${MIME_DOC}'`);
  }
  if (options.search && options.search.trim().length > 0) {
    const safeTerm = escapeDriveQueryLiteral(options.search.slice(0, 80));
    clauses.push(`name contains '${safeTerm}'`);
  }

  const params = new URLSearchParams({
    pageSize: '25',
    orderBy: 'modifiedTime desc',
    fields: 'files(id,name,mimeType,modifiedTime,webViewLink)',
    q: clauses.join(' and '),
  });

  const data = await workspaceFetch<{ files?: DriveFileItem[] }>(
    `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
    accessToken,
  );
  return data.files || [];
}

export async function deleteDriveFile(accessToken: string, fileId: string): Promise<void> {
  if (!/^[a-zA-Z0-9_-]+$/.test(fileId)) {
    throw new Error('Invalid Google Drive file ID.');
  }
  await workspaceFetch<void>(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`,
    accessToken,
    { method: 'DELETE' },
  );
}

// ============================================================================
// GOOGLE SHEETS API
// ============================================================================
export async function getSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string,
): Promise<SheetMetadata> {
  const params = new URLSearchParams({
    fields: 'spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title',
  });
  const data = await workspaceFetch<{
    spreadsheetId: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
    sheets?: { properties?: { title?: string } }[];
  }>(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?${params.toString()}`,
    accessToken,
  );

  const sheetTitles = (data.sheets || [])
    .map((s) => s.properties?.title)
    .filter((t): t is string => Boolean(t));

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || 'Untitled Spreadsheet',
    spreadsheetUrl:
      data.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${encodeURIComponent(data.spreadsheetId)}/edit`,
    sheetTitles,
  };
}

export async function readSheetRange(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
): Promise<SheetPreviewData> {
  const range = `${escapeSheetTitle(sheetTitle)}!A1:J40`;
  const data = await workspaceFetch<{ values?: string[][] }>(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}`,
    accessToken,
  );
  return {
    sheetTitle,
    rows: data.values || [],
  };
}

export async function createBestiarySpreadsheet(
  accessToken: string,
  title: string,
  dragons: DragonSpec[],
): Promise<SheetMetadata> {
  const safeTitle = title.trim().slice(0, 120) || 'Draconomicon 3D Bestiary';
  const created = await workspaceFetch<{
    spreadsheetId: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
    sheets?: { properties?: { title?: string } }[];
  }>('https://sheets.googleapis.com/v4/spreadsheets', accessToken, {
    method: 'POST',
    body: JSON.stringify({
      properties: { title: safeTitle },
      sheets: [{ properties: { title: 'Dragon Roster' } }],
    }),
  });

  const targetSheet = created.sheets?.[0]?.properties?.title || 'Dragon Roster';
  const rows: string[][] = [
    [
      'Name',
      'Family',
      'CR',
      'AC',
      'HP',
      'Alignment',
      'Element',
      'Habitat',
      'Lair',
      'Signature Power',
    ],
    ...dragons.map((d) => {
      const comp = getDragonCompendium(d.id);
      return [
        d.name,
        d.family,
        d.challengeRating,
        String(d.armorClass),
        String(d.hitPoints),
        d.alignment,
        d.element,
        d.habitat,
        d.lairTitle,
        comp.signaturePower.name,
      ];
    }),
  ];

  const range = `${escapeSheetTitle(targetSheet)}!A1:J${rows.length}`;
  await workspaceFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(created.spreadsheetId)}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'PUT',
      body: JSON.stringify({ values: rows }),
    },
  );

  return {
    spreadsheetId: created.spreadsheetId,
    title: created.properties?.title || safeTitle,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${encodeURIComponent(created.spreadsheetId)}/edit`,
    sheetTitles: [targetSheet],
  };
}

export async function appendDragonRowToSheet(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  dragon: DragonSpec,
  encounterStatus: string,
  notes: string,
): Promise<void> {
  const comp = getDragonCompendium(dragon.id);
  const range = `${escapeSheetTitle(sheetTitle)}!A1`;
  const row = [
    dragon.name,
    dragon.family,
    `CR ${dragon.challengeRating}`,
    `AC ${dragon.armorClass}`,
    `HP ${dragon.hitPoints}`,
    dragon.element,
    comp.signaturePower.name,
    encounterStatus,
    notes.slice(0, 500) || '—',
  ];

  await workspaceFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ values: [row] }),
    },
  );
}

// ============================================================================
// GOOGLE DOCS API
// ============================================================================
interface GoogleDocStructuralElement {
  endIndex?: number;
  paragraph?: {
    elements?: {
      textRun?: { content?: string };
    }[];
  };
}

export async function readGoogleDoc(
  accessToken: string,
  documentId: string,
): Promise<GoogleDocContent> {
  const data = await workspaceFetch<{
    documentId: string;
    title?: string;
    body?: { content?: GoogleDocStructuralElement[] };
  }>(
    `https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}`,
    accessToken,
  );

  const elements = data.body?.content || [];
  const paragraphs: string[] = [];
  let maxEndIndex = 1;

  for (const el of elements) {
    if (typeof el.endIndex === 'number' && el.endIndex > maxEndIndex) {
      maxEndIndex = el.endIndex;
    }
    if (el.paragraph?.elements) {
      const line = el.paragraph.elements
        .map((part) => part.textRun?.content || '')
        .join('')
        .trim();
      if (line.length > 0) {
        paragraphs.push(line);
      }
    }
  }

  return {
    documentId: data.documentId,
    title: data.title || 'Untitled Document',
    webUrl: `https://docs.google.com/document/d/${encodeURIComponent(data.documentId)}/edit`,
    paragraphs,
    endIndex: Math.max(1, maxEndIndex - 1),
  };
}

export function buildDragonDossierText(
  dragon: DragonSpec,
  encounterStatus: string,
  campaignNotes: string,
): string {
  const compendium = getDragonCompendium(dragon.id);
  const interactions = getDragonFieldInteractions(dragon.id);
  const dos = interactions.filter((i) => i.kind === 'do');
  const donts = interactions.filter((i) => i.kind === 'dont');

  const lines = [
    `${dragon.name.toUpperCase()} — CAMPAIGN DOSSIER`,
    `${dragon.size} Dragon | ${dragon.alignment} | CR ${dragon.challengeRating} (${dragon.xp})`,
    `AC ${dragon.armorClass} (${dragon.armorNote}) | HP ${dragon.hitPoints} (${dragon.hitDice}) | Speed ${dragon.speed}`,
    `Element: ${dragon.element} | Habitat: ${dragon.habitat}`,
    `Lair: ${dragon.lairTitle}`,
    '',
    'LORE & ECOLOGY',
    dragon.lore,
    '',
    `SIGNATURE POWER — ${compendium.signaturePower.name}`,
    compendium.signaturePower.description,
    '',
    'FIELD GUIDE — DO THIS',
    ...dos.map((item) => `- ${item.title} ${item.detail}`),
    '',
    "FIELD GUIDE — DON'T DO THIS",
    ...donts.map((item) => `- ${item.title} ${item.detail}`),
    '',
    'LAIR ACTIONS',
    ...dragon.lairActions.map((la) => `- ${la}`),
    '',
    `CAMPAIGN STATUS: ${encounterStatus.toUpperCase()}`,
    'DUNGEON MASTER NOTES',
    campaignNotes.trim() || '(No custom campaign notes recorded yet.)',
    '',
  ];

  return lines.join('\n');
}

export async function createDragonDossierDoc(
  accessToken: string,
  dragon: DragonSpec,
  encounterStatus: string,
  campaignNotes: string,
): Promise<{ documentId: string; title: string; webUrl: string }> {
  const docTitle = `${dragon.name} — Campaign Dossier`;
  const created = await workspaceFetch<{ documentId: string; title?: string }>(
    'https://docs.googleapis.com/v1/documents',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ title: docTitle }),
    },
  );

  const bodyText = buildDragonDossierText(dragon, encounterStatus, campaignNotes);
  await workspaceFetch(
    `https://docs.googleapis.com/v1/documents/${encodeURIComponent(created.documentId)}:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        requests: [
          {
            insertText: {
              location: { index: 1 },
              text: bodyText,
            },
          },
        ],
      }),
    },
  );

  return {
    documentId: created.documentId,
    title: created.title || docTitle,
    webUrl: `https://docs.google.com/document/d/${encodeURIComponent(created.documentId)}/edit`,
  };
}

export async function appendNotesToGoogleDoc(
  accessToken: string,
  documentId: string,
  dragon: DragonSpec,
  encounterStatus: string,
  campaignNotes: string,
): Promise<GoogleDocContent> {
  const current = await readGoogleDoc(accessToken, documentId);
  const stamp = new Date().toLocaleDateString();
  const block = [
    '',
    `--- ${dragon.name} (${stamp}) ---`,
    `Status: ${encounterStatus} | CR ${dragon.challengeRating} | Lair: ${dragon.lairTitle}`,
    campaignNotes.trim() || 'Encountered during campaign session.',
    '',
  ].join('\n');

  await workspaceFetch(
    `https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({
        requests: [
          {
            insertText: {
              location: { index: current.endIndex },
              text: block,
            },
          },
        ],
      }),
    },
  );

  return readGoogleDoc(accessToken, documentId);
}
