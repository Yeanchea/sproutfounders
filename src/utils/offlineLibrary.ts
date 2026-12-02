import type { FounderProgressState, ResourceItem } from '../types';

const DB_NAME = 'sproutfounders_offline_db';
const DB_VERSION = 1;
const STORE_RESOURCES = 'offline_resources';
const STORE_DRAFTS = 'template_drafts';
const STORE_PROGRESS = 'local_progress';

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_RESOURCES)) {
        db.createObjectStore(STORE_RESOURCES, {keyPath: 'id'});
      }
      if (!db.objectStoreNames.contains(STORE_DRAFTS)) {
        db.createObjectStore(STORE_DRAFTS, {keyPath: 'resourceId'});
      }
      if (!db.objectStoreNames.contains(STORE_PROGRESS)) {
        db.createObjectStore(STORE_PROGRESS, {keyPath: 'key'});
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open offline database'));
  });
}

export async function saveResourceOffline(resource: ResourceItem): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_RESOURCES, 'readwrite');
      tx.objectStore(STORE_RESOURCES).put({
        ...resource,
        savedAt: new Date().toISOString(),
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = getOfflineResourceIdsFallback();
    existing.add(resource.id);
    localStorage.setItem('sf_offline_ids', JSON.stringify([...existing]));
  }
}

export async function removeResourceOffline(resourceId: string): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_RESOURCES, 'readwrite');
      tx.objectStore(STORE_RESOURCES).delete(resourceId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = getOfflineResourceIdsFallback();
    existing.delete(resourceId);
    localStorage.setItem('sf_offline_ids', JSON.stringify([...existing]));
  }
}

export async function loadOfflineResourceIds(): Promise<Set<string>> {
  try {
    const db = await openOfflineDb();
    return await new Promise<Set<string>>((resolve, reject) => {
      const tx = db.transaction(STORE_RESOURCES, 'readonly');
      const req = tx.objectStore(STORE_RESOURCES).getAllKeys();
      req.onsuccess = () => resolve(new Set((req.result as string[]) ?? []));
      req.onerror = () => reject(req.error);
    });
  } catch {
    return getOfflineResourceIdsFallback();
  }
}

function getOfflineResourceIdsFallback(): Set<string> {
  try {
    const raw = localStorage.getItem('sf_offline_ids');
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

export async function saveTemplateDraft(
  resourceId: string,
  fields: Record<string, string>,
): Promise<void> {
  try {
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_DRAFTS, 'readwrite');
      tx.objectStore(STORE_DRAFTS).put({
        resourceId,
        fields,
        updatedAt: new Date().toISOString(),
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    localStorage.setItem(`sf_draft_${resourceId}`, JSON.stringify(fields));
  }
}

export async function loadAllTemplateDrafts(): Promise<Record<string, Record<string, string>>> {
  try {
    const db = await openOfflineDb();
    return await new Promise<Record<string, Record<string, string>>>((resolve, reject) => {
      const tx = db.transaction(STORE_DRAFTS, 'readonly');
      const req = tx.objectStore(STORE_DRAFTS).getAll();
      req.onsuccess = () => {
        const result: Record<string, Record<string, string>> = {};
        for (const item of (req.result as { resourceId: string; fields: Record<string, string> }[]) ?? []) {
          result[item.resourceId] = item.fields;
        }
        resolve(result);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return {};
  }
}

export async function saveLocalProgress(progress: FounderProgressState): Promise<void> {
  try {
    localStorage.setItem('sf_founder_progress', JSON.stringify(progress));
    const db = await openOfflineDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PROGRESS, 'readwrite');
      tx.objectStore(STORE_PROGRESS).put({key: 'active', ...progress});
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback already saved to localStorage
  }
}

export async function loadLocalProgress(): Promise<FounderProgressState | null> {
  try {
    const db = await openOfflineDb();
    const fromIdb = await new Promise<FounderProgressState | null>((resolve, reject) => {
      const tx = db.transaction(STORE_PROGRESS, 'readonly');
      const req = tx.objectStore(STORE_PROGRESS).get('active');
      req.onsuccess = () => resolve((req.result as FounderProgressState) ?? null);
      req.onerror = () => reject(req.error);
    });
    if (fromIdb) return fromIdb;
  } catch {
    // Fallback to localStorage
  }
  try {
    const raw = localStorage.getItem('sf_founder_progress');
    return raw ? (JSON.parse(raw) as FounderProgressState) : null;
  } catch {
    return null;
  }
}
