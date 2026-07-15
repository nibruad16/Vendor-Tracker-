export type UserRole = "manager" | "director" | "sales" | "call_center";

export type VisitStatus =
  | "accepted"
  | "rejected"
  | "follow-up"
  | "no-decision-maker";

export type CallStatus =
  | "pending"
  | "contacted"
  | "no_answer"
  | "callback"
  | "completed"
  | "not_interested";

export type Sector =
  | "restaurant"
  | "hotel"
  | "shop"
  | "cafe"
  | "other";

export type NotificationType =
  | "sales_joined"
  | "director_joined"
  | "visit_logged"
  | "visit_for_call_center";

/** Row shape in Supabase `users` table (snake_case). */
export interface DbUser {
  id: string;
  role: UserRole;
  name: string;
  phone: string;
  password_hash: string;
  unique_code: string | null;
  manager_id: string | null;
  director_id: string | null;
  created_at: string;
  updated_at: string;
}

/** Row shape in Supabase `visits` table (snake_case). */
export interface DbVisit {
  id: string;
  rep_id: string;
  director_id: string | null;
  manager_id: string | null;
  business_name: string;
  sector: Sector;
  area: string;
  contact_name: string | null;
  vendor_phone: string | null;
  website: string | null;
  status: VisitStatus;
  notes: string | null;
  visited_at: string;
  created_at: string;
  synced_at: string | null;
  sheet_synced_at: string | null;
  call_status?: CallStatus;
  called_at: string | null;
  call_notes: string | null;
  called_by: string | null;
}

/** Row shape in Supabase `notifications` table (snake_case). */
export interface DbNotification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  metadata: Record<string, unknown>;
  created_at: string;
}

/** App-level user (camelCase) — used in API and UI. */
export interface User {
  id: string;
  role: UserRole;
  phone: string;
  name: string;
  passwordHash: string;
  uniqueCode: string | null;
  managerId: string | null;
  directorId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Visit {
  id: string;
  repId: string;
  directorId: string | null;
  managerId: string | null;
  businessName: string;
  sector: Sector;
  area: string;
  contactName: string | null;
  phone: string | null;
  website: string | null;
  status: VisitStatus;
  notes: string | null;
  visitedAt: string;
  createdAt: string;
  syncedAt: string | null;
  sheetSyncedAt: string | null;
  callStatus: CallStatus;
  calledAt: string | null;
  callNotes: string | null;
  calledBy: string | null;
}

export interface VisitWithRep extends Visit {
  repName: string;
  repPhone: string;
}

export interface SessionUser {
  id: string;
  role: UserRole;
  phone: string;
  name: string;
  uniqueCode: string | null;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface PendingVisit {
  id: string;
  repId: string;
  businessName: string;
  sector: Sector;
  area: string;
  contactName: string;
  phone: string;
  website: string;
  status: VisitStatus;
  notes: string;
  visitedAt: string;
  createdAt: string;
  synced: boolean;
}

export interface VisitStats {
  total: number;
  accepted: number;
  rejected: number;
  followUp: number;
  acceptanceRate: number;
  pendingSync: number;
}

export interface CallCenterStats {
  pending: number;
  callback: number;
  contactedToday: number;
  completed: number;
  total: number;
}

export interface PersonPerformance {
  id: string;
  name: string;
  phone: string;
  uniqueCode: string | null;
  directorId: string | null;
  directorName: string | null;
  salesCount?: number;
  stats: VisitStats;
  todayCount: number;
}

export interface VisitInsight extends Visit {
  repName: string;
  repPhone: string;
  directorName: string | null;
}

export interface InsightBreakdown {
  label: string;
  count: number;
}
