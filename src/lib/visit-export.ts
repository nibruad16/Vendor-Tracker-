import { getVisitById, markVisitSheetSynced } from "@/lib/visits";
import {
  appendVisitToGoogleSheet,
  isGoogleSheetsConfigured,
} from "@/lib/google-sheets";
import { findUserById } from "@/lib/supabase/users";

export type SheetExportResult = {
  ok: boolean;
  skipped?: boolean;
  error?: string;
};

export async function exportVisitToGoogleSheets(
  visitId: string,
): Promise<SheetExportResult> {
  if (!isGoogleSheetsConfigured()) {
    return { ok: true, skipped: true };
  }

  const visit = await getVisitById(visitId);
  if (!visit) {
    return { ok: false, error: "Visit not found" };
  }

  if (visit.sheetSyncedAt) {
    return { ok: true, skipped: true };
  }

  const rep = await findUserById(visit.repId);
  if (!rep) {
    return { ok: false, error: "Rep not found" };
  }

  const [director, manager] = await Promise.all([
    visit.directorId ? findUserById(visit.directorId) : Promise.resolve(null),
    visit.managerId ? findUserById(visit.managerId) : Promise.resolve(null),
  ]);

  try {
    await appendVisitToGoogleSheet(visit, { rep, director, manager });
    await markVisitSheetSynced(visitId);
    return { ok: true };
  } catch (error) {
    console.error("Google Sheets export failed:", error);
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Sheet export failed",
    };
  }
}
