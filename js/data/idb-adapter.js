// Adaptador de almacenamiento local sobre IndexedDB.
// Implementa la interfaz StorageAdapter (ver adapter.js). Un futuro adaptador
// remoto (cuentas + sincronización) puede implementar la misma interfaz.

// Las pruebas automáticas (tests/) usan una base de datos aparte para no tocar tus datos.
const DB_NAME = globalThis.NF_DB_NAME || 'neurofit';
const DB_VERSION = 1;
export const STORES = ['kv', 'results', 'sessions', 'assessments', 'reports'];

function req(r) {
  return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
}

export class IdbAdapter {
  async open() {
    if (!('indexedDB' in window)) throw new Error('Este navegador no admite IndexedDB.');
    this.db = await new Promise((resolve, reject) => {
      const r = indexedDB.open(DB_NAME, DB_VERSION);
      r.onupgradeneeded = () => {
        const db = r.result;
        if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        if (!db.objectStoreNames.contains('results')) {
          const s = db.createObjectStore('results', { keyPath: 'id' });
          s.createIndex('endedAt', 'endedAt'); s.createIndex('exerciseId', 'exerciseId'); s.createIndex('sessionId', 'sessionId');
        }
        if (!db.objectStoreNames.contains('sessions')) db.createObjectStore('sessions', { keyPath: 'id' }).createIndex('startedAt', 'startedAt');
        if (!db.objectStoreNames.contains('assessments')) db.createObjectStore('assessments', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('reports')) db.createObjectStore('reports', { keyPath: 'id' });
      };
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
      r.onblocked = () => reject(new Error('La base de datos está bloqueada por otra pestaña.'));
    });
    // Pide almacenamiento persistente para que el navegador no borre los datos.
    try { if (navigator.storage?.persist) await navigator.storage.persist(); } catch (e) { /* opcional */ }
    return this;
  }
  tx(store, mode = 'readonly') { return this.db.transaction(store, mode).objectStore(store); }
  get(store, key) { return req(this.tx(store).get(key)); }
  getAll(store) { return req(this.tx(store).getAll()); }
  async getAllKV() {
    const s = this.tx('kv'); const [keys, vals] = await Promise.all([req(s.getAllKeys()), req(s.getAll())]);
    return Object.fromEntries(keys.map((k, i) => [k, vals[i]]));
  }
  put(store, value, key) { return req(key !== undefined ? this.tx(store, 'readwrite').put(value, key) : this.tx(store, 'readwrite').put(value)); }
  delete(store, key) { return req(this.tx(store, 'readwrite').delete(key)); }
  clear(store) { return req(this.tx(store, 'readwrite').clear()); }
  async bulkPut(store, values) {
    const t = this.db.transaction(store, 'readwrite'); const s = t.objectStore(store);
    for (const v of values) store === 'kv' ? s.put(v.value, v.key) : s.put(v);
    return new Promise((res, rej) => { t.oncomplete = res; t.onerror = () => rej(t.error); });
  }
}
