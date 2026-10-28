// الأغنية اللي يختارها الزبون من جهازه، قبل ما تطلع للسيرفر.
// localStorage ما يشيلش ملف، فنحطوها في IndexedDB بمفتاح: "draft" للدعوة الجديدة، و"order-<token>" لتعديل طلب.
// يستعملها: js/edit.js (يحفظ ويرفع) وjs/invite-page.js (المعاينة تسمعها من نفس الجهاز).
// لو المتصفح ما يخليش (وضع خاص)، كل دالة ترجع null وتكمل عادي.

const DB = "kroutline";
const STORE = "music";

function open() {
  return new Promise((resolve) => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function run(mode, fn) {
  const db = await open();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      // القراية ترجع الملف ولا null، والكتابة ترجع true
      tx.oncomplete = () => resolve(mode === "readonly" ? req.result ?? null : true);
      tx.onerror = tx.onabort = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

// { blob, name } ولا null
export const getMusic = (key) => run("readonly", (s) => s.get(key));
export const putMusic = (key, blob, name) => run("readwrite", (s) => s.put({ blob, name }, key));
export const dropMusic = (key) => run("readwrite", (s) => s.delete(key));
