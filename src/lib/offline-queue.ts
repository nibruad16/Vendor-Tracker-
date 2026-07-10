import type { PendingVisit } from "./types";

const DB_NAME = "vendor-tracker";
const DB_VERSION = 1;
const STORE_NAME = "pending-visits";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function runTransaction<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDB().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, mode);
        const store = tx.objectStore(STORE_NAME);
        const request = operation(store);

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        tx.onerror = () => reject(tx.error);
      }),
  );
}

export async function saveVisitOffline(visit: PendingVisit): Promise<void> {
  await runTransaction("readwrite", (store) => store.put(visit));
}

export async function getPendingVisits(): Promise<PendingVisit[]> {
  return runTransaction("readonly", (store) => store.getAll());
}

export async function getUnsyncedVisits(): Promise<PendingVisit[]> {
  const visits = await getPendingVisits();
  return visits.filter((visit) => !visit.synced);
}

export async function markVisitSynced(id: string): Promise<void> {
  const visits = await getPendingVisits();
  const visit = visits.find((item) => item.id === id);
  if (!visit) return;
  await saveVisitOffline({ ...visit, synced: true });
}

export async function removeSyncedVisits(): Promise<void> {
  const visits = await getPendingVisits();
  const unsynced = visits.filter((visit) => !visit.synced);

  await runTransaction("readwrite", (store) => {
    store.clear();
    for (const visit of unsynced) {
      store.put(visit);
    }
    return store.getAll();
  });
}

export async function countUnsyncedVisits(): Promise<number> {
  const unsynced = await getUnsyncedVisits();
  return unsynced.length;
}

export async function syncPendingVisits(): Promise<{
  synced: number;
  failed: number;
}> {
  if (!navigator.onLine) {
    return { synced: 0, failed: 0 };
  }

  const pending = await getUnsyncedVisits();
  if (pending.length === 0) {
    return { synced: 0, failed: 0 };
  }

  const response = await fetch("/api/visits/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      visits: pending.map((visit) => ({
        id: visit.id,
        businessName: visit.businessName,
        sector: visit.sector,
        area: visit.area,
        contactName: visit.contactName,
        phone: visit.phone,
        website: visit.website,
        status: visit.status,
        notes: visit.notes,
        visitedAt: visit.visitedAt,
      })),
    }),
  });

  if (!response.ok) {
    return { synced: 0, failed: pending.length };
  }

  const data = (await response.json()) as { syncedIds: string[] };
  for (const id of data.syncedIds) {
    await markVisitSynced(id);
  }

  await removeSyncedVisits();

  return {
    synced: data.syncedIds.length,
    failed: pending.length - data.syncedIds.length,
  };
}
