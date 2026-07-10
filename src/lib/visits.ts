import { randomUUID } from "node:crypto";
import { getDb } from "./db";
import type { Visit, VisitStats } from "./types";

function mapSqliteVisit(row: Omit<Visit, "directorId" | "managerId">): Visit {
  return {
    ...row,
    directorId: null,
    managerId: null,
  };
}

export function insertVisit(
  visit: Omit<Visit, "syncedAt" | "sheetSyncedAt"> & {
    syncedAt?: string | null;
    sheetSyncedAt?: string | null;
  },
): Visit {
  const db = getDb();
  const syncedAt = visit.syncedAt ?? new Date().toISOString();

  db.prepare(
    `INSERT OR REPLACE INTO visits (
      id, rep_id, business_name, sector, area, contact_name, phone, website,
      status, notes, visited_at, created_at, synced_at, sheet_synced_at
    ) VALUES (
      @id, @repId, @businessName, @sector, @area, @contactName, @phone, @website,
      @status, @notes, @visitedAt, @createdAt, @syncedAt, @sheetSyncedAt
    )`,
  ).run({
    ...visit,
    contactName: visit.contactName || null,
    phone: visit.phone || null,
    website: visit.website || null,
    notes: visit.notes || null,
    syncedAt,
    sheetSyncedAt: visit.sheetSyncedAt ?? null,
  });

  return mapSqliteVisit({
    ...visit,
    directorId: visit.directorId ?? null,
    managerId: visit.managerId ?? null,
    syncedAt,
    sheetSyncedAt: visit.sheetSyncedAt ?? null,
  });
}

export function getVisitById(id: string): Visit | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT
        id,
        rep_id as repId,
        business_name as businessName,
        sector,
        area,
        contact_name as contactName,
        phone,
        website,
        status,
        notes,
        visited_at as visitedAt,
        created_at as createdAt,
        synced_at as syncedAt,
        sheet_synced_at as sheetSyncedAt
      FROM visits
      WHERE id = ?`,
    )
    .get(id) as Omit<Visit, "directorId" | "managerId"> | undefined;

  return row ? mapSqliteVisit(row) : null;
}

export function markVisitSheetSynced(id: string): void {
  const db = getDb();
  db.prepare(
    `UPDATE visits SET sheet_synced_at = @sheetSyncedAt WHERE id = @id`,
  ).run({
    id,
    sheetSyncedAt: new Date().toISOString(),
  });
}

export function getVisitsByRep(repId: string, limit = 100): Visit[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT
        id,
        rep_id as repId,
        business_name as businessName,
        sector,
        area,
        contact_name as contactName,
        phone,
        website,
        status,
        notes,
        visited_at as visitedAt,
        created_at as createdAt,
        synced_at as syncedAt,
        sheet_synced_at as sheetSyncedAt
      FROM visits
      WHERE rep_id = ?
      ORDER BY visited_at DESC
      LIMIT ?`,
    )
    .all(repId, limit) as Omit<Visit, "directorId" | "managerId">[];

  return rows.map(mapSqliteVisit);
}

export function getVisitStats(repId: string): VisitStats {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) as accepted,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
        SUM(CASE WHEN status = 'follow-up' THEN 1 ELSE 0 END) as followUp
      FROM visits
      WHERE rep_id = ?`,
    )
    .get(repId) as {
    total: number;
    accepted: number;
    rejected: number;
    followUp: number;
  };

  const total = row.total ?? 0;
  const accepted = row.accepted ?? 0;

  return {
    total,
    accepted,
    rejected: row.rejected ?? 0,
    followUp: row.followUp ?? 0,
    acceptanceRate: total > 0 ? Math.round((accepted / total) * 100) : 0,
    pendingSync: 0,
  };
}

export function getTodayVisitCount(repId: string): number {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);
  const row = db
    .prepare(
      `SELECT COUNT(*) as count
       FROM visits
       WHERE rep_id = ? AND visited_at LIKE ?`,
    )
    .get(repId, `${today}%`) as { count: number };

  return row.count ?? 0;
}
