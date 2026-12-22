// Lightweight IndexedDB media store for locally saved celebration photos & backgrounds.
// Keeps localStorage compact & prevents quota errors on large uploaded images.
// Falls back cleanly to inline Data URLs when IndexedDB is unavailable.

const DB_NAME = "sg-celebrations-db";
const DB_VERSION = 1;
const STORE_NAME = "assets";
const IDB_PREFIX = "idb:";

export function isIdbAvailable() {
  return typeof window !== "undefined" && typeof window.indexedDB !== "undefined";
}

function openDb() {
  return new Promise((resolve, reject) => {
    if (!isIdbAvailable()) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error("Failed to open IndexedDB"));
  });
}

export async function putAsset(key, dataUrl) {
  if (!isIdbAvailable() || !dataUrl) return null;
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(dataUrl, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    return `${IDB_PREFIX}${key}`;
  } catch {
    return null;
  }
}

export async function getAsset(ref) {
  if (!ref || !String(ref).startsWith(IDB_PREFIX) || !isIdbAvailable()) {
    return ref || "";
  }
  const key = String(ref).slice(IDB_PREFIX.length);
  try {
    const db = await openDb();
    const val = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result || "");
      req.onerror = () => reject(req.error);
    });
    db.close();
    return val || "";
  } catch {
    return "";
  }
}

export async function deleteAssetsByPrefix(prefix) {
  if (!isIdbAvailable() || !prefix) return;
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) return;
        if (String(cursor.key).startsWith(prefix)) {
          cursor.delete();
        }
        cursor.continue();
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore cleanup errors
  }
}

const SAFE_RASTER_DATA_URL = /^data:image\/(jpeg|jpg|png|webp);base64,/i;

// Offloads heavy inline Data URLs from a design record into IndexedDB, returning
// a compact localStorage-safe clone. Strictly rejects non-raster data URLs (e.g., SVG/HTML).
export async function offloadDesignImagesToIdb(record) {
  if (!record || !isIdbAvailable()) return record;
  const recordId = record.id || `tmp-${Date.now()}`;
  const clone = {
    ...record,
    elements: Array.isArray(record.elements)
      ? record.elements.map((el) => ({ ...el }))
      : [],
  };

  if (clone.customBgImage && SAFE_RASTER_DATA_URL.test(clone.customBgImage)) {
    const ref = await putAsset(`${recordId}-bg`, clone.customBgImage);
    if (ref) clone.customBgImage = ref;
  }

  for (let i = 0; i < clone.elements.length; i += 1) {
    const el = clone.elements[i];
    if (el.type === "photo" && el.src && SAFE_RASTER_DATA_URL.test(el.src)) {
      const ref = await putAsset(`${recordId}-photo-${el.id}`, el.src);
      if (ref) clone.elements[i] = { ...el, src: ref };
    }
  }
  return clone;
}

// Rehydrates any `idb:...` asset references back to Data URLs for editing/exporting.
export async function hydrateDesignImagesFromIdb(record) {
  if (!record) return record;
  const clone = {
    ...record,
    elements: Array.isArray(record.elements)
      ? record.elements.map((el) => ({ ...el }))
      : [],
  };

  if (clone.customBgImage && String(clone.customBgImage).startsWith(IDB_PREFIX)) {
    clone.customBgImage = await getAsset(clone.customBgImage);
  }

  for (let i = 0; i < clone.elements.length; i += 1) {
    const el = clone.elements[i];
    if (el.type === "photo" && el.src && String(el.src).startsWith(IDB_PREFIX)) {
      clone.elements[i] = { ...el, src: await getAsset(el.src) };
    }
  }
  return clone;
}
