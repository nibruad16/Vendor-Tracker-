import {
  countSalesByDirector,
  findUserById,
  listDirectorsByManager,
  listSalesByDirector,
  listSalesByManager,
} from "@/lib/supabase/users";
import {
  getTodayVisitCount,
  getTodayVisitCountForDirector,
  getVisitStats,
  getVisitStatsForDirector,
  getVisitsByDirector,
  getVisitsByManager,
  getVisitsByRep,
} from "@/lib/visits";
import type {
  InsightBreakdown,
  PersonPerformance,
  User,
  Visit,
  VisitInsight,
  VisitStats,
} from "@/lib/types";

export async function getManagerTeamPerformance(managerId: string): Promise<{
  directors: PersonPerformance[];
  sales: PersonPerformance[];
}> {
  const [directors, sales] = await Promise.all([
    listDirectorsByManager(managerId),
    listSalesByManager(managerId),
  ]);

  const directorNameById = new Map(directors.map((d) => [d.id, d.name]));

  const directorRows = await Promise.all(
    directors.map(async (director) => {
      const [stats, todayCount, salesCount] = await Promise.all([
        getVisitStatsForDirector(director.id),
        getTodayVisitCountForDirector(director.id),
        countSalesByDirector(director.id),
      ]);

      return {
        id: director.id,
        name: director.name,
        phone: director.phone,
        uniqueCode: director.uniqueCode,
        directorId: null,
        directorName: null,
        salesCount,
        stats,
        todayCount,
      } satisfies PersonPerformance;
    }),
  );

  const salesRows = await Promise.all(
    sales.map(async (rep) => {
      const [stats, todayCount] = await Promise.all([
        getVisitStats(rep.id),
        getTodayVisitCount(rep.id),
      ]);

      return {
        id: rep.id,
        name: rep.name,
        phone: rep.phone,
        uniqueCode: null,
        directorId: rep.directorId,
        directorName: rep.directorId
          ? (directorNameById.get(rep.directorId) ?? "Unknown director")
          : "Unassigned",
        stats,
        todayCount,
      } satisfies PersonPerformance;
    }),
  );

  directorRows.sort((a, b) => b.stats.total - a.stats.total);
  salesRows.sort((a, b) => b.stats.total - a.stats.total);

  return { directors: directorRows, sales: salesRows };
}

export async function getManagerVisitInsights(
  managerId: string,
  limit = 200,
): Promise<{
  visits: VisitInsight[];
  bySector: InsightBreakdown[];
  byArea: InsightBreakdown[];
  byStatus: InsightBreakdown[];
}> {
  const visits = await getVisitsByManager(managerId, limit);
  const enriched = await enrichVisits(visits);

  return {
    visits: enriched,
    bySector: countBy(enriched.map((v) => v.sector)),
    byArea: countBy(enriched.map((v) => v.area)),
    byStatus: countBy(enriched.map((v) => v.status)),
  };
}

export async function getManagerPersonDetail(
  managerId: string,
  personId: string,
): Promise<{
  person: User;
  directorName: string | null;
  salesUnderDirector: PersonPerformance[];
  visits: VisitInsight[];
  stats: VisitStats;
  todayCount: number;
  bySector: InsightBreakdown[];
  byArea: InsightBreakdown[];
  byStatus: InsightBreakdown[];
  byDay: InsightBreakdown[];
  byMonth: InsightBreakdown[];
} | null> {
  const person = await findUserById(personId);
  if (!person) return null;

  const belongs =
    (person.role === "director" && person.managerId === managerId) ||
    (person.role === "sales" &&
      (person.managerId === managerId ||
        (person.directorId
          ? (await findUserById(person.directorId))?.managerId === managerId
          : false)));

  if (!belongs) return null;

  const rawVisits =
    person.role === "director"
      ? await getVisitsByDirector(person.id, 300)
      : await getVisitsByRep(person.id, 300);

  const visits = await enrichVisits(rawVisits);
  const stats = buildStats(visits);
  const today = new Date().toISOString().slice(0, 10);
  const todayCount = visits.filter((v) => v.visitedAt.startsWith(today)).length;

  let directorName: string | null = null;
  if (person.role === "sales" && person.directorId) {
    directorName = (await findUserById(person.directorId))?.name ?? null;
  }

  let salesUnderDirector: PersonPerformance[] = [];
  if (person.role === "director") {
    const team = await listSalesByDirector(person.id);
    salesUnderDirector = await Promise.all(
      team.map(async (rep) => {
        const [repStats, repToday] = await Promise.all([
          getVisitStats(rep.id),
          getTodayVisitCount(rep.id),
        ]);
        return {
          id: rep.id,
          name: rep.name,
          phone: rep.phone,
          uniqueCode: null,
          directorId: person.id,
          directorName: person.name,
          stats: repStats,
          todayCount: repToday,
        } satisfies PersonPerformance;
      }),
    );
    salesUnderDirector.sort((a, b) => b.stats.total - a.stats.total);
  }

  return {
    person,
    directorName,
    salesUnderDirector,
    visits,
    stats,
    todayCount,
    bySector: countBy(visits.map((v) => v.sector)),
    byArea: countBy(visits.map((v) => v.area)),
    byStatus: countBy(visits.map((v) => v.status)),
    byDay: countBy(visits.map((v) => v.visitedAt.slice(0, 10))),
    byMonth: countBy(visits.map((v) => v.visitedAt.slice(0, 7))),
  };
}

async function enrichVisits(visits: Visit[]): Promise<VisitInsight[]> {
  const userIds = new Set<string>();
  for (const visit of visits) {
    userIds.add(visit.repId);
    if (visit.directorId) userIds.add(visit.directorId);
  }

  const users = await Promise.all([...userIds].map((id) => findUserById(id)));
  const nameById = new Map(
    users.filter(Boolean).map((user) => [user!.id, { name: user!.name, phone: user!.phone }]),
  );

  return visits.map((visit) => {
    const rep = nameById.get(visit.repId);
    const director = visit.directorId ? nameById.get(visit.directorId) : null;
    return {
      ...visit,
      repName: rep?.name ?? "Unknown rep",
      repPhone: rep?.phone ?? "",
      directorName: director?.name ?? null,
    };
  });
}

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

function countBy(values: string[]): InsightBreakdown[] {
  const counts = new Map<string, number>();
  for (const value of values) {
    const key = value.trim() || "Unknown";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}
