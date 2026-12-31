'use strict';
/* tour.js: The first-open walkthrough. */
/* first-open walkthrough: dims the app and spotlights one real control at a time */
const TOUR=[
  [null,'Welcome','Look back on this year, then plan the next one. Here is a quick tour.'],
  ['#homecard','Do this first','Add the app to your Home Screen and open it from that icon, so your answers stay in one place.'],
  ['nav a[data-tab="review"]','Review','Answer one question at a time. It saves as you type, and you can skip or come back.'],
  ['nav a[data-tab="blueprint"]','Blueprint','Your answers on one page, to reread. Pin the ones you want to keep at the top.'],
  ['nav a[data-tab="plan"]','Plan','Turn those answers into goals, small first actions and habits.'],
  ['nav a[data-tab="checkins"]','Check-ins','Tick off habits and look back each month, so the plan does not get forgotten.'],
  ['.tools a','Data','Save a backup copy of your answers here, or restore one.'],
  ['#help','Need this again?','Tap the question mark to replay the tour.']
];
let endTour=null;
function startTour(){
  if(endTour) return;
  const steps=TOUR.filter(t=>!t[0]||document.querySelector(t[0]));
  let i=0;
  const hole=h('div',{class:'hole'}), card=h('div',{class:'coach',role:'dialog','aria-modal':'true','aria-labelledby':'coachTitle'}), root=h('div',{class:'tour'},hole,card);
  const place=()=>{
    const sel=steps[i][0], t=sel&&document.querySelector(sel), W=document.documentElement.clientWidth, H=innerHeight;
    scrollTo(0,0); if(t&&t.closest('main')) t.scrollIntoView({block:H<700?'start':'nearest'});
    card.className='coach'+(t?'':' center'); card.style.left=card.style.top='';
    if(!t){ hole.style.cssText='left:50%;top:50%;width:0;height:0;border:0'; return; }
    const r=t.getBoundingClientRect(), pad=6;
    hole.style.cssText=`left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+2*pad}px;height:${r.height+2*pad}px`;
    const w=card.offsetWidth, ch=card.offsetHeight, x=Math.max(16,Math.min(W-w-16,r.left+r.width/2-w/2)), below=r.top+r.height/2<H/2;
    card.style.left=x+'px'; card.style.top=Math.max(16,Math.min(H-ch-16,below?r.bottom+22:r.top-ch-22))+'px';
    card.classList.add(below?'below':'above'); card.style.setProperty('--caret',Math.max(24,Math.min(w-24,r.left+r.width/2-x))+'px');
  };
  const show=()=>{
    const [,title,text]=steps[i], last=i===steps.length-1;
    const next=h('button',{class:'primary',onclick:()=>{ if(last) endTour(); else { i++; show(); } }},last?'Got it':'Next');
    card.replaceChildren(h('p',{class:'label'},`${i+1} of ${steps.length}`),h('h2',{id:'coachTitle'},title),h('p',{},text),
      h('div',{class:'coachrow'},last?h('span',{}):h('button',{class:'skip',onclick:()=>endTour()},'Skip tour'),next));
    place(); next.focus({preventScroll:true});
  };
  const key=e=>{ if(e.key==='Escape') endTour(); };
  endTour=()=>{ root.remove(); $('.wrap').inert=false; removeEventListener('resize',place); removeEventListener('keydown',key); removeEventListener('hashchange',endTour); endTour=null; local.set(KEY('tour'),true); };
  scrollTo(0,0); $('.wrap').inert=true; document.body.append(root);
  addEventListener('resize',place); addEventListener('keydown',key); addEventListener('hashchange',endTour);
  show();
}
$('.tools').append(h('button',{id:'help',class:'help','aria-label':'Replay the tour',onclick:()=>{ if(location.hash&&location.hash!=='#home'){ addEventListener('hashchange',()=>startTour(),{once:true}); location.hash='home'; } else startTour(); }},'?'));
if(!local.get(KEY('tour'))&&['','#home'].includes(location.hash)) document.fonts.ready.then(startTour);
