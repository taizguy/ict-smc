import type { PropAttemptState, PropReplayEvent } from '../../lib/studioChart/propChallengeEngine';

const PROP_DB_NAME = 'learnsmc_prop_sim_db';
const PROP_STORE_NAME = 'attempts';
const PROP_ACTIVE_KEY = 'learnsmc_prop_active_attempt_v1';
const abandonedAttemptIds = new Set<string>();

export async function computePropEventHash(
  prevHash: string,
  payload: string,
): Promise<string> {
  const input = `${prevHash}:${payload}`;
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    try {
      const data = new TextEncoder().encode(input);
      const digest = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .slice(0, 8)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      // Fallback below
    }
  }
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export async function appendPropEvent(
  attempt: PropAttemptState,
  event: Omit<PropReplayEvent, 'seq' | 'hash'>,
): Promise<PropAttemptState> {
  const seq = attempt.events.length + 1;
  const hash = await computePropEventHash(
    attempt.lastEventHash,
    `${seq}|${event.ts}|${event.type}|${event.equity.toFixed(2)}|${event.note}`,
  );
  const fullEvent: PropReplayEvent = { ...event, seq, hash };
  return {
    ...attempt,
    lastEventHash: hash,
    events: [...attempt.events.slice(-199), fullEvent],
  };
}

function openPropDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    try {
      const req = indexedDB.open(PROP_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(PROP_STORE_NAME)) {
          db.createObjectStore(PROP_STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('Failed to open Prop DB'));
      req.onblocked = () => reject(new Error('Prop DB blocked'));
    } catch (err) {
      reject(err instanceof Error ? err : new Error('Prop DB error'));
    }
  });
}

export async function savePropAttempt(attempt: PropAttemptState): Promise<void> {
  if (attempt.abandoned || abandonedAttemptIds.has(attempt.id)) return;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(PROP_ACTIVE_KEY, attempt.id);
    } catch {
      // Ignore storage quota / private mode failures
    }
  }
  try {
    const db = await openPropDb();
    try {
      if (attempt.abandoned || abandonedAttemptIds.has(attempt.id)) return;
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(PROP_STORE_NAME, 'readwrite');
        tx.objectStore(PROP_STORE_NAME).put(attempt);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error('Save failed'));
        tx.onabort = () => reject(tx.error ?? new Error('Save aborted'));
      });
    } finally {
      db.close();
    }
  } catch {
    // Graceful fallback when IndexedDB is unavailable
  }
}

export async function loadActivePropAttempt(): Promise<PropAttemptState | null> {
  if (typeof window === 'undefined') return null;
  let activeId: string | null = null;
  try {
    activeId = window.localStorage.getItem(PROP_ACTIVE_KEY);
  } catch {
    return null;
  }
  if (!activeId || abandonedAttemptIds.has(activeId)) {
    if (activeId && abandonedAttemptIds.has(activeId)) clearActivePropAttemptPointer();
    return null;
  }
  try {
    const db = await openPropDb();
    try {
      return await new Promise<PropAttemptState | null>((resolve) => {
        const tx = db.transaction(PROP_STORE_NAME, 'readonly');
        const req = tx.objectStore(PROP_STORE_NAME).get(activeId);
        req.onsuccess = () => {
          const found = (req.result as PropAttemptState | undefined) ?? null;
          if (found?.abandoned) {
            clearActivePropAttemptPointer();
            resolve(null);
            return;
          }
          resolve(found);
        };
        req.onerror = () => resolve(null);
      });
    } finally {
      db.close();
    }
  } catch {
    return null;
  }
}

export function clearActivePropAttemptPointer(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PROP_ACTIVE_KEY);
  } catch {
    // Ignore
  }
}

export async function abandonPropAttempt(attemptId?: string): Promise<void> {
  if (attemptId) abandonedAttemptIds.add(attemptId);
  clearActivePropAttemptPointer();
  if (!attemptId) return;
  try {
    const db = await openPropDb();
    try {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(PROP_STORE_NAME, 'readwrite');
        const store = tx.objectStore(PROP_STORE_NAME);
        const getReq = store.get(attemptId);
        getReq.onsuccess = () => {
          const existing = getReq.result as PropAttemptState | undefined;
          if (existing) {
            store.put({ ...existing, abandoned: true });
          }
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
        tx.onabort = () => resolve();
      });
    } finally {
      db.close();
    }
  } catch {
    // Ignore IndexedDB failures
  }
}
