import fs from "node:fs";
import path from "node:path";
import { google } from "googleapis";
import type { User, Visit } from "./types";

export const SHEET_HEADERS = [
  "Visit ID",
  "Manager Name",
  "Manager Code",
  "Director Name",
  "Director Code",
  "Rep Name",
  "Rep Phone",
  "Business Name",
  "Sector",
  "Area",
  "Contact Name",
  "Vendor Phone",
  "Website",
  "Status",
  "Notes",
  "Visited At",
  "Created At",
  "Call Status",
  "Call Notes",
  "Called At",
];

export type SheetExportContext = {
  rep: User;
  director: User | null;
  manager: User | null;
};

type ServiceAccountCredentials = {
  client_email: string;
  private_key: string;
};

let sheetsApi: ReturnType<typeof google.sheets> | null = null;
let headersReady = false;

function getSheetTabName(): string {
  return process.env.GOOGLE_SHEETS_TAB?.trim() || "Visits";
}

function parseSpreadsheetId(value: string | undefined | null): string | null {
  if (!value?.trim()) return null;

  const trimmed = value.trim();
  const fromUrl = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (fromUrl?.[1]) return fromUrl[1];

  return trimmed;
}

function getSpreadsheetId(): string | null {
  return parseSpreadsheetId(process.env.GOOGLE_SHEETS_ID);
}

function getCredentials(): ServiceAccountCredentials | null {
  const jsonPath = process.env.GOOGLE_SERVICE_ACCOUNT_JSON_PATH?.trim();
  if (jsonPath) {
    try {
      const absolutePath = path.isAbsolute(jsonPath)
        ? jsonPath
        : path.join(process.cwd(), jsonPath);
      const raw = fs.readFileSync(absolutePath, "utf8");
      const parsed = JSON.parse(raw) as ServiceAccountCredentials;
      if (!parsed.client_email || !parsed.private_key) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as ServiceAccountCredentials;
    if (!parsed.client_email || !parsed.private_key) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function isGoogleSheetsConfigured(): boolean {
  return Boolean(getSpreadsheetId() && getCredentials());
}

async function getSheetsClient() {
  if (sheetsApi) return sheetsApi;

  const credentials = getCredentials();
  if (!credentials) {
    throw new Error("Google Sheets credentials are not configured");
  }

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  sheetsApi = google.sheets({ version: "v4", auth });
  return sheetsApi;
}

async function ensureSheetTab(): Promise<void> {
  const spreadsheetId = getSpreadsheetId();
  if (!spreadsheetId) return;

  const sheets = await getSheetsClient();
  const tab = getSheetTabName();

  const meta = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: "sheets.properties.title",
  });

  const titles =
    meta.data.sheets?.map((sheet) => sheet.properties?.title).filter(Boolean) ?? [];

  if (titles.includes(tab)) return;

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [{ addSheet: { properties: { title: tab } } }],
    },
  });
}

async function ensureSheetHeaders(): Promise<void> {
  if (headersReady) return;

  const spreadsheetId = getSpreadsheetId();
  if (!spreadsheetId) return;

  const sheets = await getSheetsClient();
  const tab = getSheetTabName();

  await ensureSheetTab();

  const headerRange = `${tab}!A1:T1`;

  const existing = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: headerRange,
  });

  const firstRow = existing.data.values?.[0] ?? [];
  const hasCurrentHeaders =
    firstRow.length > 0 && firstRow[0] === SHEET_HEADERS[0] && firstRow[1] === SHEET_HEADERS[1];

  if (!hasCurrentHeaders) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: headerRange,
      valueInputOption: "RAW",
      requestBody: {
        values: [SHEET_HEADERS],
      },
    });
  }

  headersReady = true;
}

function visitToRow(visit: Visit, context: SheetExportContext): string[] {
  const { rep, director, manager } = context;

  return [
    visit.id,
    manager?.name ?? "",
    manager?.uniqueCode ?? "",
    director?.name ?? "",
    director?.uniqueCode ?? "",
    rep.name,
    rep.phone,
    visit.businessName,
    visit.sector,
    visit.area,
    visit.contactName ?? "",
    visit.phone ?? "",
    visit.website ?? "",
    visit.status,
    visit.notes ?? "",
    visit.visitedAt,
    visit.createdAt,
    visit.callStatus ?? "pending",
    visit.callNotes ?? "",
    visit.calledAt ?? "",
  ];
}

export async function appendVisitToGoogleSheet(
  visit: Visit,
  context: SheetExportContext,
): Promise<void> {
  const spreadsheetId = getSpreadsheetId();
  if (!spreadsheetId) {
    throw new Error("GOOGLE_SHEETS_ID is not set");
  }

  await ensureSheetHeaders();

  const sheets = await getSheetsClient();
  const tab = getSheetTabName();

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${tab}!A:T`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [visitToRow(visit, context)],
    },
  });
}
