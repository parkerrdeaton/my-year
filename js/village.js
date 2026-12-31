'use strict';
/* village.js: her skin. Draws the pixel scenery and leaves, and replaces the dashboard. */

/* icons from pixelarticons (MIT licence, see LICENSES.txt) */
const PIX = {
  'home': `<svg shape-rendering="crispEdges" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
  <path d="M4 20h16v2H4zm16-10h2v10h-2zM2 10h2v10H2zm2-2h2v2H4zm2-2h2v2H6zm2-2h2v2H8zm2-2h4v2h-4zm4 2h2v2h-2zm2 2h2v2h-2zm2 2h2v2h-2zM8 14h2v6H8zm2-2h4v2h-4zm4 2h2v6h-2z"/>
</svg>`,
  'review': `<svg shape-rendering="crispEdges" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24"><path d="M4 16H6V18H8V20H10V22H2V14H4V16ZM12 20H10V18H12V20ZM14 18H12V16H14V18ZM10 16H8V14H10V16ZM16 16H14V14H16V16ZM6 14H4V12H6V14ZM12 14H10V12H12V14ZM18 14H16V12H18V14ZM8 12H6V10H8V12ZM14 12H12V10H14V12ZM20 12H18V10H20V12ZM10 10H8V8H10V10ZM18 10H16V8H18V10ZM22 10H20V8H22V10ZM12 8H10V6H12V8ZM16 8H14V6H16V8ZM20 8H18V6H20V8ZM14 6H12V4H14V6ZM18 6H16V4H18V6ZM16 4H14V2H16V4Z"/></svg>`,
  'blueprint': `<svg shape-rendering="crispEdges" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
  <path d="M6 2h14v2H6zm0 18h14v2H6zM20 4h2v16h-2zM4 4h2v16H4z"/>
  <path d="M2 7h6v2H2zm0 4h6v2H2zm0 4h6v2H2zM16 4h2v16h-2z"/>
</svg>`,
  'plan': `<svg shape-rendering="crispEdges" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
  <path d="M4 2h2v20H4z"/>
  <path d="M4 4h16v2H4zm12 2h2v2h-2zm-2 2h2v2h-2zm2 2h2v2h-2zM4 12h16v2H4z"/>
</svg>`,
  'checkins': `<svg shape-rendering="crispEdges" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
  <path d="M4 2h16v2H4zm0 18h16v2H4zM2 4h2v16H2zm18 0h2v16h-2zM7 12h2v2H7zm2 2h2v2H9zm2-2h2v2h-2zm2-2h2v2h-2zm2-2h2v2h-2z"/>
</svg>`,
  'data': `<svg shape-rendering="crispEdges" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24">
<path d="M20 22H4V20H6V14H8V20H16V14H18V20H20V22ZM4 20H2V4H4V20ZM22 20H20V6H22V20ZM16 14H8V12H16V14ZM12 10H6V6H12V10ZM20 6H18V4H20V6ZM18 4H4V2H18V4Z"/>
</svg>`,
};
/* turn a string of SVG into real page elements */
const frag = html => { const t=document.createElement('template'); t.innerHTML=html; return t.content; };

/* a sprite is a list of rows; each letter is one square pixel, "." is empty */
function sprite(rows, colours, size){
  let rects='';
  rows.forEach((row,y)=>[...row].forEach((c,x)=>{ if(colours[c]) rects+=`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${colours[c]}"/>`; }));
  const w=Math.max(...rows.map(r=>r.length));
  return `<svg width="${w*size}" height="${rows.length*size}" viewBox="0 0 ${w} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}
const LEAF=['......dd','...ddddd','..dllldd','.dllldld','.dlldlld','.dldlldd','..dllld.','.d.ddd..','d.......'];
const ORB={
  sun:['..yyyy..','.yyyyyy.','yyyyyyyy','yyyyyyyy','yyyyyyyy','yyyyyyyy','.yyyyyy.','..yyyy..'],
  set:['..yyyy..','.yyyyyy.','yyyyyyyy','yyyyyyyy'],
  moon:['..yyy...','.yyy....','yyy.....','yyy.....','yyy.....','yyyy...y','.yyyyyy.','..yyyy..']
};

/* colours of the landscape for each time of day */
const LAND={
  dawn:{sky:['#f58a6b','#fba877','#ffc68a','#ffe3a8'],far:'#d98a86',near:'#a9707c',grass:'#8aa45c',flower:'#ffdf6b',cloud:'#ffe9dc',orb:'sun',glow:'#ffd75e',off:['#dbb49c','#f8e3d4'],hello:'Good morning!',line:'A warm start to'},
  day:{sky:['#8fd0ee','#a9dcef','#c4e8ee','#e3f2e4'],far:'#9fca74',near:'#77ad5e',grass:'#8fc463',flower:'#f2b632',cloud:'#fffbe9',orb:'sun',glow:'#ffd75e',off:['#cdbf9e','#efe6cc'],hello:'Good afternoon!',line:'A fresh page for'},
  dusk:{sky:['#343a7c','#4a56a0','#5a7fb8','#86bccb'],far:'#55689e',near:'#3a4d7e',grass:'#35606a',flower:'#c9b8ff',cloud:'#c3bdf0',orb:'set',glow:'#ffc4dc',off:['#666ca6','#404779'],hello:'Good evening!',line:'Wind down and look back.'},
  night:{sky:['#0d1230','#141c40','#1d2854','#2b3866'],far:'#24406a',near:'#1b3052',grass:'#21463c',flower:'#f2c65a',cloud:'#596396',orb:'moon',glow:'#fff3c4',stars:true,off:['#4a5277','#2c3455'],hello:'Good evening!',line:'A quiet moment for'}
};
const land = () => LAND[document.documentElement.dataset.phase] || LAND.day;

/* builds a very wide landscape; the screen shows the middle of it, so it fits any width */
function scenery(kind){
  const t=land(), px=6, cols=480, rows=kind==='home'?32:25;
  let seed=3; const rand=n=>(seed=(seed*16807)%2147483647)%n;   // same "random" picture every time
  let out='';
  const box=(x,y,w,h,c)=>out+=`<rect x="${x*px}" y="${y*px}" width="${w*px}" height="${h*px}" fill="${c}"/>`;
  t.sky.forEach((c,i)=>box(0,Math.floor(i*rows/4),cols,Math.floor(rows/4)+2,c));
  if(t.stars) for(let i=0;i<200;i++) box(rand(cols),rand(Math.floor(rows/2)),1,1,'#fff6c8');
  for(let cx=8,n=0;cx<cols;cx+=43,n++){ const cy=[4,7,2][n%3]; box(cx+2,cy,6,2,t.cloud); box(cx,cy+2,12,2,t.cloud); if(n%3<2) box(cx+1,cy+4,9,1,t.cloud); }
  for(const [colour,base,amp,period] of [[t.far,rows-12,6,26],[t.near,rows-8,4,18]])
    for(let x=0;x<cols;x++){ const k=(x%period)/period, top=base-Math.floor(amp*(1-Math.abs(2*k-1))); box(x,top,1,rows-top,colour); }
  box(0,rows-5,cols,5,t.grass);
  for(let i=0;i<110;i++){ const x=rand(cols-3), y=rows-1-rand(4); box(x+1,y-1,1,3,t.flower); box(x,y,3,1,t.flower); box(x+1,y,1,1,'#fff8d8'); }
  const el=h('div',{class:'scene '+kind,'aria-hidden':'true'});
  el.append(frag(`<svg viewBox="0 0 ${cols*px} ${rows*px}" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges">${out}</svg><span class="orb ${t.orb}">${sprite(ORB[t.orb],{y:t.glow},6)}</span>`));
  return el;
}
const leaf = (on,size) => sprite(LEAF, on?{d:'#3f7a58',l:'#8fc463'}:{d:land().off[0],l:land().off[1]}, size);

SKIN.icon = id => frag(PIX[id]).firstChild;
SKIN.setup = () => { const a=$('.tools a'); a.textContent=''; a.setAttribute('aria-label','Data and backup'); a.append(frag(PIX.data)); };
SKIN.titleIcon = () => frag(leaf(true,4)).firstChild;
SKIN.afterRender = view => { if(view==='review'||view==='done') $('#main').append(scenery('foot')); };

/* from October, offer the new review if she is still on last year's */
function newYearCard(){
  const next=defaultYear();
  if(next<=year()) return null;
  return h('section',{class:'card'},h('h2',{},`Ready for your ${next} review?`),h('p',{},`Your ${year()} answers are kept. You can switch back with the disk button.`),
    h('button',{class:'primary',style:'align-self:flex-start',onclick:()=>{put('settings',{...(get('settings')||{}),year:next},true);render();}},`Start ${next}`));
}

/* a nudge when there is real writing that no backup covers, at most once a week */
function backupCard(){
  const last=local.get(KEY('backup')), written=Object.entries(docs).filter(([id,d])=>/^y\d{4}_a_/.test(id)&&d.text);
  if(written.length<5) return null;
  if(last && (Date.now()-new Date(last)<7*864e5 || !written.some(([,d])=>d.updatedAt>last))) return null;
  return h('section',{id:'backupcard',class:'card'},h('h2',{},'Keep your answers safe'),h('p',{},last?'You have written more since your last backup.':'They live only on this phone. Save a backup copy.'),
    h('button',{style:'align-self:flex-start',onclick:async()=>{await backup();render();}},'Save a copy'));
}

SKIN.home = () => {
  const p=progress(), y=year(), t=land(), goalCount=goals().length, next=upcoming()[0];
  const leaves=h('div',{class:'leaves','aria-hidden':'true'});
  for(let i=0;i<p.total;i++) leaves.append(frag(leaf(i<p.done,2.5)));
  const tile=(id,name,sub,href)=>h('a',{class:'card',href},h('span',{class:'chip'},frag(PIX[id])),h('span',{},h('h3',{},name),h('span',{class:'small'},sub)));
  const nextHref = p.done<p.total ? '#review/'+steps()[firstOpen()].id : goalCount ? '#checkins' : '#plan';
  const nextText = p.done<p.total ? (p.done?'Continue your review':'Start your review') : goalCount ? 'Open your check-ins' : 'Choose your goals';
  return [scenery('home'), h('div',{class:'village'},
    h('div',{class:'title'},h('h1',{},greeting()+'!'),h('p',{},t.line.endsWith('.')?t.line:`${t.line} ${P(y)}.`)),
    installCard(),
    newYearCard(),
    backupCard(),
    h('a',{class:'btn primary',href:nextHref},nextText),
    h('section',{class:'card'},h('div',{class:'row',style:'justify-content:space-between'},h('h3',{},'Leaves gathered'),h('b',{},`${p.done} / ${p.total}`)),leaves),
    h('div',{class:'tiles'},
      tile('review','Review',`${p.done} of ${p.total}`,'#review/'+steps()[firstOpen()].id),
      tile('blueprint','Blueprint','Answers','#blueprint'),
      tile('plan','Plan',`${goalCount} ${goalCount===1?'goal':'goals'}`,'#plan'),
      tile('checkins','Check-ins',next?next.date.toLocaleDateString('en-US',{month:'short',day:'numeric'}):'Up to date','#checkins')),
    h('section',{class:'card inv'},h('h2',{},'How to use this'),
      h('p',{class:'answer'},'There is no doing this right. Write what comes into your head. This is time for you, so give it a few unhurried sittings. Your place is saved.'),
      h('p',{class:'answer'},'Then read it back in your Blueprint, pick about two goals in Plan, and take one small action on each the same day. Come back monthly and quarterly so the answers don’t get forgotten.'),
      h('p',{class:'small'},'Small, steady steps turn a good intention into a different year.')))];
};

/* keeps a copy of the app on the phone, so it opens without internet */
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
