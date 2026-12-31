'use strict';
/* app.js: Navigation: decides which screen to draw. Runs on load. */
/* ---------- router ---------- */
const ICON={home:'M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01',review:'M5 19l1-4L16 5l3 3L9 18l-4 1zM14 7l3 3',blueprint:'M5 4h10l4 4v12H5zM8 11h8M8 15h6',plan:'M4 7h16M4 12h11M4 17h7',checkins:'M5 12l4 4L19 6'};
const TABS=[['home','Dashboard'],['review','Review'],['blueprint','Blueprint'],['plan','Plan'],['checkins','Check-ins']];
for(const [id,label] of TABS){
  let icon=SKIN.icon?.(id);
  if(!icon){
    const NS='http://www.w3.org/2000/svg', p=document.createElementNS(NS,'path'); icon=document.createElementNS(NS,'svg');
    icon.setAttribute('viewBox','0 0 24 24'); icon.setAttribute('aria-hidden','true'); p.setAttribute('d',ICON[id]);
    for(const [a,v] of [['fill','none'],['stroke','currentColor'],['stroke-width',id==='home'?'3':'1.8'],['stroke-linecap','round'],['stroke-linejoin','round']]) p.setAttribute(a,v);
    icon.append(p);
  }
  $('#nav').append(h('a',{href:'#'+id,'data-tab':id},icon,h('span',{},label)));
}
SKIN.setup?.();
let lastRoute='';
function render(){
  const [view,arg]=(location.hash.slice(1)||'home').split('/');
  const V={home:viewHome,review:()=>viewReview(arg),blueprint:viewBlueprint,plan:viewPlan,checkins:viewCheckins,data:viewData,done:viewDone};
  const name=V[view]?view:'home', route=name+'/'+(arg||'');
  const F='main :is(button,a,input,select,textarea)', fi=[...document.querySelectorAll(F)].indexOf(document.activeElement);
  const y=scrollY, open=[...document.querySelectorAll('main details')].map(d=>d.open);
  $('#main').replaceChildren(...V[name]().filter(Boolean));   // skip empty slots
  document.body.dataset.view=name;
  for(const a of document.querySelectorAll('nav a')) a.dataset.tab===name?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
  if(route!==lastRoute){ scrollTo(0,0); lastRoute=route; const cur=$('.qlist [aria-current]'); if(cur){const l=$('.qlist'); l.scrollTop=cur.offsetTop-l.clientHeight/2;} }
  else { document.querySelectorAll('main details').forEach((d,i)=>d.open=!!open[i]); scrollTo(0,y); if(fi>=0) document.querySelectorAll(F)[fi]?.focus({preventScroll:true}); }
  status(syncNote);
  SKIN.afterRender?.(name);
}
addEventListener('hashchange',render);
let pending=false;
function refresh(){ const a=document.activeElement; if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)){pending=true;return;} pending=false; render(); }
addEventListener('focusout',()=>setTimeout(()=>{if(pending)refresh();},200));
applyTheme(); render();
/* re-check the clock every minute; redraw if dawn/day/dusk/night changed */
setInterval(()=>{const before=document.documentElement.dataset.phase; applyTheme(); if(document.documentElement.dataset.phase!==before) refresh();},60000);
/* ask the browser not to clear saved answers when space runs low */
navigator.storage?.persist?.();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){applyTheme();refresh();}});

