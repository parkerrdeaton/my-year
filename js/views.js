'use strict';
/* views.js: One function per screen. */
/* ---------- views ---------- */
function dotRing(){
  const NS='http://www.w3.org/2000/svg', svg=document.createElementNS(NS,'svg');
  const {done,total}=progress();
  svg.setAttribute('viewBox','-120 -120 240 240'); svg.setAttribute('class','ring'); svg.setAttribute('role','img');
  svg.setAttribute('aria-label',`${done} of ${total} questions answered. Each large dot is one question.`);
  const dot=(r,a,size,op)=>{const c=document.createElementNS(NS,'circle');c.setAttribute('cx',(r*Math.sin(a)).toFixed(2));c.setAttribute('cy',(-r*Math.cos(a)).toFixed(2));c.setAttribute('r',size);c.setAttribute('opacity',op);svg.append(c);};
  [20,32,44,79,91,103,115].forEach((r,i)=>{const n=Math.round(r*.62);for(let j=0;j<n;j++)dot(r,j/n*Math.PI*2,r>100?.8:1.1,.45);});
  for(let i=0;i<total;i++) dot(62, i/total*Math.PI*2, i<done?3.6:1.3, i<done?1:.45);
  return svg;
}
const arrow = (href,label) => h('a',{class:'arrow',href,'aria-label':label},'↗');
const stat = (l,v,wide) => h('div',{class:'stat'+(wide?' wide':'')},h('span',{class:'label'},l),h('b',{},v));

/* shown until the app is opened from a Home Screen icon */
function installCard(){
  if(!CONFIG.installCard || matchMedia('(display-mode: standalone)').matches || navigator.standalone) return null;
  const ua=navigator.userAgent, apple=/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1), droid=/Android/.test(ua);
  const ios='tap Page Menu or Share, then Add to Home Screen', andr='tap ⋮, then Install and create shortcut';
  const how=apple?`In Safari, ${ios}.`:droid?`In Chrome, ${andr}.`:`iPhone: ${ios}. Android: ${andr}.`;
  return h('section',{id:'homecard',class:'card outline'},h('h2',{},'Before you write'),h('p',{},'Add this to your Home Screen and always open it from that icon. '+how));
}
function firstOpen(){ const i=steps().findIndex(s=>!s.optional&&s.fields.some(f=>!ans(f.id).trim())); return i<0?0:i; }
function viewHome(){
  if(SKIN.home) return SKIN.home();
  const p=progress(), y=year(), next=upcoming()[0];
  const start=new Date(P(y),0,1), end=new Date(P(y),11,31), today=new Date(); today.setHours(0,0,0,0);
  const toStart=Math.round((start-today)/864e5), left=Math.max(0,Math.round((end-today)/864e5)+1);
  const sec = ['Review','Memories','Plan','Final thoughts'].map(name=>{
    const fs=steps().filter(s=>s.section===name).flatMap(s=>s.fields), d=fs.filter(f=>ans(f.id).trim()).length;
    const i=steps().findIndex(s=>s.section===name);
    return h('section',{class:'card c3'},h('div',{class:'top'},h('h3',{},name),arrow('#review/'+steps()[i].id,'Open '+name)),
      h('p',{class:'muted small'},`${d} of ${fs.length} answered`),h('div',{class:'bar','aria-hidden':'true'},h('i',{style:`width:${d/fs.length*100}%`})));
  });
  const reviewDone = p.done===p.total;
  const nextStep = !reviewDone ? (p.done?'Continue your review':'Start your review') : !goals().length ? 'Choose your goals' : `${next?next.title:'All caught up'}`;
  const nextHref = !reviewDone ? '#review/'+steps()[firstOpen()].id : !goals().length ? '#plan' : '#checkins';
  return [
    installCard(),
    h('div',{class:'hero'},
      dotRing(),
      h('div',{},
        h('h1',{},greeting()+(CONFIG.name?`, ${CONFIG.name}`:'')),
        h('p',{class:'muted'},`Your ${y} review and ${P(y)} plan.`),
        h('p',{class:'pct',style:'margin-top:var(--s5)'},p.pct+'%'),
        h('p',{class:'muted small'},`of review completed • ${p.done} of ${p.total} questions`),
        h('div',{class:'stats'},
          stat(toStart>0?`${P(y)} starts in`:`Days left in ${P(y)}`, toStart>0?`${toStart} day${toStart>1?'s':''}`:String(left)),
          stat('Goals chosen', String(goals().length)),
          h('a',{class:'stat wide',href:nextHref,style:'text-decoration:none;display:block'},h('span',{class:'label'},reviewDone&&goals().length&&next?`Next up, ${nice(next.date)}`:'Next step'),h('b',{},nextStep+' →'))
        ))),
    h('div',{class:'grid'},sec,
      h('section',{class:'card inv c12'},h('h2',{},'How to use this'),
        h('p',{class:'answer'},'There is no doing this right. Write what comes into your head. This is time for you, so give it a few unhurried sittings. Your place is saved.'),
        h('p',{class:'muted answer'},'Then read it back in your Blueprint, pick about two goals in Plan, and take one small action on each the same day. Come back monthly and quarterly so the answers don’t get forgotten.'),
        h('p',{class:'small muted'},'Small, steady steps turn a good intention into a different year.')))
  ];
}

let listOpen=false;
/* memories are optional, so any one of them counts */
const isDone=s=>s.fields[s.id==='memories'?'some':'every'](f=>ans(f.id).trim());
function viewReview(id){
  const S=steps(); let i=S.findIndex(s=>s.id===id); if(i<0) i=firstOpen();
  const s=S[i];
  const go = j => { listOpen=false; location.hash='review/'+S[j].id; };
  const items=[]; let last='';
  S.forEach((st,j)=>{
    if(st.section!==last){ items.push(h('h3',{},st.section)); last=st.section; }
    const done=isDone(st);
    items.push(h('button',{class:done?'done':'', 'aria-current':j===i?'step':null, 'data-step':st.id, onclick:()=>go(j)}, st.short||st.q.replace(/ Write it out\.$/,'')));
  });
  const mark = () => { const b=$(`.qlist [data-step="${s.id}"]`); if(b) b.classList.toggle('done', isDone(s)); };
  const area = (f,extra) => h('textarea',{id:'f_'+f.id,class:extra,value:ans(f.id),placeholder:'Write what comes into your head…',
    oninput:e=>{setAns(f.id,{text:e.target.value});mark();},
    onkeydown:e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&i<S.length-1)go(i+1);}});
  let body;
  if(s.id==='memories') body=h('div',{class:'mem'},s.fields.map(f=>h('div',{},h('label',{for:'f_'+f.id},f.q),h('input',{type:'text',id:'f_'+f.id,value:ans(f.id),oninput:e=>{setAns(f.id,{text:e.target.value});mark();}}))));
  else body=h('div',{class:'stack'}, area(s.fields[0],''),
    s.fields[1] ? h('div',{},h('label',{for:'f_'+s.fields[1].id,class:'big',style:'margin-bottom:var(--s3)'},s.fields[1].q), area(s.fields[1],'follow')) : null);
  if(s.fields.length===1) body.querySelector('textarea')?.setAttribute('aria-label',s.q);
  else if(s.id!=='memories') body.querySelector('textarea').setAttribute('aria-label',s.q);
  return [h('div',{class:'review'},
    h('aside',{class:'qlist'+(listOpen?' open':''),'aria-label':'All questions'},items),
    h('section',{class:'stage'},
      h('div',{class:'row',style:'justify-content:space-between'},h('span',{class:'label'},`${s.section} · ${i+1} of ${S.length}`),
        h('button',{class:'listbtn',onclick:()=>{listOpen=!listOpen;render();}},listOpen?'Hide questions':'All questions')),
      h('div',{class:'bar','aria-hidden':'true'},h('i',{style:`width:${(i+1)/S.length*100}%`})),
      h('h1',{},SKIN.titleIcon?.(), s.q), s.hint?h('p',{class:'muted'},s.hint):null, body,
      h('div',{class:'row',style:'justify-content:space-between'},
        h('span',{}),
        h('div',{class:'row'},
          h('button',{disabled:i===0,onclick:()=>go(i-1)},'Back'),
          i<S.length-1?h('button',{class:'primary',onclick:()=>go(i+1)},'Next question'):h('a',{class:'btn primary',href:'#done'},'Finish review'))),
      h('p',{class:'status'},'Skipping is fine.'+(matchMedia('(pointer:fine)').matches?' ⌘ or Ctrl + Enter moves on.':''))))];
}

const stepOf = f => steps().find(s=>s.fields.some(x=>x.id===f));
function quote(f,label,cls){
  const t=ans(f).trim();
  return h('div',{}, label?h('p',{class:'label'},label):null, t?h('p',{class:cls||'answer'},t):h('p',{class:'muted small'},'Not answered yet. ',h('a',{href:'#review/'+stepOf(f).id},'Answer it')));
}
/* "Every answer": sections fold open, one answer shows at a time, search looks everywhere.
   These three variables remember what is open while the screen redraws. */
let query='', openSection=null, openAnswer=null;
const SECTIONS=['Review','Memories','Plan','Final thoughts','Notes'];
function everyAnswer(){
  const list=h('div',{class:'folds'});
  const questions=name=>steps().filter(s=>s.section===name).flatMap(s=>s.fields);
  const row=f=>{
    const text=ans(f.id).trim(), open=openAnswer===f.id;
    const btn=h('button',{class:'fold-q'+(text?'':' empty'),'aria-expanded':String(open),'data-key':f.id,onclick:()=>{openAnswer=open?null:f.id;draw(f.id);}},h('span',{},f.q),h('span',{'aria-hidden':'true'},open?'▾':'▸'));
    if(!open) return btn;
    return h('div',{class:'fold-open'},btn,h('p',{class:'answer'},text||'Not answered yet.'),
      h('div',{class:'row'},text?pinBtn(f.id):null,h('a',{class:'btn',href:'#review/'+stepOf(f.id).id},text?'Edit':'Answer it')));
  };
  const draw=focusKey=>{
    const q=query.trim().toLowerCase();
    if(q){
      const hits=SECTIONS.flatMap(questions).filter(f=>(f.q+' '+ans(f.id)).toLowerCase().includes(q));
      list.replaceChildren(...(hits.length?hits.map(row):[h('p',{class:'muted'},'No answers match that search.')]));
    } else {
      list.replaceChildren(...SECTIONS.map(name=>{
        const qs=questions(name), open=openSection===name;
        return h('div',{},h('button',{class:'fold-s','aria-expanded':String(open),'data-key':name,onclick:()=>{openSection=open?null:name;openAnswer=null;draw(name);}},
          h('b',{},name),h('span',{},`${qs.filter(f=>ans(f.id).trim()).length} of ${qs.length} ${open?'▾':'▸'}`)), open?h('div',{},qs.map(row)):null);
      }));
    }
    if(focusKey) list.querySelector(`[data-key="${focusKey}"]`)?.focus({preventScroll:true});
  };
  draw();
  return h('section',{class:'card c12'},h('h2',{},'Every answer'),h('p',{class:'muted small'},'Tap a section to open it.'),
    h('input',{type:'text',id:'search','aria-label':'Search your answers',placeholder:'Search all your answers',value:query,oninput:e=>{query=e.target.value;openAnswer=null;draw();}}),list);
}
function pinBtn(f){
  const on=pinned(f);
  return h('button',{'aria-pressed':String(on),'aria-label':(on?'Unpin: ':'Pin to top: ')+steps().flatMap(s=>s.fields).find(x=>x.id===f).q,style:'align-self:flex-start;margin-top:var(--s2)',onclick:()=>{setAns(f,{pinned:!on});toast(on?'Unpinned':'Pinned to the top of your Blueprint');render();}},on?'★ Pinned':'☆ Pin to top');
}
function viewBlueprint(){
  const pq=(f,label,cls)=>{const el=quote(f,label,cls); if(ans(f).trim()) el.append(pinBtn(f)); return el;};
  const tile=(cls,title,first,...parts)=>h('section',{class:'card '+cls},h('div',{class:'top'},h('h2',{},title),arrow('#review/'+stepOf(first).id,'Edit '+title)),...parts);
  const pins=steps().flatMap(s=>s.fields).filter(f=>pinned(f.id)&&ans(f.id).trim());
  const mems=steps().find(s=>s.id==='memories').fields.filter(f=>ans(f.id).trim());
  return [h('div',{class:'title'},h('h1',{},'Blueprint'),h('p',{},`The parts of your review worth rereading during ${P(year())}.`)),
    h('div',{class:'grid'},
      pins.length?h('section',{class:'card c12'},h('h2',{},'Pinned'),pins.map(f=>h('div',{},h('p',{class:'label'},f.q),h('p',{class:'answer'},ans(f.id)),pinBtn(f.id)))):null,
      tile('inv c8',`${P(year())} is a success if`,'success',pq('success',null,'answer big')),
      tile('c4','Who to become','become',pq('become')),
      tile('outline c6','Advice to myself','advice',pq('advice',null,'answer big')),
      tile('c6','Habits to start and stop','habits',pq('habits'),pq('system','What already worked')),
      tile('c4','More of','more',pq('more'),pq('wish','85-year-old me wishes for')),
      tile('c4','Less of','less',pq('less'),pq('waste2','How to prevent it')),
      tile('outline c4','Do not do this','miserable',pq('miserable','What would make 85-year-old me miserable')),
      tile('c6','A great day','greatday',pq('greatday','Makes it great'),pq('badday','Ruins it')),
      tile('c6 notch','Ideal normal day','ideal',pq('ideal')),
      tile('c4','Real productivity','realprod',pq('realprod','Counts more than I think'),pq('fakeprod','Only looks productive')),
      tile('c4','Lessons','lessons',pq('lessons')),
      tile('c4','My people','people',pq('people'),pq('people2','See them more by')),
      mems.length?h('section',{class:'card inv c12'},h('h2',{},`Memories of ${year()}`),h('div',{class:'mem'},mems.map(f=>h('div',{},h('p',{class:'label'},f.q),h('p',{class:'answer'},ans(f.id)))))):null,
      ans('notes').trim()?tile('c12','Notes','notes',pq('notes')):null,
      everyAnswer())];
}

/* text field bound to one property of a record */
function bound(rec,prop,label,multi){
  const id=`${rec.key}_${prop}`;
  const el=h(multi?'textarea':'input',{id,type:multi?null:'text',value:rec[prop]||'',style:multi?'min-height:5rem':null,oninput:e=>{const {key,...d}={key:rec.key,...get(rec.key)};put(key,{...d,[prop]:e.target.value});}});
  return h('div',{},h('label',{for:id},label),el);
}
const patch=(key,p)=>put(key,{...get(key),...p},true);
function adder(placeholder,onAdd,id){
  const input=h('input',{type:'text',id,placeholder,'aria-label':placeholder,style:'flex:1 1 8rem;width:auto'});
  const add=()=>{const v=input.value.trim();if(!v)return;onAdd(v);render();document.getElementById(id)?.focus();};
  input.addEventListener('keydown',e=>{if(e.key==='Enter')add();});
  return h('div',{class:'row'},input,h('button',{onclick:add},'Add'));
}
const context=(f,label)=>ans(f).trim()?h('details',{},h('summary',{class:'small',style:'cursor:pointer;min-height:2.75rem;font-weight:600'},label),h('p',{class:'answer muted'},ans(f))):null;

/* first tap asks, second tap removes */
const removeBtn=(key,label)=>h('button',{'aria-label':'Remove '+label,onclick:e=>{
  const b=e.currentTarget;
  if(b.dataset.sure){remove(key);render();return;}
  b.dataset.sure=1;b.textContent='Confirm remove';b.setAttribute('aria-label','Confirm remove '+label);
  setTimeout(()=>{delete b.dataset.sure;b.textContent='Remove';b.setAttribute('aria-label','Remove '+label);},5000);
}},'Remove');
/* swaps the line for a text box; an empty name changes nothing */
const renameBtn=(key,label)=>h('button',{'aria-label':'Rename '+label,onclick:e=>{
  const input=h('input',{type:'text',value:get(key).name,'aria-label':'New name for '+label,style:'flex:1 1 10rem;width:auto'});
  const save_=()=>{const v=input.value.trim();if(v)patch(key,{name:v});render();};
  input.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();save_();}if(ev.key==='Escape')render();});
  e.currentTarget.closest('[data-item]').replaceChildren(input,h('button',{class:'primary',onclick:save_},'Save'),h('button',{onclick:()=>render()},'Cancel'));
  input.focus();
}},'Rename');

function viewPlan(){
  const G=goals(), H=habits(), T=talks(), y=P(year()), meta=get(k('plan'))||{};
  const flags=[!!meta.reread, G.length>0, G.length>0&&G.every(g=>g.done), H.length>0, T.length>0&&T.every(t=>t.done), !!meta.scheduled];
  const names=['Read it all back','Pick about two goals','Take one small action on each','Set your habits','Have the conversations','Book your check-ins'];
  const overview=h('div',{class:'grid',style:'margin-bottom:var(--s6)'},names.map((n,j)=>h('button',{class:'card c4 '+(flags[j]?'inv':'outline'),style:'align-items:flex-start;text-align:left;border-radius:var(--r3);min-height:6rem;justify-content:space-between',onclick:()=>document.getElementById('p'+(j+1)).scrollIntoView({behavior:'smooth'})},h('span',{},`(0${j+1})${flags[j]?'  ✓ done':''}`),h('span',{style:'font-size:var(--t-lg);line-height:1.3'},n))));
  const sec=(n,...c)=>h('section',{class:'card c12',id:'p'+n,style:'scroll-margin-top:var(--s4)'},h('h2',{},`${n}. ${names[n-1]}`),...c);
  const check=(label,val,fn)=>h('label',{class:'check'},h('input',{type:'checkbox',checked:val,onchange:e=>{fn(e.target.checked);render();}}),label);
  const goalCards=G.map(g=>h('div',{class:'card outline'},
    h('div',{class:'row','data-item':true,style:'justify-content:space-between'},h('h3',{},g.name),h('div',{class:'row'},renameBtn(g.key,g.name),removeBtn(g.key,g.name))),
    bound(g,'why','Why this one matters'),
    bound(g,'subtract','What I will subtract to make room'),
    h('div',{class:'mem'},[1,2,3,4].map(q=>bound(g,'q'+q,`Q${q} ${y} milestone`)))));
  const actions=G.map(g=>h('div',{class:'card outline'},h('h3',{},g.name),bound(g,'action','Next physical action (something you could do today)'),check('Done',g.done,v=>patch(g.key,{done:v}))));
  const addHabit=(type)=>v=>put(k('h_'+uid()),{name:v,type,log:[]},true);
  return [h('div',{class:'title'},h('h1',{},'Action plan'),h('p',{},'What to do once the questions are answered. Set aside an hour for this.')),overview,
    h('div',{class:'grid'},
      sec(1,h('p',{class:'answer'},'Open the Blueprint and read the whole thing once. Pin anything that surprises you or keeps repeating.'),h('div',{class:'row'},h('a',{class:'btn',href:'#blueprint'},'Open Blueprint')),check('I have read it back',meta.reread,v=>put(k('plan'),{...meta,reread:v},true))),
      sec(2,h('p',{class:'answer muted'},'Focus is a gift to yourself. List what you want, then narrow it to the one or two goals that matter most. There is room for three at most.'),
        context('success',`Your success answer for ${y}`),context('unfinished','What you didn’t finish'),context('wish','What 85-year-old you wishes for'),
        goalCards, G.length<3?adder('Name a goal',v=>put(k('g_'+uid()),{name:v},true),'newGoal'):h('p',{class:'muted'},'Three goals is the limit. Remove one to add another.')),
      sec(3,h('p',{class:'answer muted'},'Move each goal from “going to” to “doing” while you are still here.'),G.length?actions:h('p',{class:'muted'},'Add a goal in step 2 first.')),
      sec(4,h('p',{class:'answer muted'},'Track them on the Check-ins tab. A missed day is fine. Just aim never to miss two in a row.'),context('habits','Your habits answer'),context('system','The system that already worked'),
        H.map(x=>h('div',{class:'row','data-item':true,style:'justify-content:space-between'},h('span',{},h('b',{},x.type==='stop'?'Stop: ':'Start: '),x.name),h('div',{class:'row'},renameBtn(x.key,'habit '+x.name),removeBtn(x.key,'habit '+x.name)))),
        adder('A habit to start',addHabit('start'),'newStart'),adder('A habit to stop',addHabit('stop'),'newStop')),
      sec(5,context('talks','Your conversations answer'),T.map(t=>h('div',{class:'row','data-item':true,style:'justify-content:space-between'},check(t.name,t.done,v=>patch(t.key,{done:v})),h('div',{class:'row'},renameBtn(t.key,t.name),removeBtn(t.key,t.name)))),adder('Who, and about what',v=>put(k('t_'+uid()),{name:v,done:false},true),'newTalk')),
      sec(6,h('p',{class:'answer muted'},`Monthly: rate each life area. Quarterly (April, July, October): keep, change or drop each goal. Late December: do this review again.`),
        h('div',{class:'row'},
          h('a',{class:'btn',target:'_blank',rel:'noopener',href:gcal('Monthly check-in',`${y}0201`,'RRULE:FREQ=MONTHLY;COUNT=11')},'Add monthly to Google Calendar'),
          h('a',{class:'btn',target:'_blank',rel:'noopener',href:gcal('Annual review',`${y}1227`)},'Add next annual review'),
          downloads?h('button',{onclick:()=>save(`check-ins-${y}.ics`,ics())},'Download calendar file (.ics)'):null),
        h('p',{class:'small muted'},'Each monthly event on April 1, July 1 and October 1 is your quarterly review.'),
        check('My check-ins are on the calendar',meta.scheduled,v=>put(k('plan'),{...meta,scheduled:v},true))))];
}
const nextDay = s => { const d=new Date(+s.slice(0,4),+s.slice(4,6)-1,+s.slice(6)+1); return iso(d).replaceAll('-',''); };
function gcal(title,date,rule){ const u=new URL('https://calendar.google.com/calendar/render'); u.searchParams.set('action','TEMPLATE'); u.searchParams.set('text',title); u.searchParams.set('dates',`${date}/${nextDay(date)}`); if(rule)u.searchParams.set('recur',rule); return u.href; }
function ics(){
  const stamp=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
  const y=P(year());
  const ev=upcomingAll().map(e=>{const d=iso(e.date).replaceAll('-','');return ['BEGIN:VEVENT',`UID:${d}-${y}@year-in-review`,`DTSTAMP:${stamp}`,`DTSTART;VALUE=DATE:${d}`,`DTEND;VALUE=DATE:${nextDay(d)}`,`SUMMARY:${e.title}`,'END:VEVENT'].join('\r\n');});
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//year-in-review//EN',...ev,'END:VCALENDAR',''].join('\r\n');
}
function upcomingAll(){ const y=P(year()); const e=[]; for(let m=1;m<=11;m++)e.push({date:new Date(y,m,1),title:m%3===0?'Quarterly review':'Monthly check-in'}); e.push({date:new Date(y,11,27),title:'Next annual review'}); return e; }

/* a new habit is not "missed" before it was created */
function missedTwo(x){ const t=new Date(); const a=iso(addDays(t,-1)), b=iso(addDays(t,-2)); return (x.log||[]).some(d=>d<b) && !(x.log||[]).includes(a) && !(x.log||[]).includes(b); }
let month=null;
function viewCheckins(){
  const y=P(year()), H=habits(), G=goals(), now=new Date();
  if(!month||!month.startsWith(String(y))) month = now.getFullYear()===y ? iso(now).slice(0,7) : `${y}-01`;
  const c = get(k('c_'+month)) || {areas:{},note:'',goals:{}};
  const save_=p=>put(k('c_'+month),{...(get(k('c_'+month))||{areas:{},goals:{}}),month,...p},true);
  const habitCard=x=>{
    const days=[...Array(14)].map((_,j)=>addDays(now,j-13));
    return h('div',{class:'stack',style:'gap:var(--s2)'},
      h('div',{class:'row'},h('b',{},(x.type==='stop'?'Stayed off: ':'')+x.name), missedTwo(x)?h('span',{class:'pill r'},'Missed two days. Restart today.'):null),
      h('div',{class:'days'},days.map(d=>{const key=iso(d),on=(x.log||[]).includes(key);return h('button',{'aria-pressed':String(on),'aria-label':`${x.name}, ${nice(d)}`,onclick:()=>{const log=new Set(get(x.key).log||[]);on?log.delete(key):log.add(key);patch(x.key,{log:[...log].sort()});render();}},h('span',{},'SMTWTFS'[d.getDay()]),h('span',{},String(d.getDate())));})));
  };
  const rate=(area)=>h('div',{},h('p',{class:'label'},area),h('div',{class:'row',role:'group','aria-label':area},[['g','Green'],['y','Yellow'],['r','Red']].map(([v,l])=>h('button',{'aria-pressed':String(c.areas?.[area]===v),onclick:()=>{save_({areas:{...c.areas,[area]:v}});render();}},l))));
  const quarter=['01','04','07','10'].includes(month.slice(5)) && month.slice(5)!=='01';
  const months=[...Array(12)].map((_,m)=>`${y}-${String(m+1).padStart(2,'0')}`);
  const mname=m=>new Date(+m.slice(0,4),+m.slice(5)-1,1).toLocaleDateString('en-US',{month:'long',year:'numeric'});
  const history=list(k('c_'));
  const word={g:'Green',y:'Yellow',r:'Red'};
  const reds=AREAS.filter(a=>c.areas?.[a]==='r');
  return [h('div',{class:'title'},h('h1',{},'Check-ins'),h('p',{},`Where the review turns into ${y}.`)),
    h('div',{class:'grid'},
      h('section',{class:'card c6'},h('h2',{},'Habits, last 14 days'),H.length?H.map(habitCard):h('p',{class:'muted'},'No habits yet. ',h('a',{href:'#plan'},'Add them in your plan'))),
      h('section',{class:'card c6'},h('h2',{},'Monthly check-in'),
        h('div',{},h('label',{for:'month'},'Month'),h('select',{id:'month',onchange:e=>{month=e.target.value;render();}},months.map(m=>{const o=h('option',{value:m},mname(m));o.selected=m===month;return o;}))),
        AREAS.map(rate),
        reds.length?h('p',{class:'answer'},`Zoom in on the reds (${reds.join(', ')}). What is one thing that would move it to yellow?`):null,
        h('div',{},h('label',{for:'cnote'},'What happened, and what changes next month?'),h('textarea',{id:'cnote',value:c.note||'',oninput:e=>put(k('c_'+month),{...(get(k('c_'+month))||{areas:{},goals:{}}),month,note:e.target.value})}))),
      G.length?h('section',{class:'card c12'},h('h2',{},quarter?'Quarterly review: due this month':'Quarterly review'),h('p',{class:'muted answer'},`Keep, change or drop each goal. Saved under ${mname(month)}.`),
        G.map(g=>h('div',{class:'row',style:'justify-content:space-between'},h('span',{},h('b',{},g.name),g.action?h('span',{class:'muted small'},'  Next action: '+g.action):null),
          h('div',{class:'row',role:'group','aria-label':g.name},['Keep','Change','Drop'].map(v=>h('button',{'aria-pressed':String(c.goals?.[g.key]===v),onclick:()=>{save_({goals:{...c.goals,[g.key]:v}});render();}},v)))))):null,
      h('section',{class:'card inv c12'},h('h2',{},'Read this before you rate anything'),quote('advice','Your advice to yourself','answer big'),quote('success',`What makes ${y} a success`)),
      history.length?h('section',{class:'card c12'},h('h2',{},'History'),h('div',{class:'scroll'},h('table',{},h('thead',{},h('tr',{},h('th',{},'Month'),AREAS.map(a=>h('th',{},a)),h('th',{},'Note'))),
        h('tbody',{},history.map(r=>h('tr',{},h('td',{},mname(r.month)),AREAS.map(a=>h('td',{},r.areas?.[a]?h('span',{class:'pill '+r.areas[a]},word[r.areas[a]]):'–')),h('td',{style:'white-space:normal;min-width:12rem'},r.note||''))))))):null)];
}

/* ---------- finish screen ---------- */
function viewDone(){
  const p=progress(), tomorrow=iso(addDays(new Date(),1)).replaceAll('-','');
  const step=(n,title,text,...actions)=>h('section',{class:'card c4'},h('span',{class:'label'},`Step ${n}`),h('h2',{},title),h('p',{},text),h('div',{class:'row'},actions));
  return [h('div',{class:'title'},h('h1',{},p.done===p.total?'You did it!':'Nice work so far'),h('p',{},`${p.done} of ${p.total} questions answered. Three small things finish the job.`)),
    h('div',{class:'grid'},
      step(1,'Save a copy','Keep a backup somewhere safe, such as your email or cloud storage.',h('button',{class:'primary',onclick:backup},'Save a copy')),
      step(2,'Read it back','See your answers gathered on one page.',h('a',{class:'btn',href:'#blueprint'},'Open Blueprint')),
      step(3,'Choose your goals','Do it now, or give yourself a nudge for tomorrow.',h('a',{class:'btn',href:'#plan'},'Pick goals'),
        h('a',{class:'btn',target:'_blank',rel:'noopener',href:gcal('Pick my goals',tomorrow)},'Remind me')))];
}
