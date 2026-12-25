(()=>{
const today=day0(new Date()),LAST=90,ROWS=6;
let t=TR('clean'),ev=null,pick=null,slot=null,moving=null,from=null,shown=new Set,view0=0; // view0: how many weeks ahead the calendar starts
const week0=add(today,-today.getDay());
const range=()=>pick?{red:t.red,ok:t.ok[1]}:null;
const good=d=>ev&&(n=>n>=t.ok[0]&&n<=t.ok[1])(diff(ev,d));
const open=d=>{const n=diff(d,today);return n>=0&&n<=LAST?free(d,t,new Date(),without()):[]};
/* while an appointment is being moved, its own hour counts as free */
const without=()=>{const s=load();return moving?{...s,b:s.b.filter(b=>b.id!==moving)}:s};
const soon=(d,m)=>{const x=new Date(d);x.setHours(0,m,0,0);return x-new Date()<DAY};
const days=n=>n===1?'יום אחד':n===2?'יומיים':n+' ימים';

/* treatments */
for(const x of T)$('#tr').append(el('label',{class:'tr'},el('input',{type:'radio',name:'t',value:x.id,checked:x===t}),el('b',{text:x.n}),el('span',{text:x.p?`${x.min} דק׳, ${x.p} ₪`:`${x.min} דק׳, ללא עלות`}),el('small',{text:x.d})));
$('#tr').addEventListener('change',e=>{t=TR(e.target.value);slot=from=null;if(pick&&!open(pick).length)pick=null;if(ev&&!pick)centre();show()});

/* event date */
for(const i of[$('#e0'),$('#e1')]){i.min=key(today);i.max=key(add(today,400))}
function setEvent(v,choose){$('#note').hidden=true;const back=from;ev=v?unkey(v):null;from=null;$('#e0').value=v;if($('#e1').value!==v)$('#e1').value=v;$('#e1e').textContent='';$('#noev').hidden=!ev;
 if(ev){if(back)t=back;if(choose&&!fits(t)&&!later()){const x=T.find(x=>x.id!=='talk'&&fits(x));if(x){from=t;t=x}}$(`#tr input[value=${t.id}]`).checked=true;pick=slot=null;centre()}
 show()}
/* open the calendar on the week of the first good day */
const centre=()=>{view0=Math.min(9,Math.max(0,Math.floor(diff(firstGood()||today,week0)/7)))};
const firstGood=(x=t)=>{if(!ev)return null;for(let n=x.ok[1];n>=x.ok[0];n--){const d=add(ev,-n),k=diff(d,today);if(k>=0&&k<=LAST&&free(d,x).length)return d}return null};
const fits=x=>!!firstGood(x);
/* a year that is still being typed (0002, 0020) is not a date yet, so the field is left alone */
$('#e1').addEventListener('change',e=>{const v=e.target.value;if(!v)return setEvent('');if(+v.slice(0,4)<2000)return;const n=diff(unkey(v),today);if(n>=0&&n<=400)return setEvent(v);ev=null;pick=slot=from=null;$('#e0').value='';$('#noev').hidden=true;show();$('#e1e').textContent=n<0?'התאריך הזה כבר עבר. בחרו תאריך מהיום והלאה.':'אפשר לבדוק אירועים עד שנה קדימה.'});
$('#none').addEventListener('click',()=>{if($('#done').hidden)setEvent('')});
/* the browser's back button brings the typed date back; the calendar has to follow it */
addEventListener('pageshow',()=>{const c=$('#tr input:checked'),v=$('#e1').value||$('#e0').value;if(!$('#done').hidden)return;if(c)t=TR(c.value);if(!ev&&v&&diff(unkey(v),today)>=0)setEvent(v);else show()});
$('#noev').onclick=()=>{setEvent('');$('#e1').focus()};
$('#when').onsubmit=e=>{e.preventDefault();if(!$('#e0').value){$('#e0').focus();try{$('#e0').showPicker()}catch(_){}return}const v=$('#e0').value,b=$('#done').hidden?null:mineNow();if(b){move(b);ev=null}setEvent(v,1);go()};
const go=()=>{$('#book').scrollIntoView();$('#bh').focus({preventScroll:true})};

/* calendar: six weeks in a row, so the treatment and the event are seen together */
$('#prev').onclick=()=>{view0=Math.max(0,view0-4);cal();keyRow()};$('#next').onclick=()=>{view0=Math.min(9,view0+4);cal();keyRow()};
function state(d){ // what this day means for the skin
 const r=range(),n=pick?diff(d,pick):-1;
 if(pick&&n===0)return'sel';if(ev&&key(d)===key(ev))return'evt';
 if(r&&n>0){if(n<=r.red)return'red';if((!ev||d<ev)&&t.id!=='talk'){if(n<t.ok[0])return'mid';if(n<=r.ok)return'okk'}}
 if(!pick&&good(d)&&open(d).length)return'good';return''}
const word={evt:'האירוע',sel:'הטיפול',red:'אולי אדום',mid:'נרגע',okk:'רגוע',good:'מתאים'};
function cal(){
 const s=add(week0,view0*7),e=add(s,ROWS*7-1),c=$('#cal'),had=document.activeElement&&document.activeElement.dataset.k;
 $('#mon').textContent=s.getMonth()===e.getMonth()?`${MO[s.getMonth()]} ${s.getFullYear()}`:`${MO[s.getMonth()]}${s.getFullYear()===e.getFullYear()?'':' '+s.getFullYear()} עד ${MO[e.getMonth()]} ${e.getFullYear()}`;
 $('#prev').disabled=!view0;$('#next').disabled=view0>=9;
 const hd=el('tr');['א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ש׳'].forEach((x,i)=>hd.append(el('th',{scope:'col'},el('span',{'aria-hidden':'true',text:x}),el('span',{class:'sr',text:WD[i]}))));
 const old={};c.querySelectorAll('.d').forEach(b=>old[b.dataset.k]=b.style.getPropertyValue('--c')||getComputedStyle(b).backgroundColor);
 const body=el('tbody');shown=new Set;
 for(let w=0;w<ROWS;w++){const tr=el('tr');
  for(let i=0;i<7;i++){const d=add(s,w*7+i),k=key(d),n=diff(d,today),f=open(d),st=(x=>(shown.add(x),x))(state(d)),same=x=>x&&['red','mid','okk','good'].includes(x),pv=i&&same(state(add(d,-1))),nx=i<6&&same(state(add(d,1))),h=holiday(d),can=f.length>0;
   const sub=st?(word[st]):n<0?'':n===0?'היום':h||(!hours(d)?'סגור':n>LAST?'':can?'פנוי':'מלא');
   const b=el(can?'button':'div',{class:`d ${st}${pv?'':' r0'}${nx?'':' r1'}`,'data-k':k,style:`--i:${pick?Math.max(0,diff(d,pick)):0}`,type:can&&'button','aria-pressed':can?String(!!pick&&k===key(pick)):null,},
     el('b',{'data-m':d.getDate()===1||(!w&&!i)?'.'+(d.getMonth()+1):null},String(d.getDate()),(d.getDate()===1||(!w&&!i))?el('em',{text:' '+MO[d.getMonth()]}):null),el('small',{text:sub}),can?el('span',{class:'sr',text:`, ${full(d)}, ${f.length===1?'מועד פנוי אחד':f.length+' מועדים פנויים'}`}):null);
   if(can)b.addEventListener('click',()=>{pick=d;slot=null;show();$('#cal').querySelector(`[data-k="${k}"]`)?.focus({preventScroll:true})});
   tr.append(el('td',{},b))}
  body.append(tr)}
 c.replaceChildren(el('thead',{},hd),body);
 /* one stop for the Tab key; the arrows move between days */
 const bt=[...c.querySelectorAll('button.d')],on=bt.find(b=>b.dataset.k===(had||(pick&&key(pick))))||bt.find(b=>b.matches('.good'))||bt[0];bt.forEach(b=>b.tabIndex=b===on?0:-1);
 /* let the colour wash in day after day */
 if(!root.classList.contains('still')){const bs=[...c.querySelectorAll('.d')].filter(b=>old[b.dataset.k]);bs.forEach(b=>{b.style.transition='none';b.style.background=old[b.dataset.k]});c.offsetWidth;bs.forEach(b=>{b.style.transition='';b.style.background=''})}
 if(had)c.querySelector(`button[data-k="${had}"]`)?.focus({preventScroll:true});
}
/* arrow keys move between free days */
$('#cal').addEventListener('keydown',e=>{const m={ArrowRight:-1,ArrowLeft:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!m||!e.target.dataset.k)return;e.preventDefault();let d=unkey(e.target.dataset.k);for(let i=0;i<42;i++){d=add(d,m);const b=$('#cal').querySelector(`button[data-k="${key(d)}"]`);if(b){$('#cal').querySelectorAll('button.d').forEach(x=>x.tabIndex=x===b?0:-1);b.focus();return}}});

function sentence(){
 const p=$('#say');
 if(!pick){
  if(!ev)return p.replaceChildren('בחרו יום כדי לראות את השעות הפנויות.');
  return p.replaceChildren(shown.has('good')?'הימים בירוק מתאימים לאירוע. אפשר לבחור גם יום אחר.':'בחרו יום כדי לראות את השעות הפנויות.')}
 const n=ev?diff(ev,pick):null,end=add(pick,t.red);let s=t.red?`באים ב${full(pick)}. עד ${dm(end)} יכולה להיות ${t.id==='peel'?'אדמומיות או קילוף קל':'אדמומיות'}.`:`באים ב${full(pick)}. ${t.id==='talk'?'הפגישה לא משפיעה על העור.':'בדרך כלל אפשר להמשיך את היום, רק בלי אימון וסאונה.'}`;
 if(ev){if(n<0)s+=' זה כבר אחרי האירוע.';else if(n<=t.red&&t.red)s+=` האירוע ב-${dm(ev)}, וזה קרוב מדי. ${better()}`;else if(n===0)s+=tight(t,0)?` זה יום האירוע. ${why(t)} ${better()}`:' זה יום האירוע, אז כדאי שעה מוקדמת.';else s+=` עד האירוע ${left(n)}.`+(tight(t,n)?` ${why(t)} ${better()}`:n>t.ok[1]&&t.id!=='talk'?' אפשר גם קרוב יותר.':'')}
 if(acid(pick))s+=` ${acidTx}`;
 p.replaceChildren(s)}
/* the days before a treatment that uses acids or extraction */
const acid=d=>['clean','peel'].includes(t.id)&&diff(d,today)<5,acidTx='משתמשים ברטינול או בקרם עם חומצות? צריך להפסיק חמישה ימים לפני הטיפול, אז בחרו יום מאוחר יותר או התקשרו אלינו קודם.';
const tight=(x,n)=>x.id!=='talk'&&n>=0&&n<x.ok[0];
const left=n=>n===1?'יישאר יום אחד':`יישארו ${days(n)}`;
const why=x=>x.red&&x.id==='clean'?`אחרי ניקוי יוצאים לפעמים פצעונים, גם כשהאדמומיות כבר עברה. לכן משאירים לפחות ${days(x.ok[0])}.`:`בדרך כלל משאירים לפחות ${days(x.ok[0])}, למקרה שהעור מחלים לאט.`;
/* the first day in the recommended range that the calendar has not opened yet */
const later=(x=t)=>{for(let n=x.ok[1];n>=x.ok[0];n--){const d=add(ev,-n);if(diff(d,today)>LAST&&hours(d))return d}return null};
const better=()=>firstGood()?'עדיף אחד הימים שמסומנים למעלה.':'עדיף טיפול עדין יותר.';
const before=x=>x.ok[0]?`${x.ok[0]} עד ${x.ok[1]} ימים לפני`:'באותו יום או עד שלושה ימים לפני';

const firstTx='לא ניסיתם את הטיפול הזה אף פעם? עדיף לחכות לאחרי האירוע.';
/* the answer to "when should I come": up to three days to choose from, before the calendar itself */
function answer(){
 const box=$('#ans');box.hidden=!ev;$('.book>.lead').hidden=!!ev;if(!ev)return;
 const p=x=>el('p',{text:x}),g=[],put=(...x)=>$('#at').replaceChildren(...x);
 for(let n=t.ok[1];n>=t.ok[0];n--){const d=add(ev,-n);if(diff(d,today)>=0&&open(d).length)g.push(d)}
 const three=[...new Set([0,g.length>>1,g.length-1])].map(i=>g[i]).filter(Boolean);
 $('#ad').replaceChildren(...three.map(d=>{const n=diff(ev,d);return el('button',{type:'button',on:()=>{pick=d;slot=null;view0=Math.min(9,Math.max(0,Math.floor(diff(d,week0)/7)));show();$('#hw').scrollIntoView({block:'center'});$('#hrs button').focus({preventScroll:true})}},el('b',{text:full(d)}),el('small',{text:n?`${days(n)} לפני האירוע`:'ביום האירוע'}))}));
 if(from&&g.length)return put(p(`לפני ${dm(ev)} לא נשאר יום שמתאים ל${from.n}. ${t.n} כן מתאים, אז בחרנו אותו:`),p('אפשר להחליף טיפול ברשימה למטה. '+firstTx));
 if(g.length)return put(p(t.id==='talk'?`לפגישת היכרות אפשר לבוא בכל יום. כדי שיישאר זמן גם לטיפול לפני ${dm(ev)}, הכי טוב באחד מאלה:`:`לאירוע ב-${dm(ev)} כדאי לבוא ל${t.n} ${g.length>1?'באחד הימים האלה':'ביום הזה'}:`),p(t.id==='talk'?'ימים נוספים ביומן למטה.':`מומלץ לבוא ${before(t)}. ימים נוספים ביומן למטה.${three.some(acid)?' '+acidTx:diff(ev,today)<7?' '+firstTx:''}`));
 if(t.id==='talk')return put(p('לפגישת היכרות אפשר לבוא בכל יום פנוי.'),p('בוחרים יום ביומן למטה.'));
 const first=later();
 if(first)return put(p(`לאירוע ב-${dm(ev)} כדאי לבוא ל${t.n} ${before(t)}.`),p(`היומן פתוח שלושה חודשים קדימה, והימים האלה עוד לא נפתחו. אפשר יהיה לקבוע החל מ-${dm(add(first,-LAST))}.`));
 const x=T.find(x=>x.id!==t.id&&x.id!=='talk'&&fits(x));
 put(p(`עד ${dm(ev)} אין יום פנוי שמתאים ל${t.n}.`),x?el('p',{},el('button',{type:'button',class:'lnk',text:`${x.n} כן מתאים. להראות ימים`,on:()=>{t=x;$(`#tr input[value=${x.id}]`).checked=true;setEvent(key(ev));$('#ad button')?.focus()}})):p('עדיף לא לנסות משהו חדש ברגע האחרון. אפשר לבוא אחרי האירוע.'))}


function keyRow(){const k=$('#key');k.replaceChildren();const add1=(c,x)=>k.append(el('li',{},el('i',{style:'background:'+c}),x));
 if(pick){if(shown.has('red'))add1('var(--red)',t.id==='peel'?'אולי אדום או מתקלף':'אולי אדום');if(shown.has('mid'))add1('#fde3cb','העור נרגע');if(shown.has('okk'))add1('var(--sunpale)','העור רגוע')}else if(shown.has('good'))add1('#d9ebe2','יום מתאים לטיפול');if(shown.has('evt'))add1('var(--sun)','האירוע')}

function show(){cal();keyRow();sentence();answer();
 $('#plan').replaceChildren(...plan(t.id).map(([,h,x])=>li(h,x)));$('#pf').textContent=`זו הרשימה ל${t.n}. בטיפול אחר היא משתנה.`;
 $('#keep').hidden=!moving;$('#go').textContent=moving?'מעדכנים את התור':'קובעים תור';
 $('#hw').hidden=!pick;$('#who').hidden=slot==null;
 if(pick){$('#hh').textContent=`שעות פנויות ב${full(pick)}`;$('#hrs').replaceChildren(...open(pick).map(m=>el('button',{type:'button','aria-pressed':String(m===slot),text:hm(m),on:()=>{slot=m;show();[...$('#hrs').children].find(b=>b.textContent===hm(m))?.focus({preventScroll:true});$('#who').scrollIntoView({block:'nearest'})}})))}
 if(slot!=null)$('#rule').textContent=(t.p?'משלמים בסטודיו. ':'')+(soon(pick,slot)?'התור בעוד פחות מ-24 שעות, אז אם משהו משתנה עדכנו כמה שיותר מוקדם.':'אפשר לשנות או לבטל בלי תשלום עד 24 שעות לפני.');
 if(slot!=null)$('#wh').textContent=`${t.n}, ${full(pick)} בשעה ${hm(slot)}`}

/* details */
const okPhone=v=>/^(\+?972|0)5\d{8}$/.test(v.replace(/[\s().-]/g,''));
$('#who').onsubmit=e=>{e.preventDefault();
 const n=$('#nm').value.trim(),p=$('#ph').value.trim(),bad=[];
 const chk=(i,o,ok,m)=>{$(o).textContent=ok?'':m;$(i).setAttribute('aria-invalid',String(!ok));if(!ok)bad.push(i)};
 chk('#nm','#nme',n.length>1,'איך קוראים לכם?');chk('#ph','#phe',okPhone(p),'צריך מספר נייד, למשל 050-1234567');
 if(bad.length)return $(bad[0]).focus();
 const st=load();
 if(!free(pick,t,new Date(),without()).includes(slot)){slot=null;show();$('#say').textContent='השעה הזאת נתפסה בינתיים. בחרו שעה אחרת.';return}
 const b={id:'u'+Date.now(),d:key(pick),s:slot,t:t.id,name:n,phone:p,talk:$('#tk').checked,ev:ev?key(ev):null};
 st.b=st.b.filter(x=>x.id!==moving);st.b.push(b);save(st);moving=null;booked(b,1)};

/* what to do before and after, with real dates once a day is chosen */
function plan(id){const a=[];
 if(id==='clean'||id==='peel')a.push([-5,'חמישה ימים לפני','מפסיקים רטינול וקרמים עם חומצות.']);
 if(id!=='talk')a.push([-1,'יום לפני','בלי שעווה ובלי גילוח בפנים.']);
 a.push([0,'ביום עצמו',id==='talk'?'תביאו את הקרמים שאתם משתמשים בהם, או תמונה שלהם.':'אפשר לבוא עם איפור, אנחנו מסירים. אחרי הטיפול מוותרים על אימון וסאונה עד מחר.']);
 if(id==='clean'||id==='peel')a.push([1,'מהבוקר שאחרי',(id==='peel'?'נשארים בצל, וכשהעור מחלים חוזרים לקרם הגנה כל יום.':'קרם הגנה כל יום, גם כשמעונן.')+' לא מגרדים ולא מקלפים. אם שורף, מגרד חזק או נפוח, מתקשרים אלינו באותו יום.']);
 if(id==='clean'||id==='peel')a.push([TR(id).red+1,id==='peel'?'אחרי שבוע':'אחרי שלושה ימים','אם עדיין אדום, מתקשרים אלינו. אם זה מחמיר, פונים לרופא.']);
 return a}
const li=(h,x)=>el('li',{},el('b',{text:h}),el('span',{text:x}));

/* booked */
function booked(b,fresh,kept){$('#note').hidden=true;
 const x=TR(b.t),d=unkey(b.d),n=b.ev?diff(unkey(b.ev),d):null,box=$('#done');
 const at=(m)=>`${b.d.replace(/-/g,'')}T${String(Math.floor(m/60)).padStart(2,'0')}${String(m%60).padStart(2,'0')}00`,ttl=`${x.n}, לקראת`;
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//likrat//demo//HE','BEGIN:VEVENT',`UID:${b.id}@likrat.example`,`DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g,'')}`,`DTSTART;TZID=Asia/Jerusalem:${at(b.s)}`,`DTEND;TZID=Asia/Jerusalem:${at(b.s+x.min)}`,`SUMMARY:${ttl}`,'DESCRIPTION:תור לדוגמה\\, עסק בדיוני','BEGIN:VALARM','TRIGGER:-P1D','ACTION:DISPLAY',`DESCRIPTION:${ttl}`,'END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
 const g='https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:ttl,dates:at(b.s)+'/'+at(b.s+x.min),ctz:'Asia/Jerusalem',details:'תור לדוגמה, עסק בדיוני'});
 const pl=plan(b.t).filter(([k])=>diff(add(d,k),today)>=0),late=['clean','peel'].includes(b.t)&&diff(d,today)<5;
 const tightNow=n!=null&&tight(x,n),near=soon(d,b.s),lateTx='מפסיקים רטינול וקרמים עם חומצות. אם השתמשתם בהם השבוע, מתקשרים אלינו לפני התור.';
 const rows=pl.map(([k,,s])=>[k,s]);if(late)rows.unshift([-99,lateTx]);if(n>=0&&n!=null)rows.push([n,n?'האירוע. תיהנו.':'האירוע, באותו יום.']);rows.sort((a,b)=>a[0]-b[0]);
 const undo=el('button',{type:'button',class:'lnk',text:'ביטול התור',on:()=>{if(undo.dataset.sure){const s=load();s.b=s.b.filter(q=>q.id!==b.id);save(s);reset('התור בוטל. השעה חזרה ליומן.')}else{undo.dataset.sure=1;undo.textContent='לבטל? לחצו שוב לאישור'}}});
 box.replaceChildren(
  el('div',{},el('h2',{id:'dn',tabindex:'-1'},el('span',{text:fresh&&!kept?'קבענו.':'התור שלכם'}),el('span',{text:`${d.getDay()===6?'שבת':'יום '+WD[d.getDay()]}, ${hm(b.s)}`})),
   el('p',{class:'sum',text:`${x.n}, ${dm(d)}. ${x.min} דקות, ${x.p?x.p+' ₪, משלמים בסטודיו':'ללא עלות'}.${n>0?` עד האירוע ${left(n)}.`:''}${b.talk?' נתקשר אליכם לפני התור.':''}`}),
   tightNow?el('p',{class:'warn',text:n<=x.red&&x.red?`האירוע ${n?days(n)+' אחרי הטיפול':'באותו יום'}, והעור עוד יכול להיות אדום. עדיף לשנות מועד או טיפול.`:`${why(x)} ${n+diff(d,today)>=x.ok[0]?'שווה להקדים את התור.':'עדיף טיפול עדין יותר.'}`}):null,
   el('div',{class:'acts'},el('a',{class:'btn y',href:g,target:'_blank',rel:'noopener',text:'הוספה ליומן גוגל'}),el('a',{class:'btn w',href:URL.createObjectURL(new Blob([ics],{type:'text/calendar'})),download:'likrat.ics',text:'קובץ ליומן אחר'})),
   el('div',{},el('button',{type:'button',class:'lnk',text:'ההודעה שתקבלו',on:()=>{$('#mt').textContent=`היי ${b.name}, קבענו ${x.n} ב${full(d)} בשעה ${hm(b.s)}.\n${late?`כבר היום: ${lateTx}\n`:pl.length&&pl[0][0]<0?`${dm(add(d,pl[0][0]))}: ${pl[0][2]}\n`:''}${near?'משהו השתנה? עדכנו אותנו כמה שיותר מוקדם.':'צריך לשנות? אפשר עד 24 שעות לפני.'}\nלקראת, 050-0000000`;$('#mn').textContent=`באתר אמיתי היא נשלחת אליכם בוואטסאפ${near?'':', ועוד תזכורת יום לפני'}. כאן שום דבר לא נשלח.`;$('#dm').showModal()}}),
    el('button',{type:'button',class:'lnk',text:'שינוי מועד',on:()=>{move(b);reset('',1)}}),undo),
   el('a',{class:'lnk',href:'diary.html#'+b.d,text:'איך זה נראה ביומן של הסטודיו'})),
  el('ol',{class:'plan'},...rows.map(([k,s])=>li(k===-99?'כבר היום':full(add(d,k)),s))));
 $('#tool').hidden=$('.book>.lead').hidden=$('#ans').hidden=$('#keep').hidden=true;box.hidden=false;$('#bh').className='sr';
 if(fresh){$('#book').scrollIntoView();$('#dn').focus({preventScroll:true})}}
/* moving an appointment: the old one stays until the new one is confirmed */
const mineNow=()=>load().b.filter(b=>{const e=unkey(b.d);e.setHours(0,b.s+TR(b.t).min,0,0);return e>new Date()}).pop();
function move(b){moving=b.id;t=TR(b.t);$(`#tr input[value=${t.id}]`).checked=true;$('#nm').value=b.name;$('#ph').value=b.phone;$('#tk').checked=b.talk;ev=b.ev?unkey(b.ev):null;pick=slot=null;
 $('#kt').textContent=`יש לכם תור: ${TR(b.t).n}, ${full(unkey(b.d))} בשעה ${hm(b.s)}. הוא נשמר עד שתאשרו מועד חדש.`;$('#tool').hidden=$('.book>.lead').hidden=false;$('#done').hidden=true;$('#bh').className=''}
$('#kb').onclick=()=>{const b=load().b.find(b=>b.id===moving);moving=null;if(b)booked(b,1,1);else reset('')};
function reset(m,keep){$('#tool').hidden=false;$('.book>.lead').hidden=false;$('#done').hidden=true;$('#bh').className='';pick=slot=null;if(!keep)moving=null;$('#e0').value=$('#e1').value=ev?key(ev):'';$('#noev').hidden=!ev;if(ev)centre();show();$('#note').hidden=!m;$('#note').textContent=m;$('#bh').focus({preventScroll:true});$('#book').scrollIntoView()}

show();
const mine=mineNow();if(mine)booked(mine);
/* the button that follows you on a phone hides where it is not needed */
const seen=new Set,io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?seen.add(e.target):seen.delete(e.target));$('#stick').classList.toggle('off',!!seen.size)},{rootMargin:'-10% 0px'});io.observe($('#book'));io.observe($('#open'));io.observe($('.last'));
})();
