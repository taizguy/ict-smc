const MEDIA_DB_NAME = 'learnsmc_journal_media_v1';
const MEDIA_STORE_NAME = 'screenshots';
const MEDIA_DB_VERSION = 1;

interface StoredScreenshotRecord {
  id: string;
  blob: Blob;
  createdAt: number;
  width: number;
  height: number;
}

function isIndexedDbAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbAvailable()) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(MEDIA_DB_NAME, MEDIA_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(MEDIA_STORE_NAME)) {
        db.createObjectStore(MEDIA_STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open media DB'));
  });
}

async function decodeImage(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; cleanup: () => void }> {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    return {
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      cleanup: () => bitmap.close(),
    };
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image decode failed'));
      el.src = objectUrl;
    });
    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

export async function compressScreenshotToWebp(
  file: File,
  maxWidth = 1440,
  quality = 0.82,
): Promise<{ blob: Blob; width: number; height: number }> {
  const decoded = await decodeImage(file);
  try {
    const scale = decoded.width > maxWidth ? maxWidth / decoded.width : 1;
    const width = Math.max(1, Math.round(decoded.width * scale));
    const height = Math.max(1, Math.round(decoded.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    ctx.drawImage(decoded.source, 0, 0, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) {
            resolve(result);
            return;
          }
          canvas.toBlob(
            (fallbackResult) => {
              if (fallbackResult) resolve(fallbackResult);
              else reject(new Error('Canvas encoding failed'));
            },
            'image/jpeg',
            quality,
          );
        },
        'image/webp',
        quality,
      );
    });
    return { blob, width, height };
  } finally {
    decoded.cleanup();
  }
}

export async function saveScreenshot(
  file: File,
): Promise<{ id: string; sizeBytes: number; width: number; height: number }> {
  const { blob, width, height } = await compressScreenshotToWebp(file);
  const id = `img_${crypto.randomUUID()}`;
  const db = await openMediaDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE_NAME, 'readwrite');
      const store = tx.objectStore(MEDIA_STORE_NAME);
      const record: StoredScreenshotRecord = {
        id,
        blob,
        createdAt: Date.now(),
        width,
        height,
      };
      store.put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB write failed'));
    });
    return { id, sizeBytes: blob.size, width, height };
  } finally {
    db.close();
  }
}

export async function getScreenshotBlob(id: string): Promise<Blob | null> {
  if (!isIndexedDbAvailable()) return null;
  const db = await openMediaDb();
  try {
    return await new Promise<Blob | null>((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE_NAME, 'readonly');
      const req = tx.objectStore(MEDIA_STORE_NAME).get(id);
      req.onsuccess = () => {
        const rec = req.result as StoredScreenshotRecord | undefined;
        resolve(rec?.blob ?? null);
      };
      req.onerror = () => reject(req.error ?? new Error('IndexedDB read failed'));
    });
  } finally {
    db.close();
  }
}

export async function getScreenshotObjectUrl(id: string): Promise<string | null> {
  const blob = await getScreenshotBlob(id);
  return blob ? URL.createObjectURL(blob) : null;
}

export async function deleteScreenshot(id: string): Promise<void> {
  if (!isIndexedDbAvailable()) return;
  const db = await openMediaDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE_NAME, 'readwrite');
      tx.objectStore(MEDIA_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB delete failed'));
    });
  } finally {
    db.close();
  }
}
