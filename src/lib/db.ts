import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "vendor-tracker.db");

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

function createTables(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      phone TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS visits (
      id TEXT PRIMARY KEY,
      rep_id TEXT NOT NULL,
      business_name TEXT NOT NULL,
      sector TEXT NOT NULL,
      area TEXT NOT NULL,
      contact_name TEXT,
      phone TEXT,
      website TEXT,
      status TEXT NOT NULL,
      notes TEXT,
      visited_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      synced_at TEXT,
      sheet_synced_at TEXT,
      FOREIGN KEY (rep_id) REFERENCES users(id)
    );

    CREATE INDEX IF NOT EXISTS idx_visits_rep_id ON visits(rep_id);
    CREATE INDEX IF NOT EXISTS idx_visits_visited_at ON visits(visited_at);
    CREATE INDEX IF NOT EXISTS idx_visits_status ON visits(status);
  `);

  migrate(db);
}

function migrate(db: Database.Database) {
  const columns = db
    .prepare("PRAGMA table_info(visits)")
    .all() as { name: string }[];

  if (!columns.some((column) => column.name === "sheet_synced_at")) {
    db.exec("ALTER TABLE visits ADD COLUMN sheet_synced_at TEXT");
  }
}

let dbInstance: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!dbInstance) {
    ensureDataDir();
    dbInstance = new Database(dbPath);
    dbInstance.pragma("journal_mode = WAL");
    dbInstance.pragma("foreign_keys = ON");
    createTables(dbInstance);
  }

  return dbInstance;
}
