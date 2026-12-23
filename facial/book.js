(()=>{
const today=day0(new Date()),LAST=90,ROWS=6;
let t=TR('clean'),ev=null,pick=null,slot=null,moving=null,view0=0; // view0: how many weeks ahead the calendar starts
const week0=add(today,-today.getDay());
const range=()=>pick?{red:t.red,ok:t.ok[1]}:null;
const good=d=>ev&&(n=>n>=t.ok[0]&&n<=t.ok[1])(diff(ev,d));
const open=d=>{const n=diff(d,today);return n>=0&&n<=LAST?free(d,t):[]};
const days=n=>n===1?'יום אחד':n===2?'יומיים':n+' ימים';

/* treatments */
for(const x of T)$('#tr').append(el('label',{class:'tr'},el('input',{type:'radio',name:'t',value:x.id,checked:x===t}),el('b',{text:x.n}),el('span',{text:x.p?`${x.min} דק׳, ${x.p} ₪`:`${x.min} דק׳, ללא עלות`}),el('small',{text:x.d})));
$('#tr').addEventListener('change',e=>{t=TR(e.target.value);slot=null;if(pick&&!open(pick).length)pick=null;if(ev&&!pick)centre();show()});

/* event date */
for(const i of[$('#e0'),$('#e1')]){i.min=key(today);i.max=key(add(today,400))}
function setEvent(v,choose){ev=v?unkey(v):null;if(ev&&(isNaN(ev)||diff(ev,today)<0))ev=null;$('#e0').value=$('#e1').value=ev?key(ev):'';$('#noev').hidden=!ev;
 if(ev){if(choose&&!fits(t))t=T.find(x=>x.id!=='talk'&&fits(x))||t;$(`#tr input[value=${t.id}]`).checked=true;pick=slot=null;centre()}
 show()}
/* open the calendar on the week of the first good day */
const centre=()=>{view0=Math.min(9,Math.max(0,Math.floor(diff(firstGood()||today,week0)/7)))};
const firstGood=(x=t)=>{if(!ev)return null;for(let n=x.ok[1];n>=x.ok[0];n--){const d=add(ev,-n),k=diff(d,today);if(k>=0&&k<=LAST&&free(d,x).length)return d}return null};
const fits=x=>!!firstGood(x);
$('#e1').addEventListener('change',e=>setEvent(e.target.value));
$('#noev').onclick=()=>{setEvent('');$('#e1').focus()};
$('#when').onsubmit=e=>{e.preventDefault();if(!$('#e0').value){$('#e0').focus();try{$('#e0').showPicker()}catch(_){}return}setEvent($('#e0').value,1);go()};
const go=()=>{$('#book').scrollIntoView();$('#bh').focus({preventScroll:true})};

/* calendar: six weeks in a row, so the treatment and the event are seen together */
$('#prev').onclick=()=>{view0=Math.max(0,view0-4);cal()};$('#next').onclick=()=>{view0=Math.min(9,view0+4);cal()};
function state(d){ // what this day means for the skin
 const r=range(),n=pick?diff(d,pick):-1;
 if(ev&&key(d)===key(ev))return'evt';if(pick&&n===0)return'sel';
 if(r&&n>0&&(!ev||d<ev)){if(n<=r.red)return'red';if(n<=r.ok)return'okk'}
 if(!pick&&good(d)&&open(d).length)return'good';return''}
const word={evt:'האירוע',sel:'הטיפול',red:'אולי אדום',okk:'רגוע',good:'מתאים'};
function cal(){
 const s=add(week0,view0*7),e=add(s,ROWS*7-1),c=$('#cal'),had=document.activeElement&&document.activeElement.dataset.k;
 $('#mon').textContent=s.getMonth()===e.getMonth()?`${MO[s.getMonth()]} ${s.getFullYear()}`:`${MO[s.getMonth()]}${s.getFullYear()===e.getFullYear()?'':' '+s.getFullYear()} עד ${MO[e.getMonth()]} ${e.getFullYear()}`;
 $('#prev').disabled=!view0;$('#next').disabled=view0>=9;
 const hd=el('tr');['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'].forEach((x,i)=>hd.append(el('th',{scope:'col'},el('span',{'aria-hidden':'true',text:x}),el('span',{class:'sr',text:WD[i]}))));
 const old={};c.querySelectorAll('.d').forEach(b=>old[b.dataset.k]=b.style.getPropertyValue('--c')||getComputedStyle(b).backgroundColor);
 const body=el('tbody');
 for(let w=0;w<ROWS;w++){const tr=el('tr');
  for(let i=0;i<7;i++){const d=add(s,w*7+i),k=key(d),n=diff(d,today),f=open(d),st=state(d),same=x=>x&&['red','okk','good'].includes(x),pv=i&&same(state(add(d,-1))),nx=i<6&&same(state(add(d,1))),h=holiday(d),can=f.length>0;
   const sub=st?(st==='red'&&innerWidth<600?'אדום':word[st]):n<0?'':n===0?'היום':h||(!hours(d)?'סגור':n>LAST?'':can?'פנוי':'מלא');
   const b=el(can?'button':'div',{class:`d ${st}${pv?'':' r0'}${nx?'':' r1'}`,'data-k':k,style:`--i:${pick?Math.max(0,diff(d,pick)):0}`,type:can&&'button','aria-pressed':can?String(!!pick&&k===key(pick)):null,},
     el('b',{'data-m':d.getDate()===1||(!w&&!i)?'.'+(d.getMonth()+1):null},String(d.getDate()),(d.getDate()===1||(!w&&!i))?el('em',{text:' '+MO[d.getMonth()]}):null),el('small',{text:sub}),can?el('span',{class:'sr',text:`, ${full(d)}, ${f.length===1?'שעה פנויה אחת':f.length+' שעות פנויות'}`}):null);
   if(can)b.addEventListener('click',()=>{pick=d;slot=null;show();$('#cal').querySelector(`[data-k="${k}"]`)?.focus({preventScroll:true})});
   tr.append(el('td',{},b))}
  body.append(tr)}
 c.replaceChildren(el('thead',{},hd),body);
 /* let the colour wash in day after day */
 if(!root.classList.contains('still')){const bs=[...c.querySelectorAll('.d')].filter(b=>old[b.dataset.k]);bs.forEach(b=>{b.style.transition='none';b.style.background=old[b.dataset.k]});c.offsetWidth;bs.forEach(b=>{b.style.transition='';b.style.background=''})}
 if(had)c.querySelector(`button[data-k="${had}"]`)?.focus({preventScroll:true});
}
/* arrow keys move between free days */
$('#cal').addEventListener('keydown',e=>{const m={ArrowRight:-1,ArrowLeft:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!m||!e.target.dataset.k)return;e.preventDefault();let d=unkey(e.target.dataset.k);for(let i=0;i<42;i++){d=add(d,m);const b=$('#cal').querySelector(`button[data-k="${key(d)}"]`);if(b){b.focus();return}}});

function sentence(){
 const p=$('#say'),alt=x=>el('button',{type:'button',class:'lnk',text:`${x.n} כן יספיק`,on:()=>{t=x;$(`#tr input[value=${x.id}]`).checked=true;setEvent(key(ev))}});
 if(!pick){
  if(!ev)return p.replaceChildren('בחרו יום כדי לראות את השעות הפנויות.');
  const g=firstGood();
  if(g)return p.replaceChildren(`לאירוע ב-${dm(ev)} כדאי לבוא לטיפול הזה ${t.ok[0]?`${t.ok[0]} עד ${t.ok[1]} ימים לפני`:'באותו יום או עד שלושה ימים לפני'}. הימים המתאימים מסומנים.`);
  if(diff(ev,today)>LAST)return p.replaceChildren(`היומן פתוח שלושה חודשים קדימה, והאירוע רחוק יותר. אפשר להתחיל עכשיו ולקבוע שוב כשמתקרבים.`);
  const x=T.find(x=>x.id!==t.id&&x.id!=='talk'&&fits(x));
  return p.replaceChildren(`האירוע ב-${dm(ev)} קרוב מדי ל${t.n==='פילינג עדין'?'פילינג':t.n}. `,...(x?[alt(x),'.']:['לא נשאר תור מתאים, ועדיף לא לנסות משהו חדש ברגע האחרון.']))}
 const n=ev?diff(ev,pick):null,end=add(pick,t.red);let s=t.red?`באים ב${full(pick)}. עד ${dm(end)} יכולה להיות ${t.id==='peel'?'אדמומיות או קילוף קל':'אדמומיות'}.`:`באים ב${full(pick)}. בדרך כלל אפשר להמשיך את היום כרגיל.`;
 if(ev){if(n<0)s+=' זה כבר אחרי האירוע.';else if(n<=t.red&&t.red)s+=` האירוע ב-${dm(ev)}, וזה קרוב מדי. עדיף יום מוקדם יותר או טיפול עדין.`;else if(n===0)s+=' זה יום האירוע, אז כדאי שעה מוקדמת.';else s+=` עד האירוע יישארו ${days(n)}.`+(n>t.ok[1]&&t.id!=='talk'?' אפשר גם קרוב יותר.':'')}
 p.replaceChildren(s)}

function keyRow(){const k=$('#key');k.replaceChildren();const add1=(c,x)=>k.append(el('li',{},el('i',{style:'background:'+c}),x));
 if(pick){if(t.red)add1('var(--red)',t.id==='peel'?'אולי אדום או מתקלף':'אולי אדום');add1('var(--sunpale)','העור רגוע')}else if(ev)add1('#d9ebe2','יום מתאים לטיפול');if(ev)add1('var(--sun)','האירוע')}

function show(){cal();keyRow();sentence();
 $('#hw').hidden=!pick;$('#who').hidden=slot==null;
 if(pick){$('#hh').textContent=`שעות פנויות ב${full(pick)}`;$('#hrs').replaceChildren(...open(pick).map(m=>el('button',{type:'button','aria-pressed':String(m===slot),text:hm(m),on:()=>{slot=m;show();[...$('#hrs').children].find(b=>b.textContent===hm(m))?.focus({preventScroll:true});$('#who').scrollIntoView({block:'nearest'})}})))}
 if(slot!=null)$('#wh').textContent=`${t.n}, ${full(pick)} בשעה ${hm(slot)}`}

/* details */
const okPhone=v=>/^(\+?972|0)5\d{8}$/.test(v.replace(/[\s-]/g,''));
$('#who').onsubmit=e=>{e.preventDefault();
 const n=$('#nm').value.trim(),p=$('#ph').value.trim(),bad=[];
 const chk=(i,o,ok,m)=>{$(o).textContent=ok?'':m;$(i).setAttribute('aria-invalid',String(!ok));if(!ok)bad.push(i)};
 chk('#nm','#nme',n.length>1,'איך קוראים לכם?');chk('#ph','#phe',okPhone(p),'צריך מספר נייד, למשל 050-1234567');
 if(bad.length)return $(bad[0]).focus();
 const st=load();
 if(!free(pick,t,new Date(),st).includes(slot)){slot=null;show();$('#say').textContent='השעה הזאת נתפסה בינתיים. בחרו שעה אחרת.';return}
 const b={id:'u'+Date.now(),d:key(pick),s:slot,t:t.id,name:n,phone:p,talk:$('#tk').checked,ev:ev?key(ev):null};
 st.b=st.b.filter(x=>x.id!==moving);st.b.push(b);save(st);moving=null;booked(b,1)};

/* what to do before and after, with real dates once a day is chosen */
function plan(id){const a=[];
 if(id==='clean'||id==='peel')a.push([-5,'חמישה ימים לפני','מפסיקים רטינול וקרמים עם חומצות.']);
 if(id!=='talk')a.push([-1,'יום לפני','בלי שעווה ובלי גילוח בפנים.']);
 a.push([0,'ביום עצמו',id==='talk'?'תביאו את הקרמים שאתם משתמשים בהם, או תמונה שלהם.':'אפשר לבוא עם איפור, אנחנו מסירים. אחרי הטיפול מוותרים על אימון וסאונה עד מחר.']);
 if(id==='clean'||id==='peel')a.push([1,'מהבוקר שאחרי','קרם הגנה כל יום, גם כשמעונן. לא מגרדים ולא מקלפים, גם אם זה מציק.']);
 if(id==='clean'||id==='peel')a.push([TR(id).red+1,id==='peel'?'אחרי שבוע':'אחרי שלושה ימים','אם עדיין אדום, שורף או נפוח, מתקשרים אלינו. אם זה מחמיר, פונים לרופא.']);
 return a}
const li=(h,x)=>el('li',{},el('b',{text:h}),el('span',{text:x}));
$('#plan').append(...plan('clean').map(([,h,x])=>li(h,x)));

/* booked */
function booked(b,fresh){
 const x=TR(b.t),d=unkey(b.d),n=b.ev?diff(unkey(b.ev),d):null,box=$('#done');
 const at=(m)=>`${b.d.replace(/-/g,'')}T${String(Math.floor(m/60)).padStart(2,'0')}${String(m%60).padStart(2,'0')}00`,ttl=`${x.n}, לקראת`;
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//likrat//demo//HE','BEGIN:VEVENT',`UID:${b.id}@likrat.example`,`DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g,'')}`,`DTSTART;TZID=Asia/Jerusalem:${at(b.s)}`,`DTEND;TZID=Asia/Jerusalem:${at(b.s+x.min)}`,`SUMMARY:${ttl}`,'DESCRIPTION:תור לדוגמה\\, עסק בדיוני','BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY',`DESCRIPTION:${ttl}`,'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 const g='https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:ttl,dates:at(b.s)+'/'+at(b.s+x.min),ctz:'Asia/Jerusalem',details:'תור לדוגמה, עסק בדיוני'});
 const pl=plan(b.t).filter(([k])=>diff(add(d,k),today)>=0),late=['clean','peel'].includes(b.t)&&diff(d,today)<5;
 const undo=el('button',{type:'button',class:'lnk',text:'ביטול התור',on:()=>{if(undo.dataset.sure){const s=load();s.b=s.b.filter(q=>q.id!==b.id);save(s);reset('התור בוטל. השעה חזרה ליומן.')}else{undo.dataset.sure=1;undo.textContent='לבטל? לחצו שוב לאישור'}}});
 box.replaceChildren(
  el('div',{},el('h2',{id:'dn',tabindex:'-1'},el('span',{text:fresh?'קבענו.':'התור שלכם'}),el('span',{text:`${d.getDay()===6?'שבת':'יום '+WD[d.getDay()]}, ${hm(b.s)}`})),
   el('p',{class:'sum',text:`${x.n}, ${dm(d)}. ${x.min} דקות, ${x.p?x.p+' ₪, משלמים בסטודיו':'ללא עלות'}.${n>0?` עד האירוע יישארו ${days(n)}.`:''}${b.talk?' נתקשר אליכם לפני התור.':''}`}),
   el('div',{class:'acts'},el('a',{class:'btn y',href:g,target:'_blank',rel:'noopener',text:'הוספה ליומן גוגל'}),el('a',{class:'btn w',href:URL.createObjectURL(new Blob([ics],{type:'text/calendar'})),download:'likrat.ics',text:'קובץ ליומן אחר'})),
   el('div',{},el('button',{type:'button',class:'lnk',text:'ההודעה שתקבלו',on:()=>{$('#mt').textContent=`היי ${b.name}, קבענו ${x.n} ב${full(d)} בשעה ${hm(b.s)}.\n${pl.length&&pl[0][0]<0?`${dm(add(d,pl[0][0]))}: ${pl[0][2]}\n`:''}צריך לשנות? אפשר עד 24 שעות לפני.\nלקראת, 050-0000000`;$('#dm').showModal()}}),
    el('button',{type:'button',class:'lnk',text:'שינוי מועד',on:()=>{moving=b.id;t=x;$(`#tr input[value=${t.id}]`).checked=true;$('#nm').value=b.name;$('#ph').value=b.phone;$('#tk').checked=b.talk;ev=b.ev?unkey(b.ev):null;reset(`התור ב${full(d)} בשעה ${hm(b.s)} נשמר עד שתקבעו מועד חדש.`,1)}}),undo),
   el('a',{class:'lnk',href:'diary.html#'+b.d,text:'איך זה נראה ביומן של הסטודיו'})),
  el('ol',{class:'plan'},late?li('כבר היום','מפסיקים רטינול וקרמים עם חומצות. אם השתמשתם בהם השבוע, מתקשרים אלינו לפני התור.'):'',...pl.map(([k,,s])=>li(full(add(d,k)),s)),n>0?li(full(unkey(b.ev)),'האירוע. תיהנו.'):''));
 $('#tool').hidden=true;$('.book>.lead').hidden=true;box.hidden=false;$('#bh').className='sr';
 if(fresh){$('#book').scrollIntoView();$('#dn').focus({preventScroll:true})}}
function reset(m,keep){$('#tool').hidden=false;$('.book>.lead').hidden=false;$('#done').hidden=true;$('#bh').className='';pick=slot=null;if(!keep)moving=null;$('#e0').value=$('#e1').value=ev?key(ev):'';$('#noev').hidden=!ev;show();$('#say').textContent=m;$('#bh').focus({preventScroll:true});$('#book').scrollIntoView()}

show();
const mine=load().b.filter(b=>diff(unkey(b.d),today)>=0).pop();if(mine)booked(mine);
/* the button that follows you on a phone hides where it is not needed */
const seen=new Set,io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));$('#stick').classList.toggle('off',!!seen.size)},{rootMargin:'-10% 0px'});io.observe($('#book'));io.observe($('#open'));io.observe($('.last'));
})();
