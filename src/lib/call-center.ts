import type { CallStatus, UserRole, Visit, VisitWithRep } from "@/lib/types";
import { findUserById } from "@/lib/supabase/users";

export async function enrichVisitsWithRep(visits: Visit[]): Promise<VisitWithRep[]> {
  const repIds = [...new Set(visits.map((v) => v.repId))];
  const repMap = new Map<string, { name: string; phone: string }>();

  await Promise.all(
    repIds.map(async (id) => {
      const rep = await findUserById(id);
      if (rep) repMap.set(id, { name: rep.name, phone: rep.phone });
    }),
  );

  return visits.map((visit) => {
    const rep = repMap.get(visit.repId);
    return {
      ...visit,
      repName: rep?.name ?? "Unknown rep",
      repPhone: rep?.phone ?? "",
    };
  });
}

export const callStatusLabels: Record<CallStatus, string> = {
  pending: "Pending",
  contacted: "Contacted",
  no_answer: "No answer",
  callback: "Callback",
  completed: "Completed",
  not_interested: "Not interested",
};

export const fieldStatusLabels: Record<string, string> = {
  accepted: "Accepted",
  rejected: "Rejected",
  "follow-up": "Follow-up",
  "no-decision-maker": "No decision maker",
};

export function isCallCenterRole(role: UserRole): boolean {
  return role === "call_center";
}

export function phoneDialLink(phone: string | null): string | null {
  if (!phone?.trim()) return null;
  const digits = phone.replace(/\D/g, "");
  return digits ? `tel:+${digits.startsWith("251") ? digits : `251${digits}`}` : null;
}

export function whatsAppLink(phone: string | null): string | null {
  if (!phone?.trim()) return null;
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = digits.slice(1);
  if (!digits.startsWith("251")) digits = `251${digits}`;
  return digits ? `https://wa.me/${digits}` : null;
}
