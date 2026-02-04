const DB_NAME = "chandan-pos";
const DB_VERSION = 1;
const CACHE_STORE = "cache";
const QUEUE_STORE = "queue";
const FALLBACK_PREFIX = "chandan-pos:";

const hasIndexedDb = typeof indexedDB !== "undefined";

let dbPromise = null;

function openDb() {
  if (!hasIndexedDb) return Promise.resolve(null);
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(CACHE_STORE)) {
        db.createObjectStore(CACHE_STORE, { keyPath: "key" });
      }
      if (!db.objectStoreNames.contains(QUEUE_STORE)) {
        db.createObjectStore(QUEUE_STORE, { keyPath: "id", autoIncrement: true });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return dbPromise;
}

function fallbackGet(key, defaultValue = null) {
  try {
    const raw = localStorage.getItem(`${FALLBACK_PREFIX}${key}`);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch (err) {
    return defaultValue;
  }
}

function fallbackSet(key, value) {
  localStorage.setItem(`${FALLBACK_PREFIX}${key}`, JSON.stringify(value));
}

export async function cacheGet(key, defaultValue = null) {
  if (!hasIndexedDb) return fallbackGet(key, defaultValue);
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(CACHE_STORE, "readonly");
    const store = tx.objectStore(CACHE_STORE);
    const req = store.get(key);
    req.onsuccess = () => {
      resolve(req.result ? req.result.value : defaultValue);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function cacheSet(key, value) {
  if (!hasIndexedDb) return fallbackSet(key, value);
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(CACHE_STORE, "readwrite");
    const store = tx.objectStore(CACHE_STORE);
    const req = store.put({ key, value });
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function queueAdd(item) {
  if (!hasIndexedDb) {
    const queue = fallbackGet("queue", []);
    const id = Date.now() + Math.floor(Math.random() * 1000);
    queue.push({ ...item, id });
    fallbackSet("queue", queue);
    return id;
  }

  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(QUEUE_STORE, "readwrite");
    const store = tx.objectStore(QUEUE_STORE);
    const req = store.add(item);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function queueGetAll() {
  if (!hasIndexedDb) return fallbackGet("queue", []);
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(QUEUE_STORE, "readonly");
    const store = tx.objectStore(QUEUE_STORE);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

export async function queueRemove(id) {
  if (!hasIndexedDb) {
    const queue = fallbackGet("queue", []);
    fallbackSet(
      "queue",
      queue.filter((item) => item.id !== id)
    );
    return;
  }

  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(QUEUE_STORE, "readwrite");
    const store = tx.objectStore(QUEUE_STORE);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function queueUpdate(id, patch) {
  if (!hasIndexedDb) {
    const queue = fallbackGet("queue", []);
    const next = queue.map((item) =>
      item.id === id ? { ...item, ...patch } : item
    );
    fallbackSet("queue", next);
    return;
  }

  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(QUEUE_STORE, "readwrite");
    const store = tx.objectStore(QUEUE_STORE);
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const existing = getReq.result;
      if (!existing) {
        resolve();
        return;
      }
      const updated = { ...existing, ...patch };
      const putReq = store.put(updated);
      putReq.onsuccess = () => resolve();
      putReq.onerror = () => reject(putReq.error);
    };
    getReq.onerror = () => reject(getReq.error);
  });
}

export async function queueClear() {
  if (!hasIndexedDb) {
    fallbackSet("queue", []);
    return;
  }

  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(QUEUE_STORE, "readwrite");
    const store = tx.objectStore(QUEUE_STORE);
    const req = store.clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}
