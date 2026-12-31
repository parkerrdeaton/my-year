'use strict';
/* store.js: Small helpers, and everything to do with saving. */
/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
function h(tag, props, ...kids){
  const el = document.createElement(tag);
  for (const [k,v] of Object.entries(props||{})){
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
  return el;
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,6);
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const addDays = (d,n) => new Date(d.getFullYear(), d.getMonth(), d.getDate()+n);
const nice = d => d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.hidden=false; clearTimeout(toast.t); toast.t=setTimeout(()=>t.hidden=true,2600); }
const local = {get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};

/* ---------- store: one record per item, mirrored locally, synced privately ---------- */
const KEY = name => `${CONFIG.prefix}-${name}`;   // e.g. "myyear-docs"
let docs = local.get(KEY('docs')) || {};
let col = null, desktop = null;                 // only used by cloud.js
/* saving a file: the normal browser way (cloud.js swaps this out) */
let downloads = {verb:'Downloading', save: async ({filename,data}) => {
  const url=URL.createObjectURL(new Blob([data])), a=h('a',{href:url,download:filename});
  document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
}};
const timers = {}, chains = {}, dirty = new Set();
let syncNote = 'Saved on this device';
function status(t){ syncNote=t; const el=$('#status'); el.textContent=t; el.classList.toggle('bad', t.startsWith('Not saved')); }
function put(id, data, now){
  docs[id] = {...data, updatedAt:new Date().toISOString()};
  const ok = local.set(KEY('docs'), docs);
  if (!col) {
    if (ok) status('Saved on this device');
    else { status('Not saved! Back up now'); toast('This device could not save. Open Data and save a copy before closing.'); }
    return;
  }
  dirty.add(id); status('Saving…');
  clearTimeout(timers[id]);
  timers[id] = setTimeout(()=>push(id), now?0:900);
}
function push(id){
  chains[id] = (chains[id]||Promise.resolve()).then(async()=>{
    try { await col.doc(id).set(docs[id]); dirty.delete(id); if(!dirty.size) status('Saved to your account'); }
    catch(e){ status('Saved on this device only'); }
  });
}
const get = id => docs[id] && !docs[id].deleted ? docs[id] : null;
const list = prefix => Object.entries(docs).filter(([k,v])=>k.startsWith(prefix)&&!v.deleted).map(([k,v])=>({key:k,...v})).sort((a,b)=>a.key<b.key?-1:1);
const remove = id => put(id,{deleted:true},true);

const defaultYear = () => { const d=new Date(); return d.getMonth()>=9 ? d.getFullYear() : d.getFullYear()-1; };
const year = () => get('settings')?.year || defaultYear();
const k = s => `y${year()}_${s}`;
const ans = f => get(k('a_'+f))?.text || '';
const pinned = f => !!get(k('a_'+f))?.pinned;
function setAns(f, patch){
  if (!get('settings')?.year) put('settings',{...(get('settings')||{}),year:year()});
  put(k('a_'+f), {text:ans(f), pinned:pinned(f), ...patch});
}
const steps = () => STEPS(year());
const required = () => steps().filter(s=>!s.optional).flatMap(s=>s.fields);
const progress = () => { const all=required(), done=all.filter(f=>ans(f.id).trim()).length; return {done,total:all.length,pct:Math.round(done/all.length*100)}; };
const goals = () => list(k('g_'));
const habits = () => list(k('h_'));
const talks = () => list(k('t_'));

