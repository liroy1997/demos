(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],H=document.documentElement;H.classList.add('js');
const mem={get(k){try{return localStorage.getItem('roof-'+k)}catch(e){}},set(k,v){try{localStorage.setItem('roof-'+k,v)}catch(e){}}};
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),still=()=>H.classList.contains('still');
/* display settings */
const rm=matchMedia('(prefers-reduced-motion:reduce)');
$$('[data-s]').forEach(i=>{const k=i.dataset.s,v=mem.get(k);i.checked=v?v==='1':k==='still'&&rm.matches;H.classList.toggle(k,i.checked);
 i.addEventListener('change',()=>{H.classList.toggle(k,i.checked);mem.set(k,i.checked?1:0);layout()})});
rm.addEventListener('change',()=>{if(mem.get('still'))return;const i=$('[data-s=still]');i.checked=rm.matches;H.classList.toggle('still',rm.matches);layout()});
/* dialogs */
$$('[data-d]').forEach(b=>b.addEventListener('click',()=>$('#'+b.dataset.d).showModal()));
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()}));
let msg='';
$$('[data-wa]').forEach(b=>b.addEventListener('click',()=>{if(pos)render();else msg=plain();$('#wat').textContent=msg;$('#wa').showModal()}));

/* film: rain in the living room, the umbrella closes, then the camera goes through the light of the window and comes out on the roof */
const film=$('#film'),stage=$('.stage'),pics=$('.pics'),text=$('.room .t'),sky=$('.roof picture'),room=$('.room'),roof=$('.roof'),cv=$('.drops'),cx=cv.getContext('2d'),L=$$('.more img');
const ha=$('h1 .a'),hb=$('h1 .b'),stop=$('#stop'),book=$('#book'),wideQ=matchMedia('(min-aspect-ratio:1/1)');
/* the next steps of the umbrella wait for the first picture */
const first=$('.room img'),rest=()=>$$('[data-src],[data-srcset]').forEach(e=>{if(e.dataset.srcset)e.srcset=e.dataset.srcset;else e.src=e.dataset.src});if(first.complete)rest();else{first.addEventListener('load',rest,{once:true});first.addEventListener('error',rest,{once:true})}
let cur=0,goal=0,vw=1,vh=1,d=1,A=1,climb=0,hold=0,p=0,drops=[],seen=true,isDry=null,auto=0,lw=innerWidth,spot=null,stillDry=false,T=[1,0,0],X0=0,X1=756;
/* drops live on the coordinates of the upright picture (756 x 1344); the wide one is the same room, enlarged by 1/1.084 */
/* keep: only the visible height changed a little (address bar, app frame), so the length of the film stays and nothing below it moves */
function layout(keep){
 vw=room.clientWidth;vh=room.clientHeight;d=Math.min(devicePixelRatio||1,2,Math.sqrt(3e6/(vw*vh)));cv.width=Math.round(vw*d);cv.height=Math.round(vh*d);
 if(wideQ.matches){const W=1660,Hh=756,k=Math.max(vw/W,vh/Hh);T=[k/1.084,(vw-W*k)+348*k/1.084,(vh-Hh*k)*.6-436*k/1.084];X0=-348;X1=1240}
 else{const k=Math.max(vw/756,vh/1344);T=[k,(vw-756*k)/2,vh-1344*k];X0=0;X1=756}
 const n=Math.round(Math.min(330,170*(X1-X0)/756));drops=Array.from({length:n},()=>mk(true));
 if(!keep)H.style.setProperty('--h',vh+'px');
 if(still()){film.style.height='';clearTimeout(lt);[pics,sky,text,room,roof,base,cv,...L].forEach(e=>e.removeAttribute('style'));p=stillDry?1:0;lk=-1;show();paint();return}
 if(!keep){A=vh;climb=vh*.95;hold=vh*.12;film.style.height=Math.round(vh+A+climb+hold)+'px'}
 pics.style.transformOrigin=`${T[0]*396+T[1]}px ${T[0]*560+T[2]}px`;/* the middle of the window */
 scrollFrame();cur=goal;draw()}
/* a drop falls on the umbrella where there is one, otherwise on the floor */
const land=X=>X>238&&X<555?722+Math.pow(Math.abs(X-396)/160,2.2)*76:1075+Math.random()*250;
const mk=a=>{const X=X0+Math.random()*(X1-X0);return{X,Y:a?Math.random()*1300-100:-Math.random()*200,s:15+Math.random()*13,l:26+Math.random()*46,e:land(X),o:.25+Math.random()*.5,t:0}};
function paint(){const q=1-cl(p*3.6,0,1);cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);if(q<=0)return;
 cx.setTransform(d*T[0],0,0,d*T[0],T[1]*d,T[2]*d);cx.lineCap='round';
 drops.forEach((o,i)=>{if(i/drops.length>q)return;if(!o.t){if(o.Y>o.e){o.t=1;return}
  cx.globalAlpha=o.o;cx.drawImage(drip,o.X-.75,o.Y-o.l,1.5,o.l);cx.globalAlpha=1}
  else{const r=o.t/9;cx.strokeStyle=`rgba(255,255,255,${.95*(1-r)})`;cx.lineWidth=1.6;cx.beginPath();cx.ellipse(o.X,o.e,3+r*13,1.2+r*4,0,Math.PI,6.283);cx.stroke()}})}
/* one drop, drawn once */
const drip=document.createElement('canvas');drip.width=4;drip.height=64;{const x=drip.getContext('2d'),g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'rgba(120,140,165,0)');g.addColorStop(1,'rgb(96,118,146)');x.fillStyle=g;x.fillRect(0,0,4,64)}
let last=0;
function rain(t){const dt=Math.min(100,t-last),f=Math.min(3,dt/16.7);last=t;follow(dt);if(seen&&!still()&&p<.29){drops.forEach((o,i)=>{if(!o.t)o.Y+=o.s*f;else if((o.t+=f)>9)drops[i]=mk()});paint()}requestAnimationFrame(rain)}
/* each step changes by itself in a quarter of a second, so a finger that stops never leaves half a picture */
const ST=[.3,.46,.62];
let past=false,timer=0,lt=0,ln=-1,lk=-1;
/* when the finger rests in the middle, the umbrella finishes closing by itself */
const settle=()=>{clearTimeout(timer);if(!still()&&!auto&&!past&&p>=ST[0]&&p<ST[2])timer=setTimeout(()=>{vis(L[1],true);vis(L[2],true);L[1].style.opacity=1;timer=setTimeout(()=>{past=true;show()},420)},380)};
function show(){if(p<ST[0]||p>=ST[2])past=false;L.forEach((im,i)=>im.style.opacity=still()?(i===2&&p?1:0):past||p>=ST[i]?1:.001);
 if(!still()){const k=(past?3:ST.filter(x=>p>=x).length)+(p<.29?0:10);if(k!==lk){lk=k;layers()}}
 const y=still()?p>0:past||p>=ST[2]&&!auto;if(y===isDry)return;isDry=y;room.classList.toggle('dry',y);ha.setAttribute('aria-hidden',y);hb.setAttribute('aria-hidden',!y)}
/* the picture follows the steps of a mouse wheel softly; under a finger it answers in the same frame */
let soft=false;addEventListener('wheel',()=>soft=true,{passive:true});addEventListener('touchstart',()=>soft=false,{passive:true});
function scrollFrame(){if(still())return;const s=-film.getBoundingClientRect().top;goal=cl(s,0,A+climb+hold);if(innerWidth===lw)spot=s<=0||s>A+climb+hold?null:s<A?[0,s/A]:[1,(s-A)/(climb+hold)];settle()}
function follow(dt){if(still()||cur===goal)return;cur=soft?cur+(goal-cur)*(1-Math.exp(-dt/75)):goal;if(Math.abs(goal-cur)<.3)cur=goal;draw();if(cur===goal)settle()}
const ease=v=>{v=cl(v,0,1);return v*v*(3-2*v)};
/* only the pictures in use stay in the frame: the current one, the next one, and nothing under a picture that covers them */
const vis=(e,v)=>{const x=v?'':'hidden';if(e.style.visibility!==x)e.style.visibility=x},base=$('.room .pics>picture');
/* open a picture before its turn, away from the scroll */
const ahead=im=>im&&im.decode?im.decode().catch(()=>{}):Promise.resolve(),roofImg=$('.roof img');
function layers(){const n=past?3:ST.filter(x=>p>=x).length;clearTimeout(lt);L.forEach((im,i)=>{if(i<n)vis(im,true)});if(n!==ln){const m=n;ahead(L[n]).then(()=>{if(ln===m&&!still()&&L[m])vis(L[m],true);return ahead(L[m+1]||roofImg)});if(n>=2)ahead(roofImg)}vis(base,true);vis(cv,p<.29);lt=setTimeout(()=>{L.forEach((im,i)=>{if(i!==n)vis(im,still()||i===n-1)});vis(base,still()||n<1)},n===ln?0:320);ln=n}
function draw(){const q=cl(cur/A,0,1),g=cl((cur-A*.92)/(climb+A*.08),0,1),z=cl((cur-A*.92)/(climb+hold+A*.08),0,1);if(q!==p){p=q;if(p>=.29)paint()}show();
 pics.style.transform=`scale(${(1+.06*cl(cur/A,0,1)+1.1*g*g).toFixed(4)})`;pics.style.opacity=1-ease((g-.2)/.4);text.style.opacity=1-cl(g/.2,0,1);text.style.pointerEvents=g>.12?'none':'';vis(pics,g<.62);
 const o=ease((g-.38)/.57);roof.style.pointerEvents=o<.5?'none':'';roof.style.opacity=Math.max(o,.001);vis(roof,p>.8);sky.style.transform=`scale(${(1.14-.14*z).toFixed(4)})`}
/* reaching the first screen with the keyboard after it was covered brings it back */
room.addEventListener('focusin',()=>{if(!still()&&goal>A*1.05)scrollTo(0,film.offsetTop+A*.9)});
/* the button plays the same movement the finger does */
let cut=-1e4;const halt=()=>{if(auto){auto=0;cut=performance.now();show();settle()}};['wheel','touchstart','keydown'].forEach(e=>addEventListener(e,halt,{passive:true}));
/* the press that stops the movement must not also open the message */
book.parentNode.addEventListener('click',e=>{if(performance.now()-cut<700){e.stopPropagation();e.preventDefault()}},true);
stop.addEventListener('click',()=>{if(still()){stillDry=true;p=1;show();paint();book.focus();return}
 const a=scrollY,b=film.offsetTop+A*.9,t0=performance.now(),me=auto=t0||1;H.style.scrollBehavior='auto';
 const go=t=>{if(auto!==me){H.style.scrollBehavior='';return}const f=cl((t-t0)/2600,0,1),e=f<.5?2*f*f:1-2*(1-f)*(1-f);scrollTo(0,a+(b-a)*e);if(f<1)requestAnimationFrame(go);else{H.style.scrollBehavior='';auto=0;show();book.focus({preventScroll:true})}};requestAnimationFrame(go)});
new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(film);
const bar=$('#bar'),mark=$('#mark'),fin=$('#fin');
function onS(){scrollFrame();const m=mark.getBoundingClientRect(),n=H.clientHeight;bar.classList.toggle('on',film.getBoundingClientRect().bottom<n*.4&&!(m.top<n*.8&&m.bottom>n*.3)&&fin.getBoundingClientRect().top>n*.55)}
addEventListener('scroll',onS,{passive:true});/* turning the phone keeps the place in the film */
addEventListener('resize',()=>{if(innerWidth===lw&&(still()||room.clientHeight===vh))return;const same=innerWidth===lw&&Math.abs(room.clientHeight-A)<A*.25;if(same){layout(true);return}const k=!still()&&spot;layout();
 const end=()=>{lw=innerWidth;onS()};if(!k){end();return}
 H.style.scrollBehavior='auto';const go=()=>scrollTo(0,film.offsetTop+(k[0]?A+k[1]*(climb+hold):k[1]*A));go();requestAnimationFrame(()=>{go();H.style.scrollBehavior='';end()})});

/* the tool: put the umbrella where it drips */
const ceil=$('#ceil'),umb=$('#umb'),q=$('#q'),res=$('#res'),err=$('#err');
/* the floor inside the photo, in % of the photo, and the same floor on the sample roof */
const FL=[18,21,64,63],RF=[15,21,44,46];
const SPOT={wall:[62,30],corner:[75,30],mid:[64,66],lamp:[50,50],in:[36,77]};let pos=null,shown=false;
const place=(x,y)=>{pos=[cl(x,FL[0]+6,FL[0]+FL[2]-6),cl(y,FL[1]+5,FL[1]+FL[3]-5)];umb.style.left=pos[0]+'%';umb.style.top=pos[1]+'%';umb.classList.remove('new');$('#hint').hidden=true;err.textContent=''};
const zone=([x,y])=>{const u=(x-FL[0])/FL[2],v=(y-FL[1])/FL[3],side=u<.24||u>.76;if(Math.hypot(x-50,y-50)<10)return'lamp';if(v<.3)return side?'corner':'wall';if(u<.14||u>.86||v>.78)return'in';return'mid'};
const at=e=>{const r=ceil.getBoundingClientRect();return[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100]};
const done=()=>{q.where.value=zone(pos);if(shown)render()};
let grab=null,skip=false;
umb.addEventListener('pointerdown',e=>{if(e.button)return;const[x,y]=at(e),r=ceil.getBoundingClientRect(),b=umb.getBoundingClientRect();grab=[(b.left+b.width/2-r.left)/r.width*100-x,(b.top+b.height/2-r.top)/r.height*100-y];umb.classList.remove('new');umb.classList.add('drag');try{umb.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
umb.addEventListener('pointermove',e=>{if(!grab)return;const[x,y]=at(e);place(x+grab[0],y+grab[1])});
const drop=()=>{if(!grab)return;grab=null;umb.classList.remove('drag');skip=true;setTimeout(()=>skip=false,60);if(!pos){place(63,66)}done()};umb.addEventListener('pointerup',drop);umb.addEventListener('pointercancel',drop);
ceil.addEventListener('click',e=>{if(skip||e.target===umb)return;place(...at(e));done()});
q.addEventListener('change',e=>{if(e.target.name==='where')place(...SPOT[e.target.value]);if(e.target.name==='above')$('#fon').hidden=q.above.value!=='roof';if(shown)render()});
$('#show').addEventListener('click',()=>{if(!pos){err.textContent='קודם שמים את המטרייה במקום שמטפטף: גוררים אותה בתמונה, או בוחרים כאן.';q.where[0].focus();return}
 shown=true;res.hidden=false;render();res.focus({preventScroll:true});res.scrollIntoView({behavior:still()?'auto':'smooth'})});
/* places on the sample roof photo, in % */
const TOP=window.ROOF_TOP={parapet:[[20,9],[31,9],[42,9],[53,9],[62,9],[9.4,24],[9.4,36],[9.4,50],[90.6,30],[90.6,46]],boiler:[[79,30]],pipe:[[42.5,27],[28.5,29],[44,24],[24,37]],ac:[[38,87]],drain:[[63,76]],seam:[[52.9,48],[46.9,50.8],[58.5,55.2],[23.8,41.2],[76.2,40.4],[64.2,67.3],[35.4,72.3]]};
const I={parapet:['המעקה','היריעה צריכה לעלות עליו. אם היא נפרדה ממנו, מים נכנסים מאחוריה.'],
 boiler:['הרגליים והצינורות של דוד השמש','כל צינור שעובר דרך היריעה הוא חור שצריך צווארון אטום.'],
 pipe:['הצינור שיוצא מהגג','מחפשים סדק או רווח בצווארון שסביבו.'],
 ac:['המזגן','בודקים את הרגליים שלו, ואם היריעה נחתכה מתחתן.'],
 drain:['הניקוז','כשהוא סתום המים עומדים סביבו ומחפשים דרך פנימה.'],
 seam:['החפיפות בין היריעות','עוברים עליהן אחת אחת ומחפשים קצה שהתרומם.']};
const WH={wall:'ליד קיר החלון',corner:'בפינה ליד החלון',mid:'באמצע החדר',lamp:'ליד המנורה',in:'ליד קיר פנימי'},WN={rain:'זה קורה בגשם או קצת אחריו.',dry:'זה קורה גם בימים יבשים.',na:''},AB={roof:'מעל התקרה יש גג',balc:'מעל התקרה יש מרפסת',apt:'מעל התקרה יש דירה'},ON={boiler:'דוד שמש',ac:'מזגן',pipe:'צינור',drain:'ניקוז'};
function solve(a){const on=a.on;let title,sub,list=[];
 if(a.when==='dry'&&a.above!=='roof'){const f=a.above==='apt';return{title:f?'כנראה לא הגג, אלא הצנרת':'קודם הצנרת, אחר כך המרפסת',sub:'מים שמטפטפים גם בלי גשם מגיעים בדרך כלל מצינור.',roof:false,
  list:f?[['חדר הרחצה של השכנים מלמעלה','מתחילים מהצנרת ומהרצפה שמעל המקום.'],['צינורות שעוברים בתקרה','מזמינים איתור נזילה.']]:[['צינורות מים וניקוז מעל התקרה','מתחילים מאיתור נזילה.'],['הניקוז של המרפסת','אם שוטפים אותה או משקים עציצים, מים מגיעים לשם גם בלי גשם.']]}}
 if(a.when==='dry'){title='קודם הצנרת, אחר כך הגג';sub='מים שמטפטפים גם בלי גשם מגיעים בדרך כלל מצינור.';list=[['צינורות מים וניקוז מעל התקרה','מתחילים מאיתור נזילה. אם הצנרת תקינה, עוברים לאיטום.']];
  if(a.above==='roof'&&on.includes('boiler'))list.push(['הצינורות של דוד השמש','גם הם צנרת, והם יכולים לטפטף בלי קשר לגשם.'])
  if(a.above==='roof'&&on.includes('ac'))list.push(['ניקוז המזגן','מים שמטפטפים מהמזגן על הגג נראים כמו נזילה.']);
  if(a.above==='roof'&&(on.includes('pipe')||on.includes('drain')))list.push([on.includes('pipe')&&on.includes('drain')?'הצינור והניקוז שעל הגג':on.includes('pipe')?'הצינור שיוצא מהגג':'הניקוז של הגג','סימנתם אותם, אבל הם קשורים לגשם. לכן הם בסוף.'.replace('אותם, אבל הם קשורים לגשם. לכן הם',on.includes('pipe')&&on.includes('drain')?'אותם, אבל הם קשורים לגשם. לכן הם':'אותו, אבל הוא קשור לגשם. לכן הוא')]);return{title,sub,list,roof:false}}
 if(a.above==='apt'){title='כנראה לא הגג';sub='יש דירה ביניכם לבין הגג.';list=a.when==='rain'?[['הקיר החיצוני והחלונות','המים מגיעים עם הגשם, אז מתחילים מסדקים בקיר ומהאיטום סביב החלון.'],['חדר הרחצה של השכנים מלמעלה','אם הקיר תקין, בודקים שם צנרת ורצפה.']]:[['חדר הרחצה של השכנים מלמעלה','מתחילים מהצנרת ומהרצפה שמעל המקום.'],['הקיר החיצוני והחלונות','אם זה מתגבר אחרי גשם, עוברים אליהם.']];return{title,sub,list,roof:false}}
 if(a.above==='balc'){title='מתחילים מהמרפסת שמעל';sub='גם מתחת לריצוף של מרפסת יש שכבת איטום.';list=[['הסף של דלת המרפסת','בודקים שהאיטום ממשיך מתחתיו ולא נגמר לפניו.'],['הניקוז של המרפסת','בודקים שהוא פתוח ושהמים מגיעים אליו.'],['המעקה והריצוף','מחפשים סדקים לאורך החיבור לקיר.']];return{title,sub,list,roof:false}}
 const outer=a.where==='wall'||a.where==='corner',f=['boiler','pipe','ac','drain'].filter(x=>on.includes(x));
 const o=[...new Set(outer?['parapet',...f,'seam']:[...f,'seam','parapet'])];
 return{title:'מתחילים מ'+({parapet:'המעקה',boiler:'דוד השמש',pipe:'הצינור',ac:'המזגן',drain:'הניקוז',seam:'החפיפות'})[o[0]],sub:outer?'זה ליד הקיר החיצוני, ובדיוק מעליו נגמרת היריעה.':f.length?'כל דבר שעומד על הגג או יוצא ממנו נבדק ראשון.':'לא סימנתם מה עומד על הגג, אז מתחילים מהחיבורים.',list:o.map(x=>I[x]),keys:o,roof:true}}
const said=a=>(WN[a.when]?'\n'+WN[a.when]:'')+`\n${AB[a.above]}`+(a.above==='roof'&&a.on.length?`, ובאזור הזה יש ${a.on.map(x=>ON[x]).join(', ').replace(/, ([^,]*)$/,' ו$1')}`:'')+'.',ask=a=>a.when==='dry'?'אתם עושים גם איתור נזילה?':'מתי אפשר לבוא לבדוק?';
const answers=()=>({where:q.where.value,when:q.when.value,above:q.above.value,on:$$('[name=on]:checked').map(i=>i.value)});
/* no umbrella yet: the message still carries whatever was answered */
const plain=()=>{const a=answers();return a.when==='na'&&a.above==='roof'&&!a.on.length?'שלום, מטפטף אצלי מהתקרה. מתי אפשר לבוא לבדוק?':`שלום, מטפטף אצלי מהתקרה.${said(a)}\n${ask(a)}`};
function render(){const a=answers(),r=solve(a);
 $('#rt').textContent=r.title;$('#rs').textContent=r.sub;const ol=$('#ri');ol.replaceChildren(...r.list.map(([n,w])=>{const li=document.createElement('li'),b=document.createElement('b');b.textContent=n;li.append(b,w);return li}));
 $('#rw').textContent=a.where==='lamp'?'מים ליד מנורה: לא נוגעים בה ולא במתג. מורידים את המפסק של החדר בארון החשמל וקוראים לחשמלאי.':'';
 res.classList.toggle('no',!r.roof);
 if(r.roof){const sx=RF[0]+(pos[0]-FL[0])/FL[2]*RF[2],sy=RF[1]+(pos[1]-FL[1])/FL[3]*RF[3],pts=[],R=$('#rumb');R.style.left=sx+'%';R.style.top=sy+'%';
  /* nearest place of each kind, but not under the umbrella and not on an earlier number */
  const f=p=>Math.hypot(p[0]-sx,p[1]-sy)+(Math.hypot(p[0]-sx,p[1]-sy)<15.8?300-10*Math.hypot(p[0]-sx,p[1]-sy):0)+pts.filter(o=>Math.hypot(p[0]-o[0],p[1]-o[1])<14).length*200;
  r.keys.forEach(k=>pts.push(TOP[k].reduce((m,p)=>f(p)<f(m)?p:m)));
  $('#pins').innerHTML=pts.map((p,i)=>`<span class="pin" style="left:${p[0]}%;top:${p[1]}%">${i+1}</span>`).join('')}
 msg=`שלום, מטפטף אצלי מהתקרה ${WH[a.where]}.${said(a)}\nבאתר יצא: ${r.title}.\n${ask(a)}`;
 $('#live').textContent=[$('#rw').textContent,r.title].filter(Boolean).join(' ')+'. '+r.list.map(l=>l[0]).join(', ')}
/* the browser may bring back earlier answers when the visitor returns with the back button */
const moreq=$('#moreq');if(innerWidth>=900)moreq.open=true;/* there is room next to the photo */
const back=()=>{if(q.when.value!=='na'||q.above.value!=='roof'||$$('[name=on]:checked').length)moreq.open=true;$('#fon').hidden=q.above.value!=='roof';if(!pos&&q.where.value)place(...SPOT[q.where.value])};
addEventListener('pageshow',()=>{back();setTimeout(back,60)});
umb.classList.add('new');layout();document.fonts&&document.fonts.ready.then(onS);onS();requestAnimationFrame(t=>{last=t;rain(t)})})();
