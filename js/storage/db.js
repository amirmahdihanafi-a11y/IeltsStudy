// Each edit reads the newest document inside its write transaction. Audio stays in a
// separate object store so typing in a draft never copies recording bytes.
const opening = new Promise((resolve, reject) => {
  const request = indexedDB.open('bandfolio', 1);
  request.onupgradeneeded = () => {
    request.result.createObjectStore('journal');
    request.result.createObjectStore('audio');
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
  request.onblocked = () => reject(Error('Close other Bandfolio tabs and reload.'));
});
export const defaults = () => ({
  profile: {track:'academic', current:6, target:7.5, minutes:60, exam:'', ready:false},
  lang:'en', feedbackLang:'en', theme:'light', start:new Date().toISOString(),
  lastBackup:'', day:1, drafts:{}, attempts:[], reviews:[], packs:{}, changes:{},
  cards:{}, words:{}, extras:{}, followups:{}
});
export let state = defaults();
function requestValue(request) {
  return new Promise((resolve,reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
function finished(tx) {
  return new Promise((resolve,reject) => {
    tx.oncomplete = resolve;
    tx.onabort = tx.onerror = () => reject(tx.error || Error('Storage write failed'));
  });
}
export async function edit(change, audio) {
  const db = await opening;
  const tx = db.transaction(audio ? ['journal','audio'] : ['journal'],'readwrite');
  const done = finished(tx);
  const store = tx.objectStore('journal');
  const next = await requestValue(store.get('state')) || defaults();
  change(next);
  store.put(next,'state');
  if (audio) {
    const blobs=tx.objectStore('audio');
    blobs.put(audio.blob,audio.key);
    if(audio.replaces){
      const inUse=[...next.attempts,...Object.values(next.drafts)].some(a=>a.answers?.some(q=>q.audio===audio.replaces));
      if(!inUse)blobs.delete(audio.replaces);
    }
  }
  await done;
  state = next;
}
export async function init() { await edit(() => {}); }
export async function getAudio(key) {
  return requestValue((await opening).transaction('audio').objectStore('audio').get(key));
}
function dataURL(blob) {
  return new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
export async function exportBackup() {
  const db = await opening;
  const tx = db.transaction(['journal','audio']);
  const audio = tx.objectStore('audio');
  const [journal,keys,blobs] = await Promise.all([
    requestValue(tx.objectStore('journal').get('state')),
    requestValue(audio.getAllKeys()), requestValue(audio.getAll())
  ]);
  const recordings = await Promise.all(blobs.map(async (b,i) => [keys[i],await dataURL(b)]));
  const now = new Date().toISOString();
  journal.lastBackup = now;
  const url = URL.createObjectURL(new Blob([JSON.stringify({format:'bandfolio-1',journal,recordings})],{type:'application/json'}));
  const a = document.createElement('a');
  a.href = url; a.download = 'bandfolio-'+now.slice(0,10)+'.json'; a.click();
  setTimeout(() => URL.revokeObjectURL(url),2000);
  await edit(s => {s.lastBackup=now;});
}
export async function importBackup(file,check) {
  const data = JSON.parse(await file.text());
  const s = data.journal;
  if (data.format !== 'bandfolio-1' || !s || !Array.isArray(data.recordings)) throw Error('Unknown backup format');
  for (const [k,v] of Object.entries(defaults())) {
    if (!Object.hasOwn(s,k) || s[k] === null || typeof s[k] !== typeof v || Array.isArray(s[k])!==Array.isArray(v))
      throw Error('Invalid backup field: '+k);
  }
  if (!['en','fa'].includes(s.lang) || !['en','fa'].includes(s.feedbackLang) || !['light','dark'].includes(s.theme) ||
      !['academic','general'].includes(s.profile.track) || !Number.isInteger(s.day) || s.day<1 || s.day>60)
    throw Error('Invalid profile or day');
  const audio = new Map();
  for (const [key,url] of data.recordings) {
    const m = typeof url==='string' && url.match(/^data:(audio\/[\w.+-]+(?:;[\w=.,-]+)*);base64,([A-Za-z0-9+/=]*)$/);
    if (!m || typeof key!=='string' || audio.has(key)) throw Error('Invalid recording');
    audio.set(key,new Blob([Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0))],{type:m[1]}));
  }
  check(s,audio);
  const tx = (await opening).transaction(['journal','audio'],'readwrite');
  const done = finished(tx);
  tx.objectStore('journal').put(s,'state');
  const store = tx.objectStore('audio'); store.clear();
  for (const [key,blob] of audio) store.put(blob,key);
  await done; state=s;
}
