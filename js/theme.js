'use strict';
/* theme.js: Dawn, day, dusk and night, plus the check-in calendar. */
/* ---------- time-of-day theme ---------- */
const PHASES = {dawn:[5,8],day:[8,17],dusk:[17,20],night:[20,29]};
function applyTheme(){
  const choice = local.get(KEY('theme')) || 'auto';
  const now = new Date(); let hr = now.getHours()+now.getMinutes()/60;
  let phase = choice;
  if (choice==='auto') phase = hr>=5&&hr<8?'dawn':hr>=8&&hr<17?'day':hr>=17&&hr<20?'dusk':'night';
  let o = 0;
  if (phase==='dawn'||phase==='dusk'){
    const [a,b]=PHASES[phase];
    // gradient swells toward the middle of the window, then fades
    o = choice==='auto' ? .35 + .5*Math.sin(Math.PI*(hr-a)/(b-a)) : .85;
  }
  const r=document.documentElement; r.dataset.phase=phase; r.style.setProperty('--wash-o', o.toFixed(2));
}
const greeting = () => { const hr=new Date().getHours(); return hr>=5&&hr<12?'Good morning':hr>=12&&hr<17?'Good afternoon':'Good evening'; };

/* ---------- schedule ---------- */
function upcoming(){
  const y=P(year()), today=new Date(); today.setHours(0,0,0,0);
  const ev=[];
  for(let m=1;m<=11;m++){ const d=new Date(y,m,1); const q=m%3===0; ev.push({date:d,title:q?'Quarterly review':'Monthly check-in'}); }
  ev.push({date:new Date(y,11,27),title:'Next annual review'});
  return ev.filter(e=>e.date>=today);
}

