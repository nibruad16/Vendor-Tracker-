import { createAdminClient } from "@/lib/supabase/admin";
import { mapDbVisit } from "@/lib/supabase/mappers";
import type { DbVisit, Visit, VisitStats } from "@/lib/types";

function buildStats(rows: { status: string }[]): VisitStats {
  const total = rows.length;
  const accepted = rows.filter((row) => row.status === "accepted").length;
  const rejected = rows.filter((row) => row.status === "rejected").length;
  const followUp = rows.filter((row) => row.status === "follow-up").length;

  return {
    total,
    accepted,
    rejected,
    followUp,
    acceptanceRate: total > 0 ? Math.round((accepted / total) * 100) : 0,
    pendingSync: 0,
  };
}

export async function insertVisit(
  visit: Omit<Visit, "syncedAt" | "sheetSyncedAt"> & {
    syncedAt?: string | null;
    sheetSyncedAt?: string | null;
  },
): Promise<Visit> {
  const supabase = createAdminClient();
  const now = new Date().toISOString();

  const row = {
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
    visited_at: visit.visitedAt ?? now,
    created_at: visit.createdAt ?? now,
    synced_at: visit.syncedAt ?? now,
    sheet_synced_at: visit.sheetSyncedAt ?? null,
    call_status: visit.callStatus ?? "pending",
    called_at: visit.calledAt ?? null,
    call_notes: visit.callNotes ?? null,
    called_by: visit.calledBy ?? null,
  };

  const { data, error } = await supabase
    .from("visits")
    .upsert(row)
    .select("*")
    .single();

  if (error) throw error;
  return mapDbVisit(data as DbVisit);
}

export async function getVisitById(id: string): Promise<Visit | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("visits")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data ? mapDbVisit(data as DbVisit) : null;
}

export async function markVisitSheetSynced(id: string): Promise<void> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("visits")
    .update({ sheet_synced_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
}

export async function getVisitsByRep(repId: string, limit = 100): Promise<Visit[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("visits")
    .select("*")
    .eq("rep_id", repId)
    .order("visited_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data as DbVisit[]).map(mapDbVisit);
}

export async function getVisitsByDirector(
  directorId: string,
  limit = 100,
): Promise<Visit[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("visits")
    .select("*")
    .eq("director_id", directorId)
    .order("visited_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data as DbVisit[]).map(mapDbVisit);
}

export async function getVisitsByManager(
  managerId: string,
  limit = 100,
): Promise<Visit[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("visits")
    .select("*")
    .eq("manager_id", managerId)
    .order("visited_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data as DbVisit[]).map(mapDbVisit);
}

export async function getVisitStats(repId: string): Promise<VisitStats> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("visits")
    .select("status")
    .eq("rep_id", repId);

  if (error) throw error;
  return buildStats((data ?? []) as { status: string }[]);
}

export async function getVisitStatsForDirector(
  directorId: string,
): Promise<VisitStats> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("visits")
    .select("status")
    .eq("director_id", directorId);

  if (error) throw error;
  return buildStats((data ?? []) as { status: string }[]);
}

export async function getVisitStatsForManager(
  managerId: string,
): Promise<VisitStats> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("visits")
    .select("status")
    .eq("manager_id", managerId);

  if (error) throw error;
  return buildStats((data ?? []) as { status: string }[]);
}

export async function getTodayVisitCount(repId: string): Promise<number> {
  const supabase = createAdminClient();
  const today = new Date().toISOString().slice(0, 10);

  const { count, error } = await supabase
    .from("visits")
    .select("*", { count: "exact", head: true })
    .eq("rep_id", repId)
    .gte("visited_at", `${today}T00:00:00`)
    .lte("visited_at", `${today}T23:59:59`);

  if (error) throw error;
  return count ?? 0;
}

export async function getTodayVisitCountForDirector(
  directorId: string,
): Promise<number> {
  const supabase = createAdminClient();
  const today = new Date().toISOString().slice(0, 10);

  const { count, error } = await supabase
    .from("visits")
    .select("*", { count: "exact", head: true })
    .eq("director_id", directorId)
    .gte("visited_at", `${today}T00:00:00`)
    .lte("visited_at", `${today}T23:59:59`);

  if (error) throw error;
  return count ?? 0;
}

export async function getTodayVisitCountForManager(
  managerId: string,
): Promise<number> {
  const supabase = createAdminClient();
  const today = new Date().toISOString().slice(0, 10);

  const { count, error } = await supabase
    .from("visits")
    .select("*", { count: "exact", head: true })
    .eq("manager_id", managerId)
    .gte("visited_at", `${today}T00:00:00`)
    .lte("visited_at", `${today}T23:59:59`);

  if (error) throw error;
  return count ?? 0;
}

export async function getVisitsForCallCenter(
  filter: "pending" | "callback" | "all" | "completed" = "pending",
  limit = 100,
): Promise<Visit[]> {
  const supabase = createAdminClient();
  let query = supabase
    .from("visits")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (filter === "pending") {
    query = query.eq("call_status", "pending");
  } else if (filter === "callback") {
    query = query.eq("call_status", "callback");
  } else if (filter === "completed") {
    query = query.in("call_status", ["completed", "not_interested", "contacted"]);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data as DbVisit[]).map(mapDbVisit);
}

export async function getCallCenterStats(): Promise<import("@/lib/types").CallCenterStats> {
  const supabase = createAdminClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data, error } = await supabase.from("visits").select("call_status, called_at");
  if (error) throw error;

  const rows = (data ?? []) as { call_status: string; called_at: string | null }[];

  return {
    total: rows.length,
    pending: rows.filter((r) => r.call_status === "pending").length,
    callback: rows.filter((r) => r.call_status === "callback").length,
    completed: rows.filter((r) =>
      ["completed", "not_interested", "contacted"].includes(r.call_status),
    ).length,
    contactedToday: rows.filter(
      (r) => r.called_at && r.called_at.startsWith(today) && r.call_status !== "pending",
    ).length,
  };
}

export async function updateVisitCallStatus(
  visitId: string,
  input: {
    callStatus: import("@/lib/types").CallStatus;
    callNotes?: string | null;
    calledBy: string;
  },
): Promise<Visit | null> {
  const supabase = createAdminClient();
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("visits")
    .update({
      call_status: input.callStatus,
      call_notes: input.callNotes ?? null,
      called_by: input.calledBy,
      called_at: now,
    })
    .eq("id", visitId)
    .select("*")
    .maybeSingle();

  if (error) throw error;
  return data ? mapDbVisit(data as DbVisit) : null;
}
