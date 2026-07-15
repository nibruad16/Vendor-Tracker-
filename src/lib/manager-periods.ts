import type { VisitInsight } from "@/lib/types";

export type PeriodFilter = "today" | "week" | "month" | "all";

export function filterVisitsByPeriod(
  visits: VisitInsight[],
  period: PeriodFilter,
): VisitInsight[] {
  if (period === "all") return visits;

  const now = new Date();
  const start = new Date(now);

  if (period === "today") {
    start.setHours(0, 0, 0, 0);
  } else if (period === "week") {
    start.setDate(now.getDate() - 7);
    start.setHours(0, 0, 0, 0);
  } else if (period === "month") {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  }

  return visits.filter((visit) => new Date(visit.visitedAt) >= start);
}
