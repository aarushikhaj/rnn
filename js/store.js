// Newsletters saved on this phone (IndexedDB). Tiles and full bodies are kept apart so the feed opens fast.
let opening;
const open = () => opening ??= new Promise((ok, no) => {
  const r = indexedDB.open('newsfeed', 1);
  r.onupgradeneeded = () => {
    r.result.createObjectStore('tiles', { keyPath: 'id' });
    r.result.createObjectStore('bodies', { keyPath: 'id' });
  };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => { opening = null; no(r.error); };
});

async function run(mode, work) {
  const db = await open();
  return new Promise((ok, no) => {
    const t = db.transaction(['tiles', 'bodies'], mode);
    const r = work(t.objectStore('tiles'), t.objectStore('bodies'));
    t.oncomplete = () => ok(r?.result);
    t.onerror = t.onabort = () => no(t.error);
  });
}

export const tiles = () => run('readonly', t => t.getAll());
export const body = id => run('readonly', (_, b) => b.get(id));
export const save = (tile, body) => run('readwrite', (t, b) => { t.put(tile); b.put({ id: tile.id, ...body }); });
export const remove = ids => run('readwrite', (t, b) => { for (const id of ids) { t.delete(id); b.delete(id); } });
export const clear = () => run('readwrite', (t, b) => { t.clear(); b.clear(); });
