/* What the booking page and the studio diary share: treatments, opening hours, appointments. */
const T=[
 {id:'clean',n:'ניקוי פנים עמוק',min:75,p:320,red:3,ok:[7,14],d:'אדים, הוצאת שחורים ומסכת חימר. יום עד שלושה של אדמומיות.'},
 {id:'peel',n:'פילינג עדין',min:45,p:290,red:7,ok:[14,28],d:'חומצת פירות שמחליקה את המרקם. עד שבוע של אדמומיות וקילוף קל.'},
 {id:'hyd',n:'טיפול לחות',min:60,p:280,red:0,ok:[1,4],d:'סרום, מסכה קרה ועיסוי קצר. ממשיכים את היום, רק בלי אימון וסאונה.'},
 {id:'mass',n:'עיסוי פנים',min:50,p:260,red:0,ok:[0,3],d:'לסת, לחיים, מצח ועורף. בלי מכשירים, רק ידיים.'},
 {id:'talk',n:'פגישת היכרות',min:20,p:0,red:0,ok:[21,56],d:'מסתכלים על העור ומחליטים ביחד מה מתאים, אם בכלל.'}];
const DAY=864e5,WD=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'],MO=['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
const day0=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const diff=(a,b)=>Math.round((a-b)/DAY);
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const unkey=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c,12)};
const hm=m=>`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`,dm=d=>`${d.getDate()} ב${MO[d.getMonth()]}`,full=d=>`${d.getDay()===6?'שבת':'יום '+WD[d.getDay()]}, ${dm(d)}`;
const TR=id=>T.find(t=>t.id===id),block=t=>Math.ceil((t.min+10)/30)*30; // ten minutes to change the linen

/* Jewish holidays, from the browser's own Hebrew calendar */
let HF=null;try{HF=new Intl.DateTimeFormat('en-u-ca-hebrew',{day:'numeric',month:'long'})}catch(e){}
const HOL={'1 Tishri':'ראש השנה','2 Tishri':'ראש השנה','10 Tishri':'יום כיפור','15 Tishri':'סוכות','22 Tishri':'שמחת תורה','15 Nisan':'פסח','21 Nisan':'שביעי של פסח','6 Sivan':'שבועות'};
const heb=d=>{if(!HF)return'';const p=HF.formatToParts(d),g=t=>(p.find(x=>x.type===t)||{}).value;return g('day')+' '+g('month')};
const holiday=d=>HOL[heb(d)];
function hours(d){const w=d.getDay();if(w===6||holiday(d))return null;return w===5||holiday(add(d,1))?[540,780]:[540,1140]}

/* saved in this browser only */
const LS='likrat-demo-1';let mem=null;
const load=()=>{try{const s=localStorage.getItem(LS);if(s)return JSON.parse(s)}catch(e){}return mem||{b:[],x:[],k:[]}};
const save=s=>{mem=s;try{localStorage.setItem(LS,JSON.stringify(s))}catch(e){}};

/* made-up appointments, the same ones every time for the same date */
const NM=['מיכל','יעל','רותם','דנה','אורית','נועם','שירה','ליאת','הדס','טל','ענת','מור','גלית','עדי','סיון','רוני'];
function seeded(d){
 const h=hours(d);if(!h)return[];
 let a=0;for(const c of key(d))a=(Math.imul(a^c.charCodeAt(0),16777619)+0x9e3779b9)|0;
 const r=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
 const o=[];let t=h[0];
 while(t<h[1]){const x=T[Math.floor(r()*5)],n=NM[Math.floor(r()*NM.length)];
  if(r()<.3&&t+block(x)<=h[1]){o.push({id:key(d)+'@'+t,d:key(d),s:t,t:x.id,name:n,demo:1});t+=block(x)}else t+=30}
 return o}
function appts(d,st=load()){const k=key(d);return[...seeded(d).filter(b=>!st.x.includes(b.id)),...st.b.filter(b=>b.d===k)].sort((a,b)=>a.s-b.s)}
function free(d,t,now=new Date(),st=load()){
 const h=hours(d);if(!h)return[];
 const L=block(t),k=key(d),busy=[...appts(d,st).map(b=>[b.s,b.s+block(TR(b.t))]),...st.k.filter(b=>b.d===k).map(b=>[b.s,b.e])];
 const n=diff(d,day0(now)),min=n<0?1e9:n===0?now.getHours()*60+now.getMinutes()+120:0,o=[];
 for(let s=h[0];s+L<=h[1];s+=30)if(s>=min&&!busy.some(([a,b])=>s<b&&s+L>a))o.push(s);
 return o}

/* display settings and small dialogs, on both pages */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const el=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a){if(k==='on')e.addEventListener('click',a.on);else if(k==='text')e.textContent=a[k];else if(a[k]!==false&&a[k]!=null)e.setAttribute(k,a[k]===true?'':a[k])}e.append(...c.filter(x=>x!=null));return e};
const VIEW='likrat-view';let view={};try{view=JSON.parse(localStorage.getItem(VIEW))||{}}catch(e){}
function applyView(){
 root.style.setProperty('--fs',view.fs?1.2:1);for(const k of['hc','ul'])root.classList.toggle(k,!!view[k]);
 root.classList.toggle('still',view.still??matchMedia('(prefers-reduced-motion:reduce)').matches);
 $$('[data-o]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.o==='still'?root.classList.contains('still'):!!view[b.dataset.o]));
 dispatchEvent(new Event('viewchange'))}
addEventListener('DOMContentLoaded',()=>{
 applyView();
 $$('[data-o]').forEach(b=>b.onclick=()=>{const k=b.dataset.o;view[k]=k==='still'?!root.classList.contains('still'):!view[k];try{localStorage.setItem(VIEW,JSON.stringify(view))}catch(e){}applyView()});
 $$('[data-open]').forEach(b=>b.addEventListener('click',()=>{$$('dialog[open]').forEach(d=>d.close());$('#'+b.dataset.open).showModal()}));
 $$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()}))});
