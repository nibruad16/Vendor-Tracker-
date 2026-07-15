import fs from "node:fs";
import path from "node:path";
import { google } from "googleapis";

const SHEET_HEADERS = [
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

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;

  const lines = fs.readFileSync(filePath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim();
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function getCredentials() {
  const jsonPath = process.env.GOOGLE_SERVICE_ACCOUNT_JSON_PATH?.trim();
  if (jsonPath) {
    const absolutePath = path.isAbsolute(jsonPath)
      ? jsonPath
      : path.join(process.cwd(), jsonPath);

    if (!fs.existsSync(absolutePath)) {
      throw new Error(
        `Credentials file not found: ${absolutePath}\n` +
          "Download the JSON key from Google Cloud and save it there.",
      );
    }

    return JSON.parse(fs.readFileSync(absolutePath, "utf8"));
  }

  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) {
    throw new Error(
      "Missing Google credentials. Set GOOGLE_SERVICE_ACCOUNT_JSON_PATH or GOOGLE_SERVICE_ACCOUNT_JSON in .env.local",
    );
  }

  return JSON.parse(raw);
}

function parseSpreadsheetId(value) {
  if (!value?.trim()) return null;

  const trimmed = value.trim();
  const fromUrl = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (fromUrl?.[1]) return fromUrl[1];

  return trimmed;
}

async function ensureSheetTab(sheets, spreadsheetId, tab) {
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

  console.log(`Created tab "${tab}".`);
}

async function main() {
  loadEnvFile(path.join(process.cwd(), ".env.local"));

  const spreadsheetId = parseSpreadsheetId(process.env.GOOGLE_SHEETS_ID);
  const tab = process.env.GOOGLE_SHEETS_TAB?.trim() || "Visits";

  console.log("Google Sheets connection test\n");

  if (!spreadsheetId) {
    throw new Error(
      "GOOGLE_SHEETS_ID is empty in .env.local.\n" +
        "Copy it from your sheet URL:\n" +
        "https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit",
    );
  }

  const credentials = getCredentials();
  console.log(`Service account: ${credentials.client_email}`);
  console.log(`Spreadsheet ID: ${spreadsheetId}`);
  console.log(`Tab name: ${tab}`);

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const sheets = google.sheets({ version: "v4", auth });

  await ensureSheetTab(sheets, spreadsheetId, tab);

  const testRow = [
    "test-" + Date.now(),
    "Test Manager",
    "MGR-TEST01",
    "Test Director",
    "DIR-TEST01",
    "Test Rep",
    "0900000000",
    "Test Hotel",
    "hotel",
    "Bole",
    "Test Manager",
    "0911111111",
    "https://example.com",
    "follow-up",
    "Connection test row — you can delete this",
    new Date().toISOString(),
    new Date().toISOString(),
    "pending",
    "",
    "",
  ];

  const headerRange = `${tab}!A1:T1`;
  const existing = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: headerRange,
  });

  const firstRow = existing.data.values?.[0] ?? [];
  const hasCurrentHeaders =
    firstRow[0] === SHEET_HEADERS[0] && firstRow[1] === SHEET_HEADERS[1];

  if (!hasCurrentHeaders) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: headerRange,
      valueInputOption: "RAW",
      requestBody: {
        values: [SHEET_HEADERS],
      },
    });
    console.log("Created/updated header row.");
  }

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${tab}!A:T`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [testRow],
    },
  });

  console.log("\nSuccess! A test row was added to your Google Sheet.");
  console.log("Columns include Manager, Director, and Rep details.");
}

main().catch((error) => {
  console.error("\nTest failed:");
  if (error?.response?.data?.error) {
    console.error(JSON.stringify(error.response.data.error, null, 2));
  } else {
    console.error(error.message || error);
  }

  console.error("\nChecklist:");
  console.error("1. JSON key saved or GOOGLE_SERVICE_ACCOUNT_JSON set");
  console.error("2. GOOGLE_SHEETS_ID set in .env.local");
  console.error("3. Sheet shared with your service account email as Editor");
  console.error("4. Tab named 'Visits' exists in the sheet");
  process.exit(1);
});
