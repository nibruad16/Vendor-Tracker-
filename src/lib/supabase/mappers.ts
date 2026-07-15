import type { DbNotification, DbUser, DbVisit, Notification, User, Visit } from "@/lib/types";

export function mapDbUser(row: DbUser): User {
  return {
    id: row.id,
    role: row.role,
    phone: row.phone,
    name: row.name,
    passwordHash: row.password_hash,
    uniqueCode: row.unique_code,
    managerId: row.manager_id,
    directorId: row.director_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapDbVisit(row: DbVisit): Visit {
  return {
    id: row.id,
    repId: row.rep_id,
    directorId: row.director_id,
    managerId: row.manager_id,
    businessName: row.business_name,
    sector: row.sector,
    area: row.area,
    contactName: row.contact_name,
    phone: row.vendor_phone,
    website: row.website,
    status: row.status,
    notes: row.notes,
    visitedAt: row.visited_at,
    createdAt: row.created_at,
    syncedAt: row.synced_at,
    sheetSyncedAt: row.sheet_synced_at,
    callStatus: row.call_status ?? "pending",
    calledAt: row.called_at,
    callNotes: row.call_notes,
    calledBy: row.called_by,
  };
}

export function mapDbNotification(row: DbNotification): Notification {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type,
    title: row.title,
    message: row.message,
    read: row.read,
    metadata: row.metadata,
    createdAt: row.created_at,
  };
}

export function visitToDbInsert(
  visit: Visit,
): Omit<DbVisit, "created_at"> & { created_at?: string } {
  return {
    id: visit.id,
    rep_id: visit.repId,
    director_id: visit.directorId,
    manager_id: visit.managerId,
    business_name: visit.businessName,
    sector: visit.sector,
    area: visit.area,
    contact_name: visit.contactName,
    vendor_phone: visit.phone,
    website: visit.website,
    status: visit.status,
    notes: visit.notes,
    visited_at: visit.visitedAt,
    synced_at: visit.syncedAt,
    sheet_synced_at: visit.sheetSyncedAt,
    call_status: visit.callStatus ?? "pending",
    called_at: visit.calledAt,
    call_notes: visit.callNotes,
    called_by: visit.calledBy,
  };
}
