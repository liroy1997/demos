(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],H=document.documentElement;
const mem={get(k){try{return localStorage.getItem('roof-'+k)}catch(e){}},set(k,v){try{localStorage.setItem('roof-'+k,v)}catch(e){}}};
/* display settings */
const rm=matchMedia('(prefers-reduced-motion:reduce)');
$$('[data-s]').forEach(i=>{const k=i.dataset.s,v=mem.get(k);i.checked=v?v==='1':k==='still'&&rm.matches;H.classList.toggle(k,i.checked);
 i.addEventListener('change',()=>{H.classList.toggle(k,i.checked);mem.set(k,i.checked?1:0);layout()})});
rm.addEventListener('change',()=>{if(mem.get('still'))return;const i=$('[data-s=still]');i.checked=rm.matches;H.classList.toggle('still',rm.matches);layout()});
/* dialogs */
$$('[data-d]').forEach(b=>b.addEventListener('click',()=>$('#'+b.dataset.d).showModal()));
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()}));
let msg='';
$$('[data-wa]').forEach(b=>b.addEventListener('click',()=>{if(pos)render();$('#wat').textContent=msg||'שלום, יש לי כתם רטיבות בתקרה ואשמח לדבר על איטום הגג.';$('#wa').showModal()}));

/* film: the camera follows one drop through a cut of the building. World units: 1 = k px */
const film=$('.film'),stage=$('.stage'),world=$('.world'),path=$('.w-line path'),svg=$('.w-line'),tip=$('.tip'),lab=$('.tip b'),caps=$$('.caps li');
const W=2.327,Y={roof:1,mem:.05,gap:.016,con:.46,pla:.022,room:1.1635};
const P=window.ROOF_POINTS||{x0:.80,yIn:.80,xc:.31,yb:.86};
const ym=Y.roof+Y.mem+Y.gap/2,yc=Y.roof+Y.mem+Y.gap,yr=yc+Y.con+Y.pla,tot=yr+Y.room;
let k=1,vw=1,vh=1,len=1,S=[],stops=[];
/* the line across the four opening pictures */
const HL={dk:[[90,0],[90,42],[37.6,42],[37.6,68],[10.7,68],[10.7,86]],mb:[[62,0],[62,36],[51,36],[51,74.5],[44,74.5],[44,93]]};
function heroLine(){const t=$('.tiles');for(const c in HL)$('.'+c+' path',t).setAttribute('d','M'+HL[c].map(([x,y])=>`${x/100*t.clientWidth} ${y/100*t.clientHeight}`).join(' L'))}
function layout(){heroLine();const still=H.classList.contains('still');vw=film.clientWidth;vh=still?0:stage.clientHeight;
 k=still?vw/W:Math.max(vh,vw*1.25/W);
 const w=W*k,set=(s,y,h)=>{const e=$(s).style;e.width=w+'px';e.top=y*k+'px';e.height=h*k+'px'};
 world.style.width=w+'px';world.style.height=tot*k+'px';
 set('.w-roof',0,Y.roof);set('.w-mem',Y.roof,Y.mem);set('.w-gap',Y.roof+Y.mem,Y.gap);set('.w-con',yc,Y.con);set('.w-pla',yc+Y.con,Y.pla);set('.w-room',yr,Y.room);
 const ws=$('.w-stain').style;ws.width=.44*k+'px';ws.height=.17*k+'px';ws.left=(P.crack.at(-1)[0]*W-.22)*k+'px';ws.top=(yr+.02)*k+'px';
 const x0=P.x0*W,yb=yr+P.yb*Y.room;
 const z=([x,y])=>`${(x*k).toFixed(1)} ${(y*k).toFixed(1)}`,cr=P.crack.map(([x,y])=>[x*W,yc+y*Y.con]),end=cr.at(-1)[0];
 path.setAttribute('d','M'+[[x0,0],[x0,P.yIn],[x0-.012,ym],[cr[0][0],ym],...cr,[end,yr],[end,yb]].map(z).join(' L'));
 len=path.getTotalLength();
 /* length at which each caption starts */
 const at=f=>{for(let i=0;i<=200;i++){const o=path.getPointAtLength(len*i/200),p={x:o.x/k,y:o.y/k};if(f(p))return i/200}return 1};
 stops=[0,at(p=>p.y>Y.roof-.06),at(p=>p.x<x0-.12),at(p=>p.y>yc+.02),at(p=>p.y>yr+.16)];
 S=Array.from({length:401},(_,i)=>{const p=path.getPointAtLength(len*i/400);return[p.x/k,p.y/k]});
 path.style.strokeDasharray=still?'none':len+' '+len;
 if(still){film.style.height='';world.style.transform='none';path.style.strokeDashoffset=0;tip.style.transform=`translate(${S[400][0]*k}px,${S[400][1]*k}px)`;lab.classList.remove('on');return}
 film.style.height=Math.round(vh+len*1.02)+'px';draw()}
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function draw(){if(H.classList.contains('still'))return;
 const r=film.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50)return;
 const p=cl(-r.top/(r.height-vh),0,1),q=.035+p*.965,i=q*400,a=Math.floor(i),f=i-a,A=S[a],B=S[Math.min(400,a+1)],x=A[0]+(B[0]-A[0])*f,y=A[1]+(B[1]-A[1])*f;
 const w=W*k,h=tot*k,tx=cl(x*k-vw*.5,0,w-vw),ty=cl(y*k-vh*.5,0,h-vh);
 world.style.transform=`translate3d(${-tx}px,${-ty}px,0)`;path.style.strokeDashoffset=len*(1-q);tip.style.transform=`translate(${x*k}px,${y*k}px)`;
 const m=(P.x0*W-x)/(P.x0*W-P.crack[0][0]*W)*4,on=y>ym-.01&&m>.25;lab.classList.toggle('on',on&&y<yc+.14);if(on)lab.textContent=m>3.9?'4 מטר הצידה':`${m.toFixed(1)} מטר הצידה`;
 let c=0;stops.forEach((s,n)=>{if(q>=s)c=n});caps.forEach((e,n)=>e.classList.toggle('on',n===c));$('.caps').dataset.c=c}
let t=0;const bar=$('#bar'),hero=$('.hero'),mark=$('#mark'),fin=$('.fin');
function onS(){if(t)return;t=requestAnimationFrame(()=>{t=0;draw();const h=hero.getBoundingClientRect(),m=mark.getBoundingClientRect(),n=innerHeight;bar.classList.toggle('on',h.bottom<n*.4&&!(m.top<n*.8&&m.bottom>n*.3)&&fin.getBoundingClientRect().top>n*.55)})}
addEventListener('scroll',onS,{passive:true});addEventListener('resize',()=>{layout();onS()});

/* the tool */
const ceil=$('#ceil'),stain=$('#stain'),q=$('#q'),res=$('#res'),err=$('#err');
const SPOT={wall:[44,20],corner:[86,20],mid:[68,44],lamp:[38,58],in:[52,76]};let pos=null,shown=false;
const place=(x,y)=>{pos=[x,y];stain.hidden=false;stain.style.left=x+'%';stain.style.top=y+'%';$('#hint').hidden=true;err.textContent=''};
/* the ceiling inside the photo: between the window and the back wall, narrower towards the bottom */
const edge=y=>[Math.max(0,(y-52)*.53),100-Math.max(0,(y-41)*.386)];
const zone=(x,y)=>{const[a,b]=edge(y),u=(x-a)/(b-a),side=u<.2||u>.8;if(Math.hypot(x-50,y-50)<15)return'lamp';if(side&&y<28)return'corner';if(y<28)return'wall';if(side||y>67)return'in';return'mid'};
ceil.addEventListener('click',e=>{const r=ceil.getBoundingClientRect(),y=cl((e.clientY-r.top)/r.height*100,18,79),[a,b]=edge(y),x=cl((e.clientX-r.left)/r.width*100,a+9,b-9);place(x,y);q.where.value=zone(x,y);if(shown)render()});
q.addEventListener('change',e=>{if(e.target.name==='where')place(...SPOT[e.target.value]);if(e.target.name==='above')$('#fon').hidden=q.above.value!=='roof';if(shown)render()});
$('#show').addEventListener('click',()=>{if(!pos){err.textContent='קודם מסמנים איפה הכתם: בתמונה או באחד הכפתורים.';q.where[0].focus();return}
 shown=true;res.hidden=false;render();res.focus({preventScroll:true});res.scrollIntoView({behavior:H.classList.contains('still')?'auto':'smooth'})});
/* places on the sample roof photo, in % */
const T=window.ROOF_TOP||{};
const I={parapet:['המעקה','היריעה צריכה לעלות עליו. אם היא נפרדה ממנו, מים נכנסים מאחוריה.'],
 boiler:['הרגליים והצינורות של דוד השמש','כל צינור שעובר דרך היריעה הוא חור שצריך צווארון אטום.'],
 pipe:['הצינור שיוצא מהגג','מחפשים סדק או רווח בצווארון שסביבו.'],
 ac:['המזגן','בודקים את הרגליים שלו, ואם היריעה נחתכה מתחתן.'],
 drain:['הניקוז','כשהוא סתום המים עומדים סביבו ומחפשים דרך פנימה.'],
 seam:['החפיפות בין היריעות','עוברים עליהן אחת אחת ומחפשים קצה שהתרומם.']};
const WH={wall:'ליד הקיר החיצוני',corner:'בפינה שליד הקיר החיצוני',mid:'באמצע התקרה',lamp:'ליד המנורה',in:'ליד קיר פנימי'},WN={rain:'הוא נרטב בגשם או קצת אחריו.',dry:'הוא נרטב גם בימים יבשים.',na:''},AB={roof:'מעל התקרה יש גג',balc:'מעל התקרה יש מרפסת',apt:'מעל התקרה יש דירה'},ON={boiler:'דוד שמש',ac:'מזגן',pipe:'צינור',drain:'ניקוז'};
function solve(a){const on=a.on;let title,sub,list=[];
 if(a.when==='dry'&&a.above!=='roof'){const f=a.above==='apt';return{title:f?'כנראה לא הגג, אלא הצנרת':'קודם הצנרת, אחר כך המרפסת',sub:'כתם שנרטב גם בלי גשם מגיע בדרך כלל מצינור.',roof:false,
  list:f?[['חדר הרחצה של השכנים מלמעלה','מתחילים מהצנרת ומהרצפה שמעל הכתם.'],['צינורות שעוברים בתקרה','מזמינים איתור נזילה.']]:[['צינורות מים וניקוז מעל התקרה','מתחילים מאיתור נזילה.'],['הניקוז של המרפסת','אם שוטפים אותה או משקים עציצים, מים מגיעים לשם גם בלי גשם.']]}}
 if(a.when==='dry'){title='קודם הצנרת, אחר כך הגג';sub='כתם שנרטב גם בלי גשם מגיע בדרך כלל מצינור.';list=[['צינורות מים וניקוז מעל התקרה','מתחילים מאיתור נזילה. אם הצנרת תקינה, עוברים לאיטום.']];
  if(a.above==='roof'&&on.includes('boiler'))list.push(['הצינורות של דוד השמש','גם הם צנרת, והם מטפטפים בלי קשר לגשם.'])
  if(a.above==='roof'&&on.includes('ac'))list.push(['ניקוז המזגן','מים שמטפטפים מהמזגן על הגג נראים כמו נזילה.']);
  if(a.above==='roof'&&(on.includes('pipe')||on.includes('drain')))list.push([on.includes('pipe')&&on.includes('drain')?'הצינור והניקוז שעל הגג':on.includes('pipe')?'הצינור שיוצא מהגג':'הניקוז של הגג','סימנתם אותם, אבל הם קשורים לגשם. לכן הם בסוף.'.replace('אותם, אבל הם קשורים לגשם. לכן הם',on.includes('pipe')&&on.includes('drain')?'אותם, אבל הם קשורים לגשם. לכן הם':'אותו, אבל הוא קשור לגשם. לכן הוא')]);return{title,sub,list,roof:false}}
 if(a.above==='apt'){title='כנראה לא הגג';sub='יש דירה ביניכם לבין הגג.';list=a.when==='rain'?[['הקיר החיצוני והחלונות','הכתם מגיע עם הגשם, אז מתחילים מסדקים בקיר ומהאיטום סביב החלון.'],['חדר הרחצה של השכנים מלמעלה','אם הקיר תקין, בודקים שם צנרת ורצפה.']]:[['חדר הרחצה של השכנים מלמעלה','מתחילים מהצנרת ומהרצפה שמעל הכתם.'],['הקיר החיצוני והחלונות','אם הכתם גדל אחרי גשם, עוברים אליהם.']];return{title,sub,list,roof:false}}
 if(a.above==='balc'){title='מתחילים מהמרפסת שמעל';sub='גם מתחת לריצוף של מרפסת יש שכבת איטום.';list=[['הסף של דלת המרפסת','בודקים שהאיטום ממשיך מתחתיו ולא נגמר לפניו.'],['הניקוז של המרפסת','בודקים שהוא פתוח ושהמים מגיעים אליו.'],['המעקה והריצוף','מחפשים סדקים לאורך החיבור לקיר.']];return{title,sub,list,roof:false}}
 const outer=a.where==='wall'||a.where==='corner',f=['boiler','pipe','ac','drain'].filter(x=>on.includes(x));
 const o=[...new Set(outer?['parapet',...f,'seam']:[...f,'seam','parapet'])];
 return{title:'מתחילים מ'+({parapet:'המעקה',boiler:'דוד השמש',pipe:'הצינור',ac:'המזגן',drain:'הניקוז',seam:'החפיפות'})[o[0]],sub:outer?'הכתם ליד הקיר החיצוני, ומעליו נגמרת היריעה.':f.length?'כל דבר שעומד על הגג או יוצא ממנו נבדק ראשון.':'לא סימנתם מה עומד על הגג, אז מתחילים מהחיבורים.',list:o.map(x=>I[x]),keys:o,roof:true}}
function render(){const a={where:q.where.value,when:q.when.value,above:q.above.value,on:$$('[name=on]:checked').map(i=>i.value)},r=solve(a);
 $('#rt').textContent=r.title;$('#rs').textContent=r.sub;const ol=$('#ri');ol.replaceChildren(...r.list.map(([n,w])=>{const li=document.createElement('li'),b=document.createElement('b');b.textContent=n;li.append(b,w);return li}));
 $('#rw').textContent=a.where==='lamp'?'מים ליד מנורה: לא נוגעים בה ולא במתג. מורידים את המפסק של החדר בארון החשמל וקוראים לחשמלאי.':'';
 res.classList.toggle('no',!r.roof);
 if(r.roof){const[ea,eb]=edge(pos[1]),/* the ceiling is seen from below and the roof from above, so left and right swap */ sx=T.area[0]+(eb-pos[0])/(eb-ea)*T.area[2],sy=T.area[1]+(pos[1]-12)/73*T.area[3],pts=[];
  /* nearest point of each kind, but never on top of the stain or of an earlier number */
  const d=p=>Math.hypot(p[0]-sx,p[1]-sy)+(Math.hypot(p[0]-sx,p[1]-sy)<17?100:0)+pts.filter(o=>Math.hypot(p[0]-o[0],p[1]-o[1])<13).length*200;
  r.keys.forEach(k=>pts.push(T[k].reduce((m,p)=>d(p)<d(m)?p:m)));$('#rl').setAttribute('d',`M${sx} ${sy}`+` H${pts[0][0]} V${pts[0][1]}`);
  $('#pins').innerHTML=`<span class="pin s" style="left:${sx}%;top:${sy}%"><i>מעל הכתם</i></span>`+pts.map((p,i)=>`<span class="pin" style="left:${p[0]}%;top:${p[1]}%">${i+1}</span>`).join('');
  /* the label goes to the first side where it covers no number */
  const lb=$('.pin.s i'),B=$('#topv').getBoundingClientRect(),O=$$('.pin:not(.s)').map(e=>e.getBoundingClientRect()),hits=c=>{lb.className=c;const r=lb.getBoundingClientRect();return O.filter(o=>r.left<o.right&&o.left<r.right&&r.top<o.bottom&&o.top<r.bottom).length+(r.left<B.left||r.right>B.right?9:0)};
  lb.className=['d','u','l','r'].sort((a,b)=>hits(a)-hits(b))[0]}
 msg=`שלום, יש לי כתם רטיבות ${WH[a.where]}.`+(WN[a.when]?'\n'+WN[a.when]:'')+`\n${AB[a.above]}`+(a.above==='roof'&&a.on.length?`, ובאזור הזה יש ${a.on.map(x=>ON[x]).join(', ').replace(/, ([^,]*)$/,' ו$1')}`:'')+`.\nבאתר יצא: ${r.title}.\n${a.when==='dry'?'אתם עושים גם איתור נזילה?':'מתי אפשר לבוא לראות?'}`;
 $('#live').textContent=[$('#rw').textContent,r.title].filter(Boolean).join(' ')+'. '+r.list.map(l=>l[0]).join(', ')}
/* the browser may bring back earlier answers when the visitor returns with the back button */
const back=()=>{$('#fon').hidden=q.above.value!=='roof';if(!pos&&q.where.value)place(...SPOT[q.where.value])};
addEventListener('pageshow',()=>{back();setTimeout(back,60)});
layout();document.fonts&&document.fonts.ready.then(layout);onS()})();
