/* Prepo: flashcards and progress for OSSC CGL. Plain script, no build step. */
{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
function fmtAns(a){
 const lines=String(a).split('\n').map(x=>x.trim()).filter(Boolean),notes=[],body=[];
 for(const l of lines)(/^\(.*\)$/.test(l)&&/book|exam|note|IMD|source/i.test(l)?notes:body).push(l);
 let h='';
 const row=l=>{let m=l.match(/^(\d+)\.\s+(.*)$/);if(m)return `<li><span class="n">${m[1]}</span><span>${fmt(m[2])}</span></li>`;
  m=l.match(/^([^:]{2,40}):\s+(.+)$/);if(m&&!/^https?$/i.test(m[1]))return `<li><span><b>${esc(m[1])}</b> ${fmt(m[2])}</span></li>`;return `<li><span>${fmt(l)}</span></li>`};
 if(body.length>1)h=`<ul class="alist">${body.map(row).join('')}</ul>`;
 else if(body.length===1){const t=body[0],parts=t.replace(/\s+and others$/,'').replace(/,?\s+and\s+(?=[^,]+$)/,', ').split(/,\s+/);
  if(parts.length>=4&&!/[.;:()]/.test(t)&&parts.every(x=>x.split(' ').length<=4))h=`<div class="chips">${parts.map(x=>`<span>${esc(x)}</span>`).join('')}</div>${/and others$/.test(t)?'<div class="note">and others</div>':''}`;
  else h=`<div class="a1">${fmt(t)}</div>`}
 return h+notes.map(n=>`<div class="bnote">${ic('file')}<span>${fmt(n.slice(1,-1))}</span></div>`).join('');
}
const safeImg=p=>typeof p==='string'&&/^(img\/[\w\-./]+|https:\/\/)/.test(p)&&!p.includes('..')?p:'';
const MIN=60000,DAY=86400000,LKEY='ossc-cards-v1';
const STEPS=[1,10],RSTEPS=[10];

/* ---------- icons ---------- */
const IP={home:'<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
topics:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 17.5l9 5 9-5"/>',
cards:'<rect x="6" y="3" width="13" height="16" rx="2"/><path d="M3 7v12a2 2 0 0 0 2 2h10"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
chart:'<path d="M4 20V11M10 20V5M16 20v-8M21 20H3"/>',
landmark:'<path d="M3 21h18M5 21v-9M9.5 21v-9M14.5 21v-9M19 21v-9M2 10l10-6 10 6z"/>',
polity:'<path d="M4 21h16M6 21v-7M10 21v-7M14 21v-7M18 21v-7M3 11h18M12 3l8 5H4z"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
trend:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
flask:'<path d="M9 3h6M10 3v6L4.5 19a1.3 1.3 0 0 0 1.1 2h12.8a1.3 1.3 0 0 0 1.1-2L14 9V3"/><path d="M7 15h10"/>',
news:'<path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7M7 16h4"/>',
monitor:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
pin:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
office:'<path d="M14 3l6 2v14l-6 2-10-3V7z"/><path d="M14 3v18M8 9v6"/>',
wifi:'<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
keyboard:'<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M19 19v2H6"/>',
bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
volume:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
flame:'<path d="M12 3c.8 3.6 6 5.6 6 11a6 6 0 0 1-12 0c0-3 1.8-5 3-7 .8 1.8 1.8 2.8 3 3 0-2.6-.8-4.8 0-7z"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
check2:'<path d="M2 12.5l4.5 4.5L15 7.5M10 15.5l1.5 1.5L21 7.5"/>',
back:'<path d="M15 5l-7 7 7 7"/>',
chev:'<path d="M9 5l7 7-7 7"/>',
map:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
list:'<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
zap:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
grad:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.7 9 2.7 12 0v-5M22 9v5"/>',
file:'<path d="M6 3h9l5 5v13H6z"/><path d="M14 3v6h6M9 13h8M9 17h6"/>',
undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
again:'<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v6h-6"/>',
hard:'<path d="M5 20v-5M10 20v-9M15 20V7"/>',
trophy:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
calendar:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
cloud:'<path d="M7 18a5 5 0 0 1-.6-9.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1 0 9z"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.8 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.8-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.1 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.8 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 20.9 10h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
x:'<path d="M6 6l12 12M18 6L6 18"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
play:'<path d="M7 4l13 8-13 8z"/>',
sliders:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
temple:'<path d="M12 2v3M8 9c0-2.5 1.8-4 4-4s4 1.5 4 4M6 21V12h12v9M4 21h16M6 12l-1-3h14l-1 3M10 21v-5h4v5"/>'};
const ic=(n,cls='i')=>`<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${IP[n]||IP.book}</svg>`;

/* ---------- state ---------- */
let subjects=[],decks=[],deckMap={},cardMap={};
let P={prog:{},meta:{settings:{newPerDay:10,newTotal:40,goal:50,exam:'',st:0},log:{},nw:{},bm:{},hide:{},qz:[]},ver:0,syncedVer:0};
try{const j=JSON.parse(localStorage.getItem(LKEY)||'null');if(j&&j.prog){P.prog=j.prog;P.meta=Object.assign(P.meta,j.meta||{});P.meta.settings=Object.assign({newPerDay:10,newTotal:40,goal:50,exam:'',st:0},P.meta.settings||{});P.meta.bm=P.meta.bm||{};P.meta.hide=P.meta.hide||{};P.meta.qz=P.meta.qz||[];P.ver=j.ver||0;P.syncedVer=j.syncedVer||0}}catch(e){}
P.meta.day=P.meta.day||{};P.meta.hr=Array.isArray(P.meta.hr)&&P.meta.hr.length===24?P.meta.hr:Array(24).fill(0);
const saveLocal=()=>{try{localStorage.setItem(LKEY,JSON.stringify(P))}catch(e){}};

/* ---------- dates (day rolls over at 4 AM, like Anki) ---------- */
function dayStart(t=Date.now()){const d=new Date(t);if(d.getHours()<4)d.setDate(d.getDate()-1);d.setHours(4,0,0,0);return d.getTime()}
function addDays(t,n){const d=new Date(t);d.setDate(d.getDate()+n);return d.getTime()}
function dayKey(t=Date.now()){const d=new Date(dayStart(t));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const fmtDate=t=>new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short'});

/* ---------- scheduler (SM-2 style, Anki-like steps) ---------- */
function schedule(st,g,now,preview){
 const s=st?{...st}:{s:0,e:2.5,i:0,r:0,l:0,k:0};
 const today=dayStart(now);
 const rev=n=>{s.s=2;s.i=n;s.k=0;s.d=addDays(today,n)};
 const fz=n=>preview||n<3?n:n*(0.95+Math.random()*0.1);
 if(s.s===0||s.s===1){
  s.s=1;
  if(g===1){s.k=0;s.d=now+STEPS[0]*MIN}
  else if(g===2){s.d=now+(s.k===0&&STEPS.length>1?(STEPS[0]+STEPS[1])/2:STEPS[s.k])*MIN}
  else if(g===3){s.k++;if(s.k>=STEPS.length)rev(1);else s.d=now+STEPS[s.k]*MIN}
  else rev(4);
 }else if(s.s===3){
  if(g===1){s.k=0;s.d=now+RSTEPS[0]*MIN}
  else if(g===2){s.d=now+RSTEPS[Math.min(s.k,RSTEPS.length-1)]*MIN}
  else if(g===3){s.k++;if(s.k>=RSTEPS.length)rev(Math.max(1,s.i));else s.d=now+RSTEPS[s.k]*MIN}
  else rev(Math.max(1,s.i)+1);
 }else{
  const late=Math.max(0,Math.round((today-s.d)/DAY)),iv=s.i||1;
  if(g===1){s.l++;s.e=Math.max(1.3,s.e-0.2);s.i=Math.max(1,Math.round(iv*0.5));s.s=3;s.k=0;s.d=now+RSTEPS[0]*MIN}
  else{let n;
   if(g===2){n=Math.max(iv+1,iv*1.2);s.e=Math.max(1.3,s.e-0.15)}
   else if(g===3){n=Math.max(iv+1,(iv+late/2)*s.e)}
   else{n=Math.max(iv+2,(iv+late)*s.e*1.3);s.e+=0.15}
   rev(Math.min(36500,Math.round(fz(n))));
  }
 }
 s.r=(s.r||0)+1;s.t=now;return s;
}
const ivText=(s,now)=>{if(s.s===2){const n=s.i;return n<30?n+'d':n<365?(n/30).toFixed(n<300?1:0).replace('.0','')+'mo':(n/365).toFixed(1).replace('.0','')+'y'}const m=Math.round((s.d-now)/MIN);return m<1?'<1m':m+'m'};
const isDueReview=(st,now)=>st.s===2&&st.d<addDays(dayStart(now),1);

/* ---------- counts & queue ---------- */
const newDone=id=>(P.meta.nw[dayKey()]||{})[id]||0;
const newTotalLeft=()=>{const o=P.meta.nw[dayKey()]||{};return Math.max(0,(P.meta.settings.newTotal??40)-Object.values(o).reduce((a,b)=>a+(+b||0),0))};
function deckCounts(id,now=Date.now()){
 const dk=deckMap[id],pr=P.prog[id]||{};let n=0,l=0,d=0,learned=0;
 const end=addDays(dayStart(now),1);
 let hid=0;
 for(const c of dk.cards){const st=pr[c.id];if(isHid(c.id)){hid++;continue}
  if(!st||st.s===0){n++;continue}
  if(st.s===2)learned++;
  if(st.s===2){if(st.d<end)d++}else if(st.d<end)l++}
 n=Math.min(n,Math.max(0,P.meta.settings.newPerDay-newDone(id)),newTotalLeft());
 return{n,l,d,total:dk.cards.length-hid,learned};
}
function countsFor(ids){let n=0,l=0,d=0,total=0,learned=0;for(const id of ids){const c=deckCounts(id);n+=c.n;l+=c.l;d+=c.d;total+=c.total;learned+=c.learned}return{n:Math.min(n,newTotalLeft()),l,d,total,learned,due:l+d+Math.min(n,newTotalLeft())}}
let Q=null;
function buildQueue(ids,only){
 const now=Date.now(),L=[],R=[],N=[],end=addDays(dayStart(now),1);let gl=newTotalLeft();
 if(only){for(const cid of only){const st=stOf(cid);if(st&&st.s===2)R.push(cid);else if(st&&st.s!==0)L.push(cid);else N.push(cid)}
  for(const c of L){const st=stOf(c);if(st.d>now)st.d=now}
  return{ids,L,R,N,cur:null,shown:false,count:0,undo:null,total:only.length,cram:true}}
 for(const id of ids){const dk=deckMap[id],pr=P.prog[id]||{};
  let left=Math.min(gl,Math.max(0,P.meta.settings.newPerDay-newDone(id)));
  for(const c of dk.cards){const st=pr[c.id];if(isHid(c.id))continue;
   if(!st||st.s===0){if(left>0){N.push(c.id);left--;gl--}}
   else if(st.s===2){if(isDueReview(st,now))R.push(c.id)}
   else if(st.d<end)L.push(c.id)}}
 for(let i=R.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[R[i],R[j]]=[R[j],R[i]]}
 return{ids,L,R,N,cur:null,shown:false,count:0,undo:null,total:L.length+R.length+N.length};
}
const stOf=cid=>(P.prog[cardMap[cid].deck]||{})[cid];
function pick(){
 const now=Date.now();
 const dueL=Q.L.filter(c=>stOf(c).d<=now).sort((a,b)=>stOf(a).d-stOf(b).d);
 if(dueL.length)return dueL[0];
 if(Q.R.length||Q.N.length){if(Q.R.length&&(!Q.N.length||Q.count%4!==3))return Q.R[0];return Q.N[0]}
 const soon=Q.L.filter(c=>stOf(c).d<=now+20*MIN).sort((a,b)=>stOf(a).d-stOf(b).d);
 return soon[0]||null;
}
function streak(){let n=0,t=dayStart();if(!P.meta.log[dayKey(t)])t=addDays(t,-1);while(P.meta.log[dayKey(t)]){n++;t=addDays(t,-1)}return n}
const mainIds=()=>decks.filter(d=>!d.extra).map(d=>d.id);
const subjOf=id=>subjects.find(s=>s.id===id)||{id,name:id,group:'GS',icon:'book'};
const decksOf=sid=>decks.filter(d=>d.subject===sid);
const mapOf=dk=>safeImg((dk.cards.find(x=>/-map$/.test(x.id))||{}).aimg);
const isBm=cid=>{const b=P.meta.bm[cid];return !!(b&&b[0])};
const isHid=cid=>{const h=P.meta.hide&&P.meta.hide[cid];return !!(h&&h[0])};
const hidIds=()=>Object.keys(P.meta.hide).filter(k=>isHid(k)&&cardMap[k]);
const bmCount=()=>Object.keys(P.meta.bm).filter(k=>isBm(k)&&cardMap[k]).length;

/* ---------- navigation ---------- */
let tab='home',stack=[];
const TABS=[['home','Home','home'],['topics','Topics','topics'],['flash','Flashcards','cards'],['progress','Progress','chart']];
const tabBtn=([id,n,i])=>`<button data-tab="${id}" aria-selected="false" type="button">${ic(i)}${n}</button>`;
$('#tabs').innerHTML='<div class="in">'+TABS.slice(0,2).map(tabBtn).join('')+`<button class="fab" id="fab" type="button" aria-label="Start revision">${ic('play')}</button>`+TABS.slice(2).map(tabBtn).join('')+'</div>';
$('#tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='fab'){if(decks.length)startStudy(mainIds(),'Today\'s revision');return}if(b.dataset.tab){stack=[];go(b.dataset.tab)}};
$('#gear').onclick=()=>go('settings',null,true);
const mq=matchMedia('(prefers-color-scheme: dark)');
const themePref=()=>{try{return localStorage.getItem('prepo-theme')||'auto'}catch(e){return 'auto'}};
const isDark=()=>{const t=themePref();return t==='dark'||(t==='auto'&&mq.matches)};
function applyTheme(t){try{t==='auto'?localStorage.removeItem('prepo-theme'):localStorage.setItem('prepo-theme',t)}catch(e){}
 if(t==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t;
 document.querySelectorAll('meta[name=theme-color]').forEach(m=>m.content=t==='auto'?(m.media.includes('dark')?'#15120f':'#f4f1ec'):(t==='dark'?'#15120f':'#f4f1ec'));
 const d=isDark();$('#theme').innerHTML=`<svg class="i" viewBox="0 0 24 24">${IP[d?'sun':'moon']}</svg>`;$('#theme').setAttribute('aria-label',d?'Switch to day mode':'Switch to night mode')}
$('#theme').onclick=()=>{applyTheme(isDark()?'light':'dark');toast(isDark()?'Night mode on':'Day mode on');if(tab==='settings')render()};
mq.addEventListener?.('change',()=>applyTheme(themePref()));
applyTheme(themePref());
function go(v,arg,push){if(push)stack.push([tab,cur.arg]);tab=v;cur.arg=arg;render();scrollTo(0,0)}
const cur={arg:null};
function backNav(){const p=stack.pop();if(p){tab=p[0];cur.arg=p[1];render()}}
$('#back').onclick=backNav;
function setTitle(t,back,sub){$('#ttl').textContent=t;$('#sub').innerHTML=sub||'';$('#sub').classList.toggle('hidden',!sub);$('#back').classList.toggle('hidden',!back);$('#gear').classList.toggle('hidden',tab!=='home')}
function render(){
 const root=['home','topics','flash','progress'].includes(tab)?tab:({subject:'topics',read:'topics',bm:'flash',hid:'flash',settings:'progress'})[tab];
 document.querySelectorAll('#tabs [data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===root));
 const V={home:vHome,topics:vTopics,subject:vSubject,flash:vFlash,progress:vProgress,read:vRead,bm:vBm,hid:vHid,settings:vSettings}[tab]||vHome;
 $('#main').innerHTML=V(cur.arg);
 if(decks.length)$('#fab').classList.toggle('off',!countsFor(mainIds()).due);
 if(tab==='settings')renderSyncBox();
}

/* ---------- views ---------- */
function daysToExam(){const e=P.meta.settings.exam;if(!e)return null;const t=new Date(e+'T00:00:00').getTime();return Math.ceil((t-Date.now())/DAY)}
function stats(){
 let seen=0,mature=0,total=0,reps=0,laps=0,young=0;const fs={},lapsed=[];
 for(const d of decks){const o=fs[d.subject]||(fs[d.subject]=[0,0,0]);let dl=0;
  for(const c of d.cards){total++;o[2]++;const st=(P.prog[d.id]||{})[c.id];if(st&&st.s){seen++;o[1]++;if(st.s===2&&st.i>=21){mature++;o[0]++}else if(st.s===2)young++;reps+=st.r||0;laps+=st.l||0;dl+=st.l||0}}
  if(dl)lapsed.push([d,dl])}
 lapsed.sort((a,b)=>b[1]-a[1]);
 const ret=reps?Math.max(0,Math.round((1-laps/reps)*100)):0;
 const t=dayStart(),mon=addDays(t,-((new Date(t).getDay()+6)%7)),week=[];
 for(let i=0;i<7;i++){const d=addDays(mon,i);week.push([d,P.meta.log[dayKey(d)]||0,dayKey(d)===dayKey(t)])}
 return{seen,mature,total,reps,laps,young,fs,lapsed,ret,week,wk:week.reduce((a,w)=>a+w[1],0)};
}
const recDecks=()=>decks.filter(d=>!d.extra).map(d=>[d,deckCounts(d.id)]).filter(([,c])=>c.l+c.d>0).sort((a,b)=>(b[1].l+b[1].d)-(a[1].l+a[1].d)).slice(0,3);
function metricTiles(S){
 const pct=S.total?Math.round(S.seen/S.total*100):0,mx=Math.max(1,...S.week.map(w=>w[1]));
 return `<div class="metrics">
 <div class="mt g"><div class="h">${ic('target')}Recall</div><div class="ring" style="--p:${S.ret}"><div><b>${S.reps?S.ret+'%':'–'}</b></div></div></div>
 <div class="mt o"><div class="h">${ic('chart')}This week</div><b>${S.wk}</b><div class="sp">${S.week.map(([,n])=>`<i class="${n?'':'z'}" style="height:${n?Math.max(10,n/mx*100):8}%"></i>`).join('')}</div></div>
 <div class="mt v"><div class="h">${ic('cards')}Started</div><b>${pct}%</b><div class="dots">${Array.from({length:20},(_,i)=>`<i class="${i<Math.round(pct/5)?'f':''}"></i>`).join('')}</div></div></div>`;
}
function vHome(){
 const now=new Date();
 setTitle('Hi, Aspirant!',false,ic('calendar')+esc(now.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short',year:'numeric'})));
 const all=countsFor(mainIds()),done=P.meta.log[dayKey()]||0,goal=P.meta.settings.goal||50,sk=streak(),de=daysToExam(),S=stats();
 const gs=subjects.filter(s=>s.group==='GS'),cs=subjects.filter(s=>s.group==='Computer'),rec=recDecks();
 const days=S.week.filter(w=>w[1]).length;
 return `<div class="hero"><div><div class="lab"><span>${ic('zap')}</span>Today's revision</div><h2>${all.due?all.due+(all.due===1?' card':' cards')+' waiting':'All done for today'}</h2><p>${de!=null?(de>0?de+' days to your exam':'Exam day. All the best!'):'Stay consistent. Crack OSSC CGL.'}</p></div><div class="ring" style="--p:${Math.min(100,Math.round(done/goal*100))}"><div><b>${done}</b><small>of ${goal} today</small></div></div></div>
 <div class="grid2"><div class="mini"><div class="h">Study<br>streak<span style="color:var(--orange)">${ic('flame')}</span></div><b>${sk}<small>${sk===1?'day':'days'}</small></b></div>
 <div class="mini"><div class="h">Cards to<br>revise<span style="color:var(--green)">${ic('cards')}</span></div><b>${all.l+all.d}<small>+ ${all.n} new</small></b></div></div>
 <button class="dark wide" data-act="studyall" type="button" style="margin-top:14px" ${all.due?'':'disabled'}>${all.due?'Start revision':'All revised for today'}</button>
 <div class="card" style="margin-top:14px"><div class="calh"><h3>${esc(now.toLocaleDateString(undefined,{month:'long',year:'numeric'}))}</h3><span class="chip">${days}/7 days</span></div>
 <div class="week">${S.week.map(([d,n,td])=>`<div class="${td?'now':''} ${n?'on':''}" title="${n} cards">${'MTWTFSS'[(new Date(d).getDay()+6)%7]}<b>${new Date(d).getDate()}</b><i></i></div>`).join('')}</div></div>
 <div class="sec"><h3>Your stats</h3><button class="chip" data-tab-go="progress" type="button" style="min-height:0">See all</button></div>
 ${metricTiles(S)}
 <button class="wtile v" data-go="bm" type="button">${ic('bookmark')}<div><b>Bookmarked cards</b><small>${bmCount()?bmCount()+' weak cards saved for extra revision':'Bookmark hard cards while studying'}</small></div>${ic('chev')}</button>
 <div class="sec"><h3>General Studies</h3></div>
 <div class="grid3">${gs.map(s=>{const n=decksOf(s.id).reduce((a,d)=>a+d.cards.length,0);return `<button class="tile" data-subj="${esc(s.id)}" type="button"><span class="ic">${ic(s.icon)}</span>${esc(s.name)}<small>${n?n+' cards':'Add notes'}</small></button>`}).join('')}</div>
 ${cs.length?`<button class="wtile o" data-act="computer" type="button">${ic('monitor')}<div><b>Computer</b><small>${cs.map(s=>esc(s.name)).join(', ')}</small></div>${ic('chev')}</button>`:''}
 ${rec.length?`<div class="sec"><h3>Recommended to review</h3></div><div class="group">${rec.map(([d,c])=>`<button class="li" data-study="${esc(d.id)}" type="button"><span class="ic">${ic(subjOf(d.subject).icon)}</span><span class="tx"><b>${esc(d.name)}</b><small>${c.l+c.d} due</small></span>${ic('chev','i chev')}</button>`).join('')}</div>`:''}`;
}
function subjRow(s){const ds=decksOf(s.id),n=ds.reduce((a,d)=>a+d.cards.length,0);return `<button class="li" data-subj="${esc(s.id)}" type="button"><span class="ic">${ic(s.icon)}</span><span class="tx"><b>${esc(s.name)}</b><small>${esc(s.desc||'')}${n?' · '+n+' cards':''}</small></span>${ic('chev','i chev')}</button>`}
function vTopics(focus){
 setTitle('Topics',false,'Your syllabus, topic by topic');
 const g=[['GS','General Studies (GS)','book'],['Computer','Computer','monitor'],['Extra','Extra practice (less important)','list']];
 return g.map(([k,n,i])=>{const ss=subjects.filter(s=>s.group===k);return ss.length?`<div class="group" id="g-${k}"><div class="gh">${ic(i)}${n}</div>${ss.map(subjRow).join('')}</div>`:''}).join('');
}
function deckBlock(d){
 const c=deckCounts(d.id),pct=c.total?Math.round(c.learned/c.total*100):0,mp=mapOf(d),due=c.n+c.l+c.d;
 return `<div class="deck"><button class="hd" data-study="${esc(d.id)}" type="button"><div><h4>${esc(d.name)}</h4><small>${c.total} cards · ${pct}% learned</small></div><span class="cnt"><span class="n">${c.n}</span><span class="l">${c.l}</span><span class="d">${c.d}</span></span></button>
 <div class="bar"><b style="width:${pct}%"></b></div>
 <div class="acts"><button class="prim" data-study="${esc(d.id)}" type="button" ${due?'':'disabled'}>${ic('cards')}Study</button>${mp?`<button class="btn" data-map="${esc(mp)}" type="button">${ic('map')}Mind map</button>`:''}<button class="btn" data-read="${esc(d.id)}" type="button">${ic('list')}Quick read</button></div></div>`;
}
function vSubject(sid){
 const s=subjOf(sid),ds=decksOf(sid);setTitle(s.name,true);
 const c=countsFor(ds.map(d=>d.id));
 return `<div class="hero"><div><div class="lab"><span>${ic(s.icon)}</span>${esc(s.desc||'Subject')}</div><h2>${esc(s.name)}</h2>${ds.length?`<p>${ds.length} decks · ${c.total} cards</p>`:''}</div>${ds.length?`<div class="ring" style="--p:${c.total?Math.round(c.learned/c.total*100):0}"><div><b>${c.total?Math.round(c.learned/c.total*100):0}%</b><small>learned</small></div></div>`:''}</div>
 ${ds.length?`${ds.length>1?`<button class="sun wide" data-studysubj="${esc(sid)}" type="button" ${c.due?'':'disabled'} style="margin-bottom:14px">${c.due?'Study all '+esc(s.name)+' ('+c.due+')':'Nothing due right now'}</button>`:''}${ds.map(deckBlock).join('')}<p class="note">Blue is new, red is learning, green is due for review.</p>`
 :`<div class="card empty">${ic('file')}<p><b>No cards here yet.</b></p><p>Send your ${esc(s.name)} PDFs or notes and they'll be turned into flashcards, picture cards and quick-read lists here.</p></div>`}`;
}
function vFlash(){
 setTitle('Flashcards',false,'All your decks');
 const all=countsFor(mainIds()),bm=bmCount();
 const groups=subjects.map(s=>[s,decksOf(s.id)]).filter(([,d])=>d.length);
 return `<div class="hero"><div><div class="lab"><span>${ic('cards')}</span>Spaced repetition</div><h2>Flashcard study</h2><p>${all.due?all.due+' cards waiting today':'All revised for today'}</p></div><svg class="art" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">${IP.cards}</svg></div>
 <button class="prim wide" data-act="studyall" type="button" ${all.due?'':'disabled'}>${all.due?'Study all due ('+all.due+')':'All revised for today'}</button>
 <button class="wtile v" data-go="bm" type="button">${ic('bookmark')}<div><b>Bookmarked cards</b><small>${bm?bm+' weak cards saved':'Bookmark hard cards while studying'}</small></div>${ic('chev')}</button>
 <button class="wtile o" data-go="hid" type="button">${ic('x')}<div><b>Not relevant cards</b><small>${hidIds().length?hidIds().length+(hidIds().length===1?' card':' cards')+' moved out of your revision':'Tap Not relevant on a card to move it here'}</small></div>${ic('chev')}</button>
 <div class="sec"><h3>Choose a deck</h3><small>${decks.length} decks</small></div>
 ${groups.map(([s,ds])=>`<div class="sec" style="margin-top:8px"><h3 style="font-size:16px;display:flex;gap:8px;align-items:center">${ic(s.icon)}${esc(s.name)}</h3></div>${ds.map(deckBlock).join('')}`).join('')}`;
}
function vBm(){
 setTitle('Bookmarked cards',true);
 const ids=Object.keys(P.meta.bm).filter(k=>isBm(k)&&cardMap[k]);
 if(!ids.length)return `<div class="card empty">${ic('bookmark')}<p>No bookmarks yet. Tap Bookmark on any card while studying to save it here.</p></div>`;
 return `<button class="prim wide" data-act="studybm" type="button">Revise ${ids.length} bookmarked cards</button><div class="card list" style="margin-top:14px">${ids.map(cid=>{const {card,deck}=cardMap[cid];return `<div class="it"><div class="q">${fmt(card.q)}</div><div class="a">${card.a?fmt(card.a):'Answer is a picture'}</div><small>${esc(deckMap[deck].name)}</small></div>`}).join('')}</div>`;
}
function vHid(){
 setTitle('Not relevant cards',true,'Restore any card to its deck');
 const ids=hidIds();
 if(!ids.length)return `<div class="card empty">${ic('x')}<p>No cards here. While studying, show the answer and tap Not relevant to move a card here. It will stop coming up in revision.</p></div>`;
 return `<button class="prim wide" data-act="unhideall" type="button">${ids.length===1?'Restore this card':'Restore all '+ids.length+' cards'}</button><div class="card list" style="margin-top:14px">${ids.map(cid=>{const {card,deck}=cardMap[cid];return `<div class="it"><div class="q">${fmt(card.q)}</div><div class="a">${card.a?fmt(card.a):'Answer is a picture'}</div><div class="row" style="justify-content:space-between;align-items:center;margin-top:6px"><small>${esc(deckMap[deck].name)}</small><button class="unh" data-unhide="${esc(cid)}" type="button">Restore</button></div></div>`}).join('')}</div>`;
}
function statusText(cid){const st=stOf(cid);if(!st||st.s===0)return'New';if(st.s!==2)return'Learning';return'Next review '+fmtDate(st.d)}
let readQ='';
function vRead(did){
 if(did==='__search'){setTitle('Search cards',true);return `<input id="q" type="search" placeholder="Search questions and answers" autocomplete="off" value="${esc(readQ)}"><p class="note" id="bcount"></p><div class="card list" id="blist"></div>`}
 const d=deckMap[did];setTitle(d.name,true);
 const short=d.cards.filter(c=>c.a&&c.a.length<=60),long=d.cards.filter(c=>!(c.a&&c.a.length<=60)&&c.a);
 return `<div class="row" style="margin-bottom:12px"><span class="chip">${ic('list')}Quick read</span><span class="note">${d.cards.length} cards</span></div>
 ${short.length?`<div class="card" style="padding:0;overflow:hidden"><table class="qr"><thead><tr><th>Question</th><th>Answer</th></tr></thead><tbody>${short.map(c=>`<tr><td>${fmt(c.q)}</td><td>${fmt(c.a)}</td></tr>`).join('')}</tbody></table></div>`:''}
 ${long.length?`<div class="sec"><h3>One-line notes</h3></div><div class="card list">${long.map(c=>`<div class="it"><div class="q">${fmt(c.q)}</div><div class="a">${fmt(c.a)}</div></div>`).join('')}</div>`:''}`;
}
function renderSearch(){
 const q=readQ.trim().toLowerCase(),all=[];
 for(const dk of decks)for(const c of dk.cards)if(!q||(c.q+' '+c.a+' '+dk.name).toLowerCase().includes(q))all.push([dk,c]);
 $('#bcount').textContent=all.length+(all.length===1?' card':' cards')+(all.length>200?', showing the first 200':'');
 $('#blist').innerHTML=all.slice(0,200).map(([dk,c])=>`<div class="it"><div class="q">${fmt(c.q)}</div><div class="a">${c.a?fmt(c.a):'Answer is a picture'}</div><small>${esc(dk.name)} · ${esc(statusText(c.id))}</small></div>`).join('')||'<p class="note">No cards match.</p>';
}

/* ---------- progress ---------- */
/* ---------- detailed stats ---------- */
let statR=30,calM=0;
const RANGES=[[7,'Week'],[30,'Month'],[90,'3 months'],[365,'Year']];
const fmtMs=ms=>{const m=Math.round(ms/60000);return m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min'};
function cols(vals,labels,o={}){ // vals: array of numbers or arrays (stacked)
 const tot=vals.map(v=>Array.isArray(v)?v.reduce((a,b)=>a+b,0):v),mx=Math.max(1,...tot),n=vals.length,every=Math.ceil(n/7);
 const C=o.colors||['var(--lime2)'];
 return `<div class="cols ${n>40?'thin':''}">${vals.map((v,i)=>{const arr=Array.isArray(v)?v:[v];return `<div class="c" title="${esc(labels[i])}: ${tot[i]}${o.unit||''}"><div class="t">${arr.map((x,j)=>x?`<i style="height:${x/mx*100}%;background:${C[j%C.length]}"></i>`:'').join('')}</div><span>${i%every===0||i===n-1?esc(o.short?o.short[i]:labels[i]):''}</span></div>`}).join('')}</div>`;
}
const legend=(items)=>`<div class="legend">${items.map(([c,n])=>`<span><i style="background:${c}"></i>${n}</span>`).join('')}</div>`;
function statsDetail(){
 const R=statR,t=dayStart(),days=[];for(let i=R-1;i>=0;i--){const d=addDays(t,-i);days.push([d,dayKey(d)])}
 const lab=d=>new Date(d).toLocaleDateString(undefined,{day:'numeric',month:'short'});
 const sh=d=>R<=7?new Date(d).toLocaleDateString(undefined,{weekday:'short'}):String(new Date(d).getDate());
 let n=0,ms=0,g=[0,0,0,0],rv=0,rf=0,act=0,nw=0,lr=0;const per=[],tim=[];
 for(const [d,k] of days){const D=P.meta.day[k],l=P.meta.log[k]||0;
  if(D){n+=D.n;ms+=D.ms;D.g.forEach((x,i)=>g[i]+=x);rv+=D.rv;rf+=D.rf;nw+=D.nw;lr+=D.lr;per.push([D.nw,D.lr,D.rv,Math.max(0,l-D.n)]);tim.push(Math.round(D.ms/60000))}
  else{n+=l;per.push([0,0,0,l]);tim.push(0)}
  if(l)act++}
 const gt=g.reduce((a,b)=>a+b,0),ret=rv?Math.round((rv-rf)/rv*100):null;
 // card types, intervals, ease, forecast, hardest
 let cN=0,cL=0,cY=0,cM=0,cR=0;const ivB=[0,0,0,0,0,0,0],ivL=['1 day','2–3 d','4–7 d','1–2 wk','2–4 wk','1–3 mo','3 mo+'],eB=[0,0,0,0,0,0],eL=['130%','131–170','171–210','211–250','251–290','290%+'];
 const F=30,fc=Array(F).fill(0);let overdue=0;const hard=[];let sumIv=0,nIv=0,sumE=0;
 const end0=addDays(t,1);
 for(const d of decks)for(const c of d.cards){const st=(P.prog[d.id]||{})[c.id];
  if(!st||!st.s){if(!d.extra)cN++;continue}
  if(st.s===1)cL++;else if(st.s===3)cR++;else if(st.i>=21)cM++;else cY++;
  if(st.s===2){const i=st.i;ivB[i<=1?0:i<=3?1:i<=7?2:i<=14?3:i<=28?4:i<=90?5:6]++;sumIv+=i;nIv++;
   const e=Math.round(st.e*100);eB[e<=130?0:e<=170?1:e<=210?2:e<=250?3:e<=290?4:5]++;sumE+=st.e;
   if(st.d<end0)overdue++;else{const k=Math.floor((st.d-end0)/DAY);if(k<F)fc[k]++}}
  if(st.l)hard.push([st.l,c,d])}
 hard.sort((a,b)=>b[0]-a[0]);
 const totC=cN+cL+cY+cM+cR||1,pc=x=>x/totC*100;
 const p1=pc(cN),p2=p1+pc(cL+cR),p3=p2+pc(cY);
 const best=(()=>{let b=0,c=0;const ks=Object.keys(P.meta.log).filter(k=>P.meta.log[k]).sort();let prev=null;for(const k of ks){const d=new Date(k+'T12:00:00');c=prev&&(d-prev)/DAY<1.5?c+1:1;b=Math.max(b,c);prev=d}return b})();
 const allDays=Object.values(P.meta.log).filter(Boolean).length,allN=Object.values(P.meta.log).reduce((a,b)=>a+(+b||0),0);
 const hr=P.meta.hr,hmx=Math.max(1,...hr),bh=hr.indexOf(Math.max(...hr));
 // projection for core new cards
 const avgNew=(()=>{let s=0;for(let i=0;i<14;i++){const D=P.meta.day[dayKey(addDays(t,-i))];if(D)s+=D.nw}return s/14})();
 const de=daysToExam();
 const fd=addDays(end0,0);
 return `<div class="sec"><h3>Detailed stats</h3></div>
 <div class="seg" role="group" aria-label="Time range">${RANGES.map(([r,nm])=>`<button type="button" data-range="${r}" aria-pressed="${r===R}">${nm}</button>`).join('')}</div>
 <div class="grid2" style="margin-top:12px">
  <div class="mini"><div class="h">Cards studied<span style="color:var(--green)">${ic('cards')}</span></div><b>${n}</b><small class="note">${act} of ${R} days · ${act?Math.round(n/act):0} a day</small></div>
  <div class="mini"><div class="h">Time studied<span style="color:var(--orange)">${ic('clock')}</span></div><b style="font-size:24px">${fmtMs(ms)}</b><small class="note">${gt?((ms/gt)/1000).toFixed(1)+' s a card':'Counting from today'}</small></div>
  <div class="mini"><div class="h">Retention<span style="color:var(--lav)">${ic('target')}</span></div><b>${ret==null?'–':ret+'%'}</b><small class="note">Reviews you remembered</small></div>
  <div class="mini"><div class="h">Correct answers<span style="color:var(--green)">${ic('check')}</span></div><b>${gt?Math.round((gt-g[0])/gt*100)+'%':'–'}</b><small class="note">Hard, Good or Easy</small></div>
 </div>
 <div class="card" style="margin-top:14px"><h3 class="ch">Reviews per day</h3><p class="note sub">New, learning and review cards you answered</p>
  ${cols(per,days.map(x=>lab(x[0])),{short:days.map(x=>sh(x[0])),colors:['var(--blue)','var(--orange)','var(--lime2)','var(--line)']})}
  ${legend([['var(--blue)','New '+nw],['var(--orange)','Learning '+lr],['var(--lime2)','Review '+rv]])}</div>
 <div class="card"><h3 class="ch">Time per day</h3><p class="note sub">Minutes spent on cards. Total ${fmtMs(ms)}, about ${act?Math.round(ms/60000/act):0} min on days you studied</p>
  ${cols(tim,days.map(x=>lab(x[0])),{short:days.map(x=>sh(x[0])),colors:['var(--orange)'],unit:' min'})}</div>
 <div class="card"><h3 class="ch">Answer buttons</h3><p class="note sub">${gt} answers in this period</p>
  <div class="stack">${g.map((x,i)=>x?`<i style="width:${x/gt*100}%;background:${['var(--red)','var(--orange)','var(--lime2)','var(--lav)'][i]}"></i>`:'').join('')||'<i style="width:100%;background:var(--soft)"></i>'}</div>
  <div class="kv4">${['Again','Hard','Good','Easy'].map((nm,i)=>`<div><b style="color:${['var(--red)','var(--orange)','var(--green)','var(--lav)'][i]}">${gt?Math.round(g[i]/gt*100):0}%</b><span>${nm} · ${g[i]}</span></div>`).join('')}</div></div>
 <div class="card"><h3 class="ch">Coming up</h3><p class="note sub">Reviews due in the next 30 days. ${overdue} due today${fc[0]?', '+fc[0]+' tomorrow':''}</p>
  ${cols(fc,fc.map((_,i)=>lab(addDays(fd,i))),{short:fc.map((_,i)=>String(new Date(addDays(fd,i)).getDate())),colors:['var(--orange)']})}
  <p class="note" style="margin:6px 0 0">Next 7 days: <b>${fc.slice(0,7).reduce((a,b)=>a+b,0)}</b> · Next 30 days: <b>${fc.reduce((a,b)=>a+b,0)}</b></p></div>
 <div class="card"><h3 class="ch">Card types</h3><div class="row" style="gap:18px;flex-wrap:nowrap;margin-top:8px">
  <div class="donut" style="background:conic-gradient(var(--blue) 0 ${p1}%,var(--orange) 0 ${p2}%,var(--lime) 0 ${p3}%,var(--olive) 0 100%)"><div><b>${totC-cN}</b><small>started</small></div></div>
  <div class="kv" style="flex:1;font-size:14px"><span><i class="dot" style="background:var(--blue)"></i>New (main decks)</span><b>${cN}</b><span><i class="dot" style="background:var(--orange)"></i>Learning</span><b>${cL+cR}</b><span><i class="dot" style="background:var(--lime)"></i>Young (&lt;21 d)</span><b>${cY}</b><span><i class="dot" style="background:var(--olive)"></i>Mature (21 d+)</span><b>${cM}</b></div></div></div>
 <div class="card"><h3 class="ch">Review intervals</h3><p class="note sub">How long until cards come back. Average ${nIv?Math.round(sumIv/nIv)+' days':'–'}</p>${cols(ivB,ivL,{colors:['var(--lime2)']})}</div>
 <div class="card"><h3 class="ch">Card ease</h3><p class="note sub">Higher ease means a card comes back less often. Average ${nIv?Math.round(sumE/nIv*100)+'%':'–'}</p>${cols(eB,eL,{colors:['var(--lav)']})}</div>
 <div class="card"><h3 class="ch">Best time of day</h3><p class="note sub">${hr.some(x=>x)?'You study most around '+new Date(2000,0,1,bh).toLocaleTimeString(undefined,{hour:'numeric'}):'Counting from today'}</p>
  ${cols(hr,hr.map((_,h)=>new Date(2000,0,1,h).toLocaleTimeString(undefined,{hour:'numeric'})),{short:hr.map((_,h)=>String(h)),colors:['var(--orange)']})}</div>
 <div class="grid2"><div class="mini"><div class="h">Current streak<span style="color:var(--orange)">${ic('flame')}</span></div><b>${streak()}<small>days</small></b></div>
  <div class="mini"><div class="h">Longest streak<span style="color:var(--green)">${ic('trophy')}</span></div><b>${best}<small>days</small></b></div>
  <div class="mini"><div class="h">Days studied<span style="color:var(--lav)">${ic('calendar')}</span></div><b>${allDays}</b><small class="note">All time</small></div>
  <div class="mini"><div class="h">Total answers<span style="color:var(--green)">${ic('check2')}</span></div><b>${allN}</b><small class="note">All time</small></div></div>
 <div class="card" style="margin-top:14px"><h3 class="ch">Exam outlook</h3><div class="kv" style="margin-top:8px;font-size:14px">
  <span>New cards left (main decks)</span><b>${cN}</b><span>New cards a day (last 2 weeks)</span><b>${avgNew.toFixed(1)}</b>
  <span>Days to start them all</span><b>${avgNew>0?Math.ceil(cN/avgNew):'–'}</b>${de!=null?`<span>Days to your exam</span><b>${de}</b>`:''}</div>
  ${de!=null&&avgNew>0?`<p class="note" style="margin:8px 0 0">${Math.ceil(cN/avgNew)<=de?'At this pace you will see every main card before the exam.':'At this pace you will not finish before the exam. Try about '+Math.ceil(cN/Math.max(1,de))+' new cards a day.'}</p>`:''}</div>
 <div class="card"><h3 class="ch">Hardest cards</h3><p class="note sub">Cards you forgot most often</p>${hard.length?`<div class="list">${hard.slice(0,8).map(([l,c,d])=>`<div class="it"><div class="q">${fmt(c.q.split('\n')[0])}</div><div class="a">${c.a?fmt(c.a):'Picture answer'}</div><small>${esc(d.name)} · forgot ${l}×</small></div>`).join('')}</div>`:'<p class="note">None yet. Cards you press Again on will show here.</p>'}</div>`;
}
function vProgress(){
 setTitle('Progress',false,'Your revision insights');
 const S=stats(),goal=P.meta.settings.goal||50,t=dayStart(),rec=recDecks();
 const bars=Object.entries(S.fs).filter(([,v])=>v[2]);
 const due7=[];for(let i=1;i<=7;i++){const a=addDays(t,i),b=addDays(t,i+1);let n=0;for(const d of decks)for(const c of d.cards){const st=(P.prog[d.id]||{})[c.id];if(st&&st.s===2&&st.d>=a&&st.d<b)n++}due7.push([a,n])}
 const mx7=Math.max(1,...due7.map(x=>x[1]));
 const today=new Date(t),now=new Date(today.getFullYear(),today.getMonth()+calM,1),first=new Date(now.getFullYear(),now.getMonth(),1),dim=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),pad=(first.getDay()+6)%7;let mdays=0,mn=0;
 let cal='';for(let i=0;i<pad;i++)cal+='<i class="x"></i>';
 for(let d=1;d<=dim;d++){const k=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'),n=P.meta.log[k]||0;if(n){mdays++;mn+=n}cal+=`<i class="${n?(n>=goal?'l3':n>=goal/2?'l2':'l1'):''} ${calM===0&&d===today.getDate()?'td':''}" title="${n} cards">${d}</i>`}
 const wsum=S.week.reduce((a,w)=>a+w[1],0);
 return `<div class="card"><h3 style="font-size:17px;font-weight:700">Cards revised this week</h3>
 <div class="big" style="margin-top:6px"><b>${wsum}</b><span>cards</span><em>Target: <b>${goal*7}</b></em></div>
 <div class="wbars">${S.week.map(([d,n,td])=>{const p=Math.round(n/goal*100);return `<div class="c ${td?'now':''}"><span class="p">${n?p+'%':''}</span><div class="t"><s></s><i style="height:${n?Math.min(100,Math.max(6,p)):0}%"></i></div><span class="d">${new Date(d).toLocaleDateString(undefined,{weekday:'short'})}</span></div>`}).join('')}</div></div>
 ${metricTiles(S)}
 <div class="grid2" style="margin-top:14px"><div class="mini"><div class="h">Weak areas<span style="color:var(--red)">${ic('target')}</span></div><ul class="weak note" style="padding-left:18px;margin:0">${S.lapsed.length?S.lapsed.slice(0,4).map(([d,l])=>`<li>${esc(d.name)} (forgot ${l}×)</li>`).join(''):'<li>None yet. Cards you forget will show here.</li>'}</ul></div>
 <div class="mini"><div class="h">Your cards<span style="color:var(--green)">${ic('cards')}</span></div><div class="kv" style="font-size:14px"><span>Started</span><b>${S.seen}/${S.total}</b><span>Learning</span><b>${S.young}</b><span>Mature</span><b>${S.mature}</b><span>Streak</span><b>${streak()}d</b></div></div></div>
 <div class="card" style="margin-top:14px"><div class="calh"><h3>Revision calendar</h3><div class="row" style="gap:6px"><button class="rb o sm" data-cal="-1" type="button" aria-label="Previous month">${ic('back')}</button><span class="chip">${esc(now.toLocaleDateString(undefined,{month:'short',year:'numeric'}))}</span><button class="rb o sm" data-cal="1" type="button" aria-label="Next month" ${calM>=0?'disabled':''}>${ic('chev')}</button></div></div><p class="note" style="margin:4px 0 0">${mdays} days studied · ${mn} cards this month</p>
 <div class="month">${['M','T','W','T','F','S','S'].map(x=>`<span>${x}</span>`).join('')}${cal}</div>
 <div class="legend"><span><i style="background:#e4f5c4"></i>Some</span><span><i style="background:var(--lime)"></i>Half goal</span><span><i style="background:var(--lime2)"></i>Goal met</span></div></div>
 <div class="card"><h3 style="font-size:17px;font-weight:700;margin-bottom:4px">Progress by subject <span class="note">(cards started)</span></h3>${bars.map(([s,[m,sn,n]])=>`<div class="hbar"><span>${esc(subjOf(s).name)}</span><div class="tr"><i style="width:${sn/n*100}%"></i></div><b>${Math.round(sn/n*100)}%</b></div>`).join('')}</div>
 ${statsDetail()}
 ${rec.length?`<div class="sec"><h3>Recommended decks</h3></div><div class="group">${rec.map(([d,c])=>`<button class="li" data-study="${esc(d.id)}" type="button"><span class="ic">${ic('book')}</span><span class="tx"><b>${esc(d.name)}</b></span><span class="chip y">${c.l+c.d} due</span>${ic('chev','i chev')}</button>`).join('')}</div>`:''}
 <button class="wtile" data-go="settings" type="button">${ic('gear')}<div><b>Settings, sync and backup</b><small>Daily goal, exam date, GitHub sync, backup file</small></div>${ic('chev')}</button>
 <button class="wtile o" data-read="__search" type="button">${ic('list')}<div><b>Search all cards</b><small>Find any fact in your decks</small></div>${ic('chev')}</button>`;
}
function voiceCard(){
 const L=voiceList().slice(0,25),cur=pickVoice(),r=P.meta.settings.rate||1;
 const opts=L.map(v=>`<option value="${esc(v.voiceURI||v.name)}" ${cur&&v===cur?'selected':''}>${esc(v.name.replace(/\s*\(.*?\)\s*/g,' ').trim())}${/premium|enhanced|neural|natural|online/i.test(v.name)?' ★':''} · ${esc(v.lang)}</option>`).join('');
 return `<div class="card"><h3 style="font-size:18px;margin-bottom:8px">Listen voice</h3>
 ${L.length?`<label for="voiceSel">Voice (best ones first, ★ = high quality)</label><select id="voiceSel">${opts}</select>
 <label for="rateSel" style="margin-top:10px">Speed</label><select id="rateSel">${[[.8,'Slow'],[.9,'A little slow'],[1,'Normal'],[1.1,'A little fast'],[1.2,'Fast']].map(([x,n])=>`<option value="${x}" ${Math.abs(r-x)<.01?'selected':''}>${n}</option>`).join('')}</select>
 <button class="btn" id="voiceTry" type="button" style="margin-top:12px">${ic('volume')} Try this voice</button>`:'<p class="note">Voices are loading. Open this page again in a moment.</p>'}
 <p class="note" style="margin-bottom:0">For the most natural voice, download one on your iPad or iPhone: Settings › Accessibility › Spoken Content › Voices › English. Pick a voice marked Premium or Enhanced (for example Ava, Zoe or the Indian English voice Rishi or Veena), then come back here and choose it.</p></div>
 `}
function vSettings(){
 setTitle('Settings',true);
 const s=P.meta.settings,total=decks.reduce((a,d)=>a+d.cards.length,0);
 return `<div class="card"><h3 style="font-size:18px;margin-bottom:8px">Day and night mode</h3><div class="seg" style="margin:0;background:var(--soft);box-shadow:none">${[['light','Day'],['dark','Night'],['auto','Auto']].map(([k,n])=>`<button type="button" data-theme-set="${k}" aria-pressed="${themePref()===k}">${n}</button>`).join('')}</div><p class="note" style="margin-bottom:0">Auto follows your iPad or iPhone setting. You can also tap the sun or moon button at the top of any screen.</p></div>
 ${voiceCard()}<div class="card"><h3 style="font-size:18px;margin-bottom:8px">App update</h3><p class="note" style="margin-top:0" id="verNote">Get the newest cards and features. Your progress is kept.</p><button class="prim wide" id="updNow" type="button">Check for update</button></div>
 <div class="card"><h3 style="font-size:18px;margin-bottom:10px">Daily targets</h3>
 <div class="grid2"><div><label for="goal">Daily goal (cards)</label><input id="goal" type="number" min="1" max="1000" inputmode="numeric" value="${s.goal||50}"></div><div><label for="exam">Exam date</label><input id="exam" type="date" value="${esc(s.exam||'')}"></div>
 <div><label for="newPerDay">New cards per deck</label><input id="newPerDay" type="number" min="0" max="500" inputmode="numeric" value="${s.newPerDay}"></div><div><label for="newTotal">New cards in total</label><input id="newTotal" type="number" min="0" max="1000" inputmode="numeric" value="${s.newTotal??40}"></div></div>
 <button class="prim" id="saveSet" type="button" style="margin-top:12px">Save</button><p class="note" style="margin-bottom:0">Reviews of cards you've already seen are never limited.</p></div>
 <div class="card" id="syncBox"><h3 style="font-size:18px;margin-bottom:8px">${ic('cloud')} Cloud sync with GitHub</h3>
  <div id="ghOff"><p class="note" style="margin-top:0">Saves your progress and bookmarks to a private gist in your GitHub account, so clearing your phone never loses them.</p>
   <ol class="note" style="padding-left:20px"><li><a href="https://github.com/settings/tokens/new?scopes=gist&amp;description=Prepo%20flashcards" target="_blank" rel="noopener">Open GitHub's token page</a>. Only the gist box is ticked. Set Expiration to No expiration, then tap Generate token.</li><li>Copy the token and save it in your iPhone Passwords or Notes.</li><li>Paste it here and tap Connect.</li></ol>
   <label for="ghToken">GitHub token</label><div class="row"><input id="ghToken" type="password" autocomplete="off" placeholder="ghp_…" style="flex:1"><button class="prim" id="ghConnect" type="button">Connect</button></div></div>
  <div id="ghOn" class="hidden"><p class="note" style="margin-top:0" id="syncState"></p><div class="row"><button class="btn" id="ghSyncNow" type="button">Sync now</button><button class="btn" id="ghOff2" type="button">Turn off on this phone</button></div></div></div>
 <div class="card"><h3 style="font-size:18px;margin-bottom:8px">Backup file</h3><p class="note" style="margin-top:0">An extra copy of your progress, saved to Files or iCloud Drive.</p>
  <div class="row"><button class="btn" id="exp" type="button">Save backup</button><button class="btn" id="copy" type="button">Copy backup</button><label class="btn" style="display:flex;align-items:center;min-height:44px;padding:0 14px;border-radius:12px;margin:0;cursor:pointer">Restore from file<input id="imp" type="file" accept=".json,application/json,text/plain" class="hidden"></label></div>
  <details style="margin-top:12px"><summary>Paste a backup instead</summary><textarea id="paste" rows="4" style="margin-top:8px"></textarea><button class="btn" id="pasteGo" type="button" style="margin-top:8px">Restore pasted backup</button></details></div>
 <div class="card"><h3 style="font-size:18px;margin-bottom:8px">Where your data lives</h3><p class="note" style="margin:0">Your ${total} cards in ${decks.length} decks are built into this app, so clearing your phone never deletes them. Progress is kept on this phone${gh&&gh.token?' and synced to your private GitHub gist.':'. Connect GitHub above so a wipe can never lose it.'}</p><p class="note">Prepo, version 8.</p></div>`;
}

/* ---------- study screen ---------- */
function startStudy(ids,title,only){
 Q=buildQueue(ids,only);if(!Q.total&&!only){toast('Nothing due here right now.');Q=null;return}
 $('#study').classList.remove('hidden');
 $('#sname').textContent=title||(ids.length===1?deckMap[ids[0]].name:ids.length===decks.length?'All decks':subjOf(deckMap[ids[0]].subject).name);
 next();
}
function endStudy(){Q=null;$('#study').classList.add('hidden');render();if(changed())syncSoon(0)}
function sprog(){const n=Q.count,t=Math.max(Q.total,n);$('#sprog').innerHTML=`<div class="bar"><b style="width:${t?n/t*100:0}%"></b></div><span>${n} / ${t}</span><span class="cnt" style="font-size:13px"><span class="n">${Q.N.length}</span><span class="l">${Q.L.filter(c=>stOf(c).d<=Date.now()+20*MIN).length}</span><span class="d">${Q.R.length}</span></span>`}
function next(){
 try{speechSynthesis.cancel()}catch(e){}speaking=null;
 Q.cur=pick();Q.shown=false;Q.at=Date.now();sprog();$('#undo').disabled=!Q.undo;
 if(!Q.cur){
  const now=Date.now(),later=Q.L.map(stOf).filter(Boolean).sort((a,b)=>a.d-b.d)[0];
  $('#face').innerHTML=`<div class="done"><span class="chip">${ic('check2')}Session complete</span><h2>Done for now</h2><p>${esc(String(P.meta.log[dayKey()]||0))} cards reviewed today.</p>${later?`<p class="note">${Q.L.length} learning ${Q.L.length===1?'card comes':'cards come'} back in about ${Math.max(1,Math.round((later.d-now)/MIN))} min.</p>`:''}</div>`;
  $('#act').innerHTML=`<button class="prim wide" id="fin" type="button">Back</button>`;return}
 renderCard();
}
function renderCard(){
 const {card,deck}=cardMap[Q.cur],dk=deckMap[deck],st=stOf(Q.cur),s=subjOf(dk.subject);
 const img=safeImg(card.img),aimg=safeImg(card.aimg),mp=mapOf(dk);
 const oi=card.q.search(/\n\(a\) /),qText=oi>0?card.q.slice(0,oi):card.q,qOpts=oi>0?card.q.slice(oi+1).split('\n'):[];
 let h=`<div class="fcard" id="fcard"><div class="row" style="justify-content:space-between"><span class="chip">${ic(s.icon)}${esc(s.name)}</span>${!st||st.s===0?'<span class="chip y">New</span>':Q.shown?'<span class="chip y">Answer</span>':''}</div><div class="note" style="margin-top:6px">${esc(dk.name)}</div><div class="q">${fmt(qText)}</div>${qOpts.length?`<ul class="opts">${qOpts.map(o=>`<li class="${Q.shown&&o.replace(/^\([a-d]\)\s*/,'').trim()===String(card.a).trim()?'ok':''}">${fmt(o)}</li>`).join('')}</ul>`:''}${img?`<img src="${esc(img)}" alt="">`:''}`;
 if(Q.shown){h+=`<div class="abox">${card.a?`<div class="lab">Answer</div><div class="a">${fmtAns(card.a)}</div>`:''}</div>${aimg?`<img src="${esc(aimg)}" alt="">`:''}`;
  if(card.exp)h+=`<div class="xbox e"><b>${ic('check')}Explanation</b>${fmt(card.exp)}</div>`;
  if(card.mnemonic)h+=`<div class="xbox m"><b>${ic('zap')}Mnemonic</b>${fmt(card.mnemonic)}</div>`;
  if(card.oneliner)h+=`<div class="xbox o"><b>${ic('target')}One-liner revision</b>${fmt(card.oneliner)}</div>`;
  h+=`<div class="fsp"></div><div class="fbar"><button type="button" data-f="bm" class="${isBm(Q.cur)?'on':''}">${ic('bookmark')}${isBm(Q.cur)?'Bookmarked':'Bookmark'}</button><button type="button" data-f="say">${ic('volume')}Listen</button><button type="button" data-f="hide">${ic('x')}Not relevant</button>${mp?`<button type="button" data-f="map" data-m="${esc(mp)}">${ic('map')}Mind map</button>`:''}</div>`}
 h+='</div>';
 if(Q.shown)h+='<p class="hint">Swipe left for Again, right for Good</p>';
 $('#face').innerHTML=h;
 if(!Q.shown){$('#act').innerHTML=`<button class="dark wide" id="reveal" type="button">Show answer</button>`;return}
 const now=Date.now(),G=[['Again','again'],['Hard','hard'],['Good','check'],['Easy','check2']];
 $('#act').innerHTML=`<div class="grades">${G.map(([n,i],k)=>`<button class="g${k+1}" data-g="${k+1}" type="button">${ic(i)}${n}<small>${ivText(schedule(st,k+1,now,true),now)}</small></button>`).join('')}</div>`;
}
function answer(g){
 if(!Q||!Q.cur||!Q.shown)return;
 const cid=Q.cur,{deck}=cardMap[cid],now=Date.now(),prev=stOf(cid);
 const wasNew=!prev||prev.s===0;
 const ns=schedule(prev,g,now,false);
 Q.undo={rec:null,cid,prev,wasNew,L:[...Q.L],R:[...Q.R],N:[...Q.N],count:Q.count};
 (P.prog[deck]||(P.prog[deck]={}))[cid]=ns;
 const k=dayKey(now);P.meta.log[k]=(P.meta.log[k]||0)+1;
 const type=wasNew?'nw':prev.s===2?'rv':'lr',ms=Math.min(60000,Math.max(0,now-(Q.at||now))),hr=new Date(now).getHours();
 const D=P.meta.day[k]||(P.meta.day[k]={n:0,g:[0,0,0,0],nw:0,lr:0,rv:0,rf:0,ms:0});
 D.n++;D.g[g-1]++;D[type]++;if(type==='rv'&&g===1)D.rf++;D.ms+=ms;P.meta.hr[hr]++;Q.undo.rec={k,g,type,ms,hr};
 if(wasNew&&!Q.cram){const m=P.meta.nw[k]||(P.meta.nw[k]={});m[deck]=(m[deck]||0)+1}
 Q.R=Q.R.filter(c=>c!==cid);Q.N=Q.N.filter(c=>c!==cid);Q.L=Q.L.filter(c=>c!==cid);
 if(ns.s!==2&&ns.d<addDays(dayStart(now),1))Q.L.push(cid);
 Q.count++;flushSoon();next();
}
function undo(){
 if(!Q||!Q.undo)return;const u=Q.undo,{deck}=cardMap[u.cid],now=Date.now(),k=dayKey(now);
 P.prog[deck][u.cid]=u.prev?{...u.prev,t:now}:{s:0,e:2.5,i:0,r:0,l:0,k:0,t:now};
 P.meta.log[k]=Math.max(0,(P.meta.log[k]||1)-1);
 const r=u.rec,D=r&&P.meta.day[r.k];if(D){D.n=Math.max(0,D.n-1);D.g[r.g-1]=Math.max(0,D.g[r.g-1]-1);D[r.type]=Math.max(0,D[r.type]-1);if(r.type==='rv'&&r.g===1)D.rf=Math.max(0,D.rf-1);D.ms=Math.max(0,D.ms-r.ms);P.meta.hr[r.hr]=Math.max(0,P.meta.hr[r.hr]-1)}
 if(u.wasNew&&!Q.cram&&P.meta.nw[k])P.meta.nw[k][deck]=Math.max(0,(P.meta.nw[k][deck]||1)-1);
 Object.assign(Q,{L:u.L,R:u.R,N:u.N,count:u.count,undo:null});
 Q.cur=u.cid;Q.shown=false;Q.at=Date.now();sprog();$('#undo').disabled=true;renderCard();flushSoon();
}
function hideCard(cid){P.meta.hide[cid]=[1,Date.now()];flushSoon(1500)}
function unhideCard(cid){P.meta.hide[cid]=[0,Date.now()];flushSoon(1500)}
function toggleBm(cid){const on=!isBm(cid);P.meta.bm[cid]=[on?1:0,Date.now()];flushSoon(1500);return on}
const BADV=/Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Ralph|Kathy|Grandma|Grandpa|Eddy|Flo|Reed|Rocko|Sandy|Shelley|Hysterical/i;
function voiceList(){let v=[];try{v=speechSynthesis.getVoices()}catch(e){}
 return v.filter(x=>/^en/i.test(x.lang)&&!BADV.test(x.name)).map(x=>{let sc=0;const n=x.name;
  if(/premium/i.test(n))sc+=60;else if(/enhanced|neural|natural|online/i.test(n))sc+=45;
  if(/google/i.test(n))sc+=25;
  if(/en[-_]IN/i.test(x.lang))sc+=14;else if(/en[-_](GB|US|AU|IE)/i.test(x.lang))sc+=10;
  if(/Ava|Zoe|Samantha|Daniel|Karen|Moira|Rishi|Veena|Serena|Allison|Evan|Nathan|Joelle|Noelle|Susan|Tom|Isha|Aria|Jenny|Sonia|Libby|Neerja|Prabhat/i.test(n))sc+=10;
  return {v:x,sc}}).sort((a,b)=>b.sc-a.sc).map(o=>o.v)}
function pickVoice(){const L=voiceList(),want=P.meta.settings.voice;return (want&&L.find(v=>v.voiceURI===want||v.name===want))||L[0]||null}
function speakText(t){return String(t||'')
 .replace(/\n?\((?:The book|The book's|Not in the book|If an exam)[^)]*\)/gi,'').replace(/\*\*/g,'')
 .replace(/\bsq\.? ?km\b/gi,'square kilometres').replace(/(\d)\s?km\b/gi,'$1 kilometres').replace(/(\d)\s?cm\b/g,'$1 centimetres').replace(/(\d)\s?m\b/g,'$1 metres').replace(/(\d)\s?ha\b/g,'$1 hectares')
 .replace(/°\s?C\b/g,' degrees Celsius').replace(/°/g,' degrees ').replace(/′/g,' minutes').replace(/(\d)\s?[–-]\s?(\d)/g,'$1 to $2').replace(/&/g,' and ')
 .replace(/\be\.g\./gi,'for example').replace(/\bi\.e\./gi,'that is').replace(/\bvs\b/gi,'versus').replace(/\bapprox\./gi,'about')
 .replace(/\n\(([a-d])\)\s*/g,'. Option $1: ').replace(/^\s*(\d+)\.\s+/gm,'$1, ').replace(/\n+/g,'. ').replace(/\s*[:;]\s*/g,', ').replace(/\s{2,}/g,' ').trim()}
let speaking=null;
function say(cid,btn){try{
 if(speaking===cid&&speechSynthesis.speaking){speechSynthesis.cancel();speaking=null;if(btn)btn.innerHTML=ic('volume')+'Listen';return}
 const {card}=cardMap[cid];speechSynthesis.cancel();
 const v=pickVoice(),rate=P.meta.settings.rate||1;
 const parts=[speakText(card.q)];if(Q&&Q.shown&&card.a)parts.push('Answer.',speakText(card.a));
 const chunks=parts.flatMap(t=>t.match(/[^.!?]+[.!?]*/g)||[t]).map(x=>x.trim()).filter(Boolean);
 speaking=cid;if(btn)btn.innerHTML=ic('x')+'Stop';
 chunks.forEach((c,k)=>{const u=new SpeechSynthesisUtterance(c);if(v){u.voice=v;u.lang=v.lang}else u.lang='en-IN';u.rate=rate*.95;u.pitch=1;
  if(k===chunks.length-1)u.onend=u.onerror=()=>{if(speaking===cid){speaking=null;if(btn&&btn.isConnected)btn.innerHTML=ic('volume')+'Listen'}};speechSynthesis.speak(u)});
}catch(e){toast('Listening is not available on this device.')}}
try{speechSynthesis.onvoiceschanged=()=>{if(tab==='settings'&&!Q)render()}}catch(e){}

/* ---------- cloud sync (private GitHub gist) ---------- */
const GKEY='ossc-gh-sync',GFILE='ossc-progress.json',GDESC='OSSC CGL flashcards progress (keep this, the app syncs to it)';
let gh=null;try{gh=JSON.parse(localStorage.getItem(GKEY)||'null')}catch(e){}
const saveGh=()=>{try{gh?localStorage.setItem(GKEY,JSON.stringify(gh)):localStorage.removeItem(GKEY)}catch(e){}};
let syncS='local',syncing=false,syncAgain=false,syncT=null,lastPull=0;
const SYNC={local:'Not synced',saving:'Syncing…',synced:'Synced',slow:'Offline, saved here',error:'Sync needs attention'};
function setSync(s){syncS=s;const b=$('#sync');b.dataset.s=s;b.querySelector('span').textContent=SYNC[s];if(tab==='settings')renderSyncBox()}
$('#sync').onclick=()=>{if(syncS==='local'||syncS==='error'){stack=[['progress',null]];go('settings');setTimeout(()=>$('#syncBox')?.scrollIntoView({behavior:'smooth'}),50)}else toast({saving:'Saving your progress to GitHub…',synced:'All progress is saved to your GitHub account.',slow:'Can\'t reach GitHub right now. Answers are kept on this phone and will sync when you are back online.'}[syncS])};
async function ghApi(path,opt={}){
 const r=await fetch('https://api.github.com'+path,{...opt,cache:'no-store',headers:{'Accept':'application/vnd.github+json','Authorization':'Bearer '+gh.token,...(opt.body?{'Content-Type':'application/json'}:{})}});
 if(r.status===401||r.status===403||r.status===404&&path.startsWith('/gists/')){const e=new Error('auth '+r.status);e.auth=r.status!==404;e.gone=r.status===404;throw e}
 if(!r.ok)throw new Error('http '+r.status);return r.status===204?null:r.json();
}
async function findGist(){for(let pg=1;pg<=10;pg++){const l=await ghApi('/gists?per_page=100&page='+pg);const g=l.find(g=>g.files&&g.files[GFILE]);if(g)return g.id;if(l.length<100)break}return null}
function mergeIn(r){
 let newer=false;
 for(const[deck,cards]of Object.entries(r.prog||{})){const mine=P.prog[deck]||(P.prog[deck]={});
  for(const[cid,st]of Object.entries(cards||{})){if(!st||typeof st!=='object')continue;const l=mine[cid];
   if(!l||(st.t||0)>(l.t||0))mine[cid]={...st};else if((l.t||0)>(st.t||0))newer=true}}
 for(const[deck,cards]of Object.entries(P.prog))for(const cid of Object.keys(cards))if(!(r.prog&&r.prog[deck]&&r.prog[deck][cid]))newer=true;
 const m=r.meta||{};
 if(m.settings&&(m.settings.st||0)>(P.meta.settings.st||0))P.meta.settings=Object.assign({},P.meta.settings,m.settings);else if((P.meta.settings.st||0)>((m.settings||{}).st||0))newer=true;
 for(const[k,v]of Object.entries(m.day||{})){if(!v||typeof v!=='object')continue;const l=P.meta.day[k];
  if(!l){P.meta.day[k]=JSON.parse(JSON.stringify(v));continue}
  if((v.n||0)>(l.n||0))P.meta.day[k]=JSON.parse(JSON.stringify(v));else if((l.n||0)>(v.n||0))newer=true}
 for(const k of Object.keys(P.meta.day))if(!(m.day&&k in m.day))newer=true;
 if(Array.isArray(m.hr)&&m.hr.length===24){const s1=m.hr.reduce((a,b)=>a+b,0),s2=P.meta.hr.reduce((a,b)=>a+b,0);if(s1>s2)P.meta.hr=[...m.hr];else if(s2>s1)newer=true}else if(P.meta.hr.some(x=>x))newer=true;
 for(const[k,v]of Object.entries(m.log||{}))if(typeof v==='number'){if(v>(P.meta.log[k]||0))P.meta.log[k]=v;else if(v<(P.meta.log[k]||0))newer=true}
 for(const k of Object.keys(P.meta.log))if(!(m.log&&k in m.log))newer=true;
 for(const[k,o]of Object.entries(m.nw||{})){const mine=P.meta.nw[k]||(P.meta.nw[k]={});for(const[d,v]of Object.entries(o||{}))if(typeof v==='number'&&v>(mine[d]||0))mine[d]=v}
 for(const[cid,v]of Object.entries(m.bm||{})){if(!Array.isArray(v))continue;const l=P.meta.bm[cid];if(!l||v[1]>l[1])P.meta.bm[cid]=v;else if(l[1]>v[1])newer=true}
 for(const cid of Object.keys(P.meta.bm))if(!(m.bm&&cid in m.bm))newer=true;
 for(const[cid,v]of Object.entries(m.hide||{})){if(!Array.isArray(v))continue;const l=P.meta.hide[cid];if(!l||v[1]>l[1])P.meta.hide[cid]=v;else if(l[1]>v[1])newer=true}
 for(const cid of Object.keys(P.meta.hide))if(!(m.hide&&cid in m.hide))newer=true;
 const ids=new Set(P.meta.qz.map(a=>a.id));let addq=false;for(const a of m.qz||[])if(a&&a.id&&!ids.has(a.id)){P.meta.qz.push(a);addq=true}
 if(addq)P.meta.qz.sort((a,b)=>a.t-b.t);
 const rid=new Set((m.qz||[]).map(a=>a&&a.id));if(P.meta.qz.some(a=>!rid.has(a.id)))newer=true;
 return newer;
}
const addDaysKey=n=>dayKey(addDays(dayStart(),n));
function pruneNw(){for(const d of Object.keys(P.meta.nw))if(d<addDaysKey(-3))delete P.meta.nw[d]}
const changed=()=>(P.ver||0)!==(P.syncedVer||0);
function flushSoon(ms=3000){P.ver=(P.ver||0)+1;saveLocal();syncSoon(ms)}
function syncSoon(ms=3000){clearTimeout(syncT);syncT=setTimeout(sync,ms)}
async function sync(){
 if(!gh||!gh.token){setSync('local');return}
 if(syncing){syncAgain=true;return}
 syncing=true;setSync('saving');
 try{
  if(!gh.gist){gh.gist=await findGist();saveGh()}
  let need=changed();
  if(gh.gist){
   const g=await ghApi('/gists/'+gh.gist),f=g.files&&g.files[GFILE];let remote=null;
   try{remote=JSON.parse(f&&f.content||'null')}catch(e){}
   if(remote&&remote.prog){if(mergeIn(remote))need=true;if(decks.length&&rehome())need=true}else need=true;
   lastPull=Date.now();saveLocal();if(!Q)render();
  }else need=true;
  if(need){
   const sent=P.ver||0;pruneNw();
   const files={[GFILE]:{content:backup()}};
   if(gh.gist)await ghApi('/gists/'+gh.gist,{method:'PATCH',body:JSON.stringify({files})});
   else{const g=await ghApi('/gists',{method:'POST',body:JSON.stringify({description:GDESC,public:false,files})});gh.gist=g.id}
   P.syncedVer=sent;saveLocal();
  }
  gh.last=Date.now();gh.err=null;saveGh();setSync(changed()?'saving':'synced');if(changed())syncAgain=true;
 }catch(e){
  if(e.gone){gh.gist=null;saveGh();syncAgain=true}
  else if(e.auth){gh.err='GitHub refused the token. It may have expired or lack the gist permission.';saveGh();setSync('error')}
  else{setSync('slow');syncSoon(30000)}
 }finally{syncing=false;if(syncAgain){syncAgain=false;syncSoon(800)}}
}
function renderSyncBox(){
 if(!$('#syncBox'))return;const on=gh&&gh.token,b=$('#syncState');
 $('#ghOn').classList.toggle('hidden',!on);$('#ghOff').classList.toggle('hidden',!!on);
 if(on)b.textContent=(gh.err?gh.err+' ':'')+(gh.last?'Last synced '+new Date(gh.last).toLocaleString(undefined,{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})+'.':'Not synced yet.');
}
async function ghConnect(){const t=$('#ghToken').value.trim();if(!/^(gh[pousr]_|github_pat_)[A-Za-z0-9_]{20,}$/.test(t)){toast('That doesn\'t look like a GitHub token. It starts with ghp_ or github_pat_.');return}
 gh={token:t,gist:null};$('#ghToken').value='';saveGh();renderSyncBox();
 try{await ghApi('/gists?per_page=1')}catch(e){gh=null;saveGh();renderSyncBox();toast(e.auth?'GitHub refused this token. Make sure it has the gist permission.':'Couldn\'t reach GitHub. Check your internet and try again.');return}
 toast('Connected. Your progress will sync to GitHub.');sync()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){saveLocal();if(changed())sync()}else{if(!Q)render();if(Date.now()-lastPull>30000)sync()}});
addEventListener('online',()=>sync());

/* ---------- backup ---------- */
const backup=()=>JSON.stringify({app:'ossc-cgl-cards',v:1,at:new Date().toISOString(),prog:P.prog,meta:P.meta});
function restore(txt){
 let j;try{j=JSON.parse(txt)}catch(e){toast('That file is not a valid backup.');return}
 if(!j||j.app!=='ossc-cgl-cards'||!j.prog){toast('That file is not a backup from this app.');return}
 const before=JSON.stringify(P.prog);mergeIn(j);flushSoon(100);render();
 toast(JSON.stringify(P.prog)!==before?'Backup restored.':'Your current progress is already newer than this backup.');
}
async function exportFile(){
 const name='prepo-backup-'+dayKey()+'.json',file=new File([backup()],name,{type:'application/json'});
 try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:name});return}}catch(e){if(e&&e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);toast('Backup file saved.')}
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.remove('hidden');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.add('hidden'),3500)}

/* ---------- events ---------- */
function openZoom(src){const z=$('#zoom');$('#zimg').src=src;z.classList.remove('hidden');z.classList.remove('fit');z.scrollTo(0,0)}
$('#zclose').onclick=()=>$('#zoom').classList.add('hidden');
$('#zfit').onclick=()=>$('#zoom').classList.toggle('fit');
$('#main').addEventListener('click',e=>{
 const t=e.target.closest('button,[data-subj]');if(!t)return;const ds=t.dataset;
 if(ds.subj){go('subject',ds.subj,true)}
 else if(ds.study){startStudy([ds.study])}
 else if(ds.studysubj){startStudy(decksOf(ds.studysubj).map(d=>d.id))}
 else if(ds.map){openZoom(ds.map)}
 else if(ds.read){go('read',ds.read,true);if(ds.read==='__search')renderSearch()}
 else if(ds.go){go(ds.go,null,true)}
 else if(ds.tabGo){stack=[];go(ds.tabGo)}
 else if(ds.range){statR=+ds.range;const y=scrollY;render();scrollTo(0,y)}
 else if(ds.cal){calM=Math.min(0,calM+(+ds.cal));const y=scrollY;render();scrollTo(0,y)}
 else if(ds.act==='studyall'){startStudy(mainIds(),'All decks')}
 else if(ds.act==='studybm'){const ids=Object.keys(P.meta.bm).filter(k=>isBm(k)&&cardMap[k]);startStudy([...new Set(ids.map(c=>cardMap[c].deck))],'Bookmarked cards',ids)}
 else if(ds.unhide){unhideCard(ds.unhide);const y=scrollY;render();scrollTo(0,y);toast('Card restored to its deck.')}
 else if(ds.act==='unhideall'){for(const c of hidIds())unhideCard(c);render();toast('All cards restored.')}
 else if(ds.act==='computer'){stack=[];go('topics');setTimeout(()=>$('#g-Computer')?.scrollIntoView({behavior:'smooth'}),50)}
 else if(t.id==='saveSet'){const n=(id,a,b,d)=>Math.max(a,Math.min(b,parseInt($('#'+id).value,10)||d));P.meta.settings={...P.meta.settings,newPerDay:n('newPerDay',0,500,10),newTotal:n('newTotal',0,1000,40),goal:n('goal',1,1000,50),exam:$('#exam').value||'',st:Date.now()};flushSoon(100);toast('Saved.')}
 else if(ds.themeSet){applyTheme(ds.themeSet);render()}
 else if(t.id==='voiceTry'){try{speechSynthesis.cancel();const v=pickVoice(),u=new SpeechSynthesisUtterance('Chilika is the largest brackish water lagoon in Asia. It became India\'s first Ramsar site in 1981.');if(v){u.voice=v;u.lang=v.lang}u.rate=(P.meta.settings.rate||1)*.95;speechSynthesis.speak(u)}catch(err){toast('Listening is not available on this device.')}}
 else if(t.id==='updNow')checkUpdate(t);
 else if(t.id==='ghConnect')ghConnect();
 else if(t.id==='ghSyncNow')sync();
 else if(t.id==='ghOff2'){gh=null;saveGh();setSync('local');renderSyncBox();toast('Sync turned off on this phone. Your saved copy on GitHub is kept.')}
 else if(t.id==='exp')exportFile();
 else if(t.id==='copy'){navigator.clipboard.writeText(backup()).then(()=>toast('Backup copied. Paste it into Notes or a message to yourself.'),()=>{$('#paste').value=backup();$('#paste').closest('details').open=true;toast('Copy the text in the box below.')})}
 else if(t.id==='pasteGo')restore($('#paste').value);
});
$('#main').addEventListener('change',e=>{if(e.target.id==='voiceSel'||e.target.id==='rateSel'){P.meta.settings={...P.meta.settings,voice:$('#voiceSel').value,rate:+$('#rateSel').value,st:Date.now()};flushSoon(1000);return}if(e.target.id==='imp'){const f=e.target.files[0];if(f)f.text().then(restore);e.target.value=''}});
$('#main').addEventListener('input',e=>{if(e.target.id==='q'){readQ=e.target.value;renderSearch()}});
$('#sback').onclick=endStudy;$('#undo').onclick=undo;
$('#act').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='reveal'){Q.shown=true;renderCard()}else if(b.id==='fin')endStudy();else if(b.dataset.g)answer(+b.dataset.g)};
$('#face').onclick=e=>{
 const f=e.target.closest('[data-f]');if(f&&Q){if(f.dataset.f==='bm'){const on=toggleBm(Q.cur);f.classList.toggle('on',on);f.innerHTML=ic('bookmark')+(on?'Bookmarked':'Bookmark')}else if(f.dataset.f==='say')say(Q.cur,f);else if(f.dataset.f==='hide'){const c=Q.cur;hideCard(c);Q.R=Q.R.filter(x=>x!==c);Q.N=Q.N.filter(x=>x!==c);Q.L=Q.L.filter(x=>x!==c);Q.total=Math.max(0,Q.total-1);Q.undo=null;toast('Moved to Not relevant cards. You can restore it from Flashcards.');next()}else if(f.dataset.f==='map')openZoom(f.dataset.m);return}
 const im=e.target.closest('img');if(im&&Q&&Q.shown){openZoom(im.getAttribute('src'));return}
 if(Q&&Q.cur&&!Q.shown){Q.shown=true;renderCard()}};
let sx=null,sy=null;
$('#face').addEventListener('touchstart',e=>{if(!Q||!Q.shown)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
$('#face').addEventListener('touchmove',e=>{if(sx==null)return;const dx=e.touches[0].clientX-sx,dy=e.touches[0].clientY-sy;if(Math.abs(dx)>Math.abs(dy)){const c=$('#fcard');if(c)c.style.transform=`translateX(${dx*.6}px) rotate(${dx/40}deg)`}},{passive:true});
$('#face').addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;const c=$('#fcard');if(c)c.style.transform='';if(Math.abs(dx)>90&&Math.abs(dx)>Math.abs(dy)*1.5)answer(dx>0?3:1)});
document.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;
 if(Q){if((e.key===' '||e.key==='Enter')&&Q.cur){e.preventDefault();if(!Q.shown){Q.shown=true;renderCard()}else answer(3)}else if(/^[1-4]$/.test(e.key))answer(+e.key);else if(e.key==='Escape'){if(!$('#zoom').classList.contains('hidden'))$('#zoom').classList.add('hidden');else endStudy()}}
});

/* ---------- move saved progress when a card moves to another deck ---------- */
function rehome(){
 let moved=0;
 for(const [dk,cards] of Object.entries(P.prog)){if(deckMap[dk]&&!/^comp-/.test(dk))continue;
  for(const [cid,st] of Object.entries(cards)){const m=cardMap[cid];if(!m||m.deck===dk)continue;
   const to=P.prog[m.deck]||(P.prog[m.deck]={});if(!to[cid]||(st.t||0)>(to[cid].t||0)){to[cid]={...st};moved++}
   delete cards[cid]}
  if(!Object.keys(cards).length)delete P.prog[dk]}
 if(moved){P.ver=(P.ver||0)+1;saveLocal()}
 return moved;
}

/* ---------- boot ---------- */
async function loadAll(){
 const idx=await (await fetch('decks/index.json',{cache:'no-cache'})).json();
 subjects=idx.subjects||[];
 const list=await Promise.all(idx.decks.map(f=>fetch('decks/'+f,{cache:'no-cache'}).then(r=>r.json()).catch(()=>null)));
 decks=list.filter(d=>d&&d.id&&Array.isArray(d.cards));
 for(const dk of decks){deckMap[dk.id]=dk;for(const c of dk.cards)cardMap[c.id]={card:c,deck:dk.id};if(!subjects.some(s=>s.id===dk.subject))subjects.push({id:dk.subject,name:dk.subject,group:'GS',icon:'book'})}
}
loadAll().then(()=>{rehome();render()}).catch(()=>{$('#main').innerHTML='<div class="card empty"><p>Couldn\'t load the cards. Check your internet connection and reopen the app.</p></div>'});
sync();
setInterval(()=>{if(!Q&&(tab==='home'||tab==='flash'))render()},60000);
async function curVer(){try{const k=(await caches.keys()).find(k=>k.startsWith('ossc-cards-'));return k?k.slice(11):''}catch(e){return ''}}
async function checkUpdate(btn){
 if(!navigator.onLine){toast('You are offline. Connect to the internet to update.');return}
 btn.disabled=true;btn.textContent='Checking…';saveLocal();
 const reset=()=>{btn.disabled=false;btn.textContent='Check for update'};
 try{
  const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();
  if(!r){location.reload();return}
  await r.update();
  const w=r.installing||r.waiting;
  if(!w){btn.textContent='You have the latest version';toast('Prepo is up to date.');setTimeout(reset,2500);return}
  btn.textContent='Updating…';
  if(w.state!=='activated')await new Promise(res=>{const t=setTimeout(res,20000);w.addEventListener('statechange',()=>{if(w.state==='activated'||w.state==='redundant'){clearTimeout(t);res()}})});
  location.reload();
 }catch(e){reset();toast('Could not check right now. Try again in a minute.')}
}
if('serviceWorker' in navigator){
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{r.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')r.update().catch(()=>{})})}).catch(()=>{}));
 let had=!!navigator.serviceWorker.controller,re=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!re&&!Q){re=true;location.reload()}else if(had)toast('An update is ready. It will load next time you open the app.');had=true});
}
}
