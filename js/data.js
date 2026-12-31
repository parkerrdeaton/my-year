'use strict';
/* data.js: Export, import and backup. */
/* ---------- data in and out ---------- */
function exportObject(){
  const y=year(), pre=`y${y}_`;
  return {schema:'year-in-review/v1',exportedAt:new Date().toISOString(),year:y,planYear:y+1,
    answers:steps().flatMap(s=>s.fields.map(f=>({id:f.id,section:s.section,question:f.q,answer:ans(f.id),pinned:pinned(f.id),updatedAt:get(k('a_'+f.id))?.updatedAt||null}))),
    goals:goals().map(({key,...g})=>({id:key.slice(pre.length),...g})),
    habits:habits().map(({key,...g})=>({id:key.slice(pre.length),...g})),
    conversations:talks().map(({key,...g})=>({id:key.slice(pre.length),...g})),
    checkins:list(k('c_')).map(({key,...c})=>c),
    plan:get(k('plan'))||{}};
}
const toJSON=()=>JSON.stringify(exportObject(),null,2);
function toMarkdown(){
  const d=exportObject(); let out=`# ${d.year} annual review\n`, sec='';
  for(const a of d.answers){ if(!a.answer.trim())continue; if(a.section!==sec){sec=a.section;out+=`\n## ${sec}\n`;} out+=`\n### ${a.question}\n\n${a.answer}\n`; }
  if(d.goals.length){out+=`\n## ${d.planYear} goals\n`;for(const g of d.goals){out+=`\n### ${g.name}\n`;for(const [l,p] of [['Why','why'],['Subtract','subtract'],['Next action','action'],['Q1','q1'],['Q2','q2'],['Q3','q3'],['Q4','q4']])if(g[p])out+=`- ${l}: ${g[p]}\n`;}}
  if(d.habits.length){out+='\n## Habits\n';for(const x of d.habits)out+=`- ${x.type}: ${x.name}\n`;}
  if(d.conversations.length){out+='\n## Conversations\n';for(const t of d.conversations)out+=`- [${t.done?'x':' '}] ${t.name}\n`;}
  if(d.checkins.length){const w={g:'Green',y:'Yellow',r:'Red'};out+='\n## Check-ins\n';for(const c of d.checkins){out+=`\n### ${c.month}\n`;for(const [area,v] of Object.entries(c.areas||{}))out+=`- ${area}: ${w[v]||v}\n`;if(c.note)out+=`- Note: ${c.note}\n`;}}
  return out;
}
function toCSV(){
  const cell=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return `"${v.replaceAll('"','""')}"`;};
  return [['year','id','section','question','answer','pinned','updated_at'],...exportObject().answers.map(a=>[year(),a.id,a.section,a.question,a.answer,a.pinned,a.updatedAt])].map(r=>r.map(cell).join(',')).join('\r\n');
}
async function save(filename,data){ try{ await downloads.save({filename,data}); toast(downloads.verb+' '+filename); return true;}catch(e){ if(e?.code!=='declined') toast('That file could not be saved. Use Copy instead.'); return false; } }
/* one tap: the phone's Share menu if it can take a file, otherwise a normal download */
async function backup(){
  const name=`annual-review-${year()}.json`, text=toJSON();
  const file=new File([text],name,{type:'application/json'});
  if(CONFIG.share && navigator.canShare?.({files:[file]})){
    try{ await navigator.share({files:[file],title:'My year in review backup'}); }
    catch(e){ if(e.name==='AbortError' || !await save(name,text)) return; }
  } else if(!await save(name,text)) return;
  local.set(KEY('backup'),new Date().toISOString()); refresh();
}
async function copy(text){ try{await navigator.clipboard.writeText(text);toast('Copied');}catch{ const box=$('#copybox'); box.hidden=false; box.value=text; box.select(); toast('Select all and copy from the box below'); } }
function importJSON(text){
  let d; try{d=JSON.parse(text);}catch{return toast('That file is not valid JSON.');}
  if(d?.schema!=='year-in-review/v1'||!Number.isInteger(d.year)||!Array.isArray(d.answers)) return toast('That is not an export from this app.');
  const pre=`y${d.year}_`, ok=s=>typeof s==='string'&&/^[\w-]{1,60}$/.test(s);
  put('settings',{...(get('settings')||{}),year:d.year},true);
  let n=0;
  for(const a of d.answers) if(a&&ok(a.id)&&a.answer&&!get(pre+'a_'+a.id)?.text){put(pre+'a_'+a.id,{text:String(a.answer),pinned:!!a.pinned},true);n++;}
  for(const [arr,p] of [[d.goals,'g_'],[d.habits,'h_'],[d.conversations,'t_']]) for(const x of Array.isArray(arr)?arr:[]) if(x&&ok(x.id)&&!get(pre+x.id)){const {id,...rest}=x;put(pre+id,rest,true);n++;}
  for(const c of Array.isArray(d.checkins)?d.checkins:[]) if(c&&ok(c.month)&&!get(pre+'c_'+c.month)){put(pre+'c_'+c.month,c,true);n++;}
  for(const f of ['reread','scheduled']) if(d.plan?.[f]===true&&!get(pre+'plan')?.[f]){put(pre+'plan',{...(get(pre+'plan')||{}),[f]:true},true);n++;}
  toast(`Imported ${n} items. Existing entries were kept.`); render();
}
const yearChoices=()=>[...new Set([defaultYear()-1,defaultYear(),defaultYear()+1,year(),...Object.keys(docs).map(id=>+(/^y(\d{4})_/.exec(id)||[])[1]).filter(Boolean)])].sort();
let installState='unavailable';
function viewData(){
  const theme=local.get(KEY('theme'))||'auto', y=year();
  const fmt=(name,fn,ext)=>h('div',{class:'row fmt'},h('b',{style:'min-width:6rem'},name),h('button',{onclick:()=>copy(fn())},'Copy'),downloads?h('button',{class:'primary',onclick:()=>save(`annual-review-${y}.${ext}`,fn())},'Download .'+ext):null);
  const last=local.get(KEY('backup'));
  return [h('div',{class:'title'},h('h1',{},'Data and display'),h('p',{},syncNote+'. Export a backup after a big writing session.')),
    h('div',{class:'grid'},
      h('section',{class:'card c12'},h('h2',{},'Back up'),h('p',{},last?`Last copy made ${nice(new Date(last))}.`:'You have not saved a copy yet.'),h('div',{class:'row'},h('button',{class:'primary',onclick:backup},'Save a copy'))),
      h('section',{class:'card c6'},h('h2',{},'Export'),h('p',{class:'muted small'},'JSON is your backup file, used to restore. Markdown is for a notes app. CSV is for a spreadsheet (answers only).'),fmt('JSON',toJSON,'json'),fmt('Markdown',toMarkdown,'md'),fmt('CSV',toCSV,'csv'),h('textarea',{id:'copybox',hidden:true,readonly:true,'aria-label':'Text to copy'})),
      h('section',{class:'card c6'},h('h2',{},'Import'),h('label',{for:'imp'},'Restore from a JSON export'),h('input',{type:'file',id:'imp',accept:'.json,application/json',onchange:async e=>{const f=e.target.files[0];if(f)importJSON(await f.text());}}),h('p',{class:'muted small'},'Fills in what is missing and never overwrites what you have.')),
      h('section',{class:'card c6'},h('h2',{},'Appearance'),h('p',{class:'muted small'},'Auto uses this device’s clock: dawn 5 to 8 am, day 8 am to 5 pm, dusk 5 to 8 pm, night after that.'),
        h('div',{class:'row',role:'group','aria-label':'Theme'},['auto','dawn','day','dusk','night'].map(t=>h('button',{'aria-pressed':String(theme===t),onclick:()=>{local.set(KEY('theme'),t);applyTheme();render();}},t[0].toUpperCase()+t.slice(1))))),
      h('section',{class:'card c6'},h('h2',{},'Review year'),h('label',{for:'yr'},'Which year are you reviewing?'),h('select',{id:'yr',onchange:e=>{put('settings',{...(get('settings')||{}),year:+e.target.value},true);render();}},yearChoices().map(v=>{const o=h('option',{value:v},String(v));o.selected=v===y;return o;})),h('p',{class:'muted small'},'Each year is kept separately.')),
      installState==='available'?h('section',{class:'card c12'},h('h2',{},'Desktop app'),h('p',{},'Give this its own window and Dock icon.'),h('div',{class:'row'},h('button',{class:'primary',onclick:async()=>{await desktop.install.request();installState=await desktop.install.state();render();}},'Install as app'))):null)];
}

