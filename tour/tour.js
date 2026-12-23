/* One walk through one house. Each place is drawn from the pictures of the site it stands for. */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t),span=(u,a,b)=>cl((u-a)/(b-a));
const film=$('#film'),cv=$('.stage canvas'),x=cv.getContext('2d'),tall=matchMedia('(max-aspect-ratio:4/5)');
let W=0,H=0,D=1,mob=false,cur=0,req=0,last='',still=false,rest=0,calmed=false;
const END=9.4;

/* where things sit inside the pictures, as parts of their width and height */
const AT={
 d:{door:{src:'door-d',w:1600,h:896,box:[.4119,.1495,.598,.8795],fx:.5,fy:1},terrace:{dir:'pergola/d1/',n:48,w:1440,h:810,fy:.12,open:[[.389,.318],[.512,.336],[.512,.718],[.47,.735],[.452,.85],[.389,.875]]},bath:{dir:'plumber/d/',n:40,w:1440,h:810,mirror:[.502,.444,.0708]},face:'h'},
 m:{door:{src:'door-m',w:896,h:1600,box:[.3638,.4477,.654,.8785],fx:.5,fy:1,left:1,up:.09},terrace:{dir:'pergola/m1/',n:40,w:720,h:1440,fy:.62,open:[[.355,.463],[.482,.46],[.482,.552],[.355,.59]]},bath:{dir:'plumber/m/',n:34,w:720,h:1440,mirror:[.292,.405,.119]},face:'m'}};
let A=AT.d;

/* pictures are decoded once, off the main thread, and let go when their place is far behind */
const pic=src=>fetch(src).then(r=>r.ok?r.blob():Promise.reject(src)).then(b=>createImageBitmap(b));
class Seq{
 constructor(dir,n,a,b){Object.assign(this,{dir,n,a,b,im:[]})}
 want(u){const near=u>this.a-2.2&&u<this.b+1;if(near&&!this.on)this.load();if(!near&&this.on)this.drop()}
 load(){const me=this.on={};const o=new Set([0,this.n-1]);for(const s of[8,4,2,1])for(let i=0;i<this.n;i+=s)o.add(i);const q=[...o];
  const next=(i=q.shift(),n=0)=>{if(i===undefined||this.on!==me)return;pic(this.dir+String(i).padStart(2,'0')+'.webp').then(m=>{if(this.on!==me)return m.close();this.im[i]=m;last='';tick();next()},()=>n<2?setTimeout(next,800,i,n+1):next())};
  for(let k=0;k<5;k++)next()}
 drop(){this.on=null;for(const m of this.im)m&&m.close();this.im=[]}
 near(i){i=Math.round(i);for(let d=0;d<this.n;d++){if(this.im[i-d])return i-d;if(this.im[i+d])return i+d}return -1}
}
let terrace,bath,door=null,face={},gen=0;
function open(){
 const g=++gen;mob=tall.matches;A=mob?AT.m:AT.d;terrace?.drop();bath?.drop();door=null;face={};last='';
 terrace=new Seq(A.terrace.dir,A.terrace.n,0,3.2);bath=new Seq(A.bath.dir,A.bath.n,2.5,9.4);
 pic(`tour/img/${A.door.src}.webp`).then(m=>{if(g===gen){door=m;last='';tick()}}).catch(()=>{});
 faceWanted=false;size()}

/* a picture that fills the view */
const cover=(w,h,fx=.5,fy=.5)=>{const s=Math.max(W/w,H/h);return{x:(W-w*s)*fx,y:(H-h*s)*fy,w:w*s,h:h*s}};
const inPic=(r,p)=>[r.x+p[0]*r.w,r.y+p[1]*r.h];
const doorRect=()=>{const r=cover(A.door.w,A.door.h,A.door.fx,A.door.fy);r.y-=H*(A.door.up||0);return r},terRect=()=>cover(A.terrace.w,A.terrace.h,.5,A.terrace.fy),bathRect=()=>cover(A.bath.w,A.bath.h,.5,0);
const fill=(...c)=>{const g=x.createLinearGradient(0,0,0,H);c.forEach(([o,k])=>g.addColorStop(o,k));x.fillStyle=g;x.fillRect(-W,-H,3*W,3*H)};

function drawDoor(){fill([0,'#dcdad4'],[1,'#cfccc4']);if(door){const r=doorRect();x.drawImage(door,r.x,r.y,r.w,r.h);
 /* on a phone the picture sits a little higher, and the paving goes on below it */
 if(A.door.up){x.save();x.translate(0,2*(r.y+r.h)-1);x.scale(1,-1);x.drawImage(door,0,door.height*.94,door.width,door.height*.06,r.x,r.y+r.h*.94,r.w,r.h*.06);x.restore()}}}
function drawTerrace(f){fill([0,'#1f6cb0'],[.38,'#5fa3d8'],[.62,'#b9dbef'],[1,'#b9dbef']);const r=terRect(),i=Math.floor(f),t=f-i,a=terrace.near(i);if(a<0)return;x.drawImage(terrace.im[a],r.x,r.y,r.w,r.h);
 const b=terrace.im[i+1];if(a===i&&b&&t>.03){const g=x.globalAlpha;x.globalAlpha=g*t;x.drawImage(b,r.x,r.y,r.w,r.h);x.globalAlpha=g}}
/* the camera of the bathroom pictures (centre and width in metres), so neighbouring frames line up exactly */
function view(i){const K=mob?[[2.62,1.03,2.3],[2.35,.55,5]]:[[2.1,1.34,4.12],[1.25,1.3,15.2]],t=cl((i/(A.bath.n-1)-.22)/.78),e=t*t*t*(t*(6*t-15)+10),w=K[0][2]*(K[1][2]/K[0][2])**e,f=(w-K[0][2])/(K[1][2]-K[0][2]);return[mix(K[0][0],K[1][0],f),mix(K[0][1],K[1][1],f),w]}
function drawBath(f){fill([0,'#c3d3e0'],[.6,'#edf1f1'],[.7,'#17100a'],[1,'#17100a']);const r=bathRect(),AR=A.bath.h/A.bath.w;
 const one=(k,al)=>{const s=view(k),t=view(f),q=s[2]/t[2],g=x.globalAlpha;x.globalAlpha=g*al;x.drawImage(bath.im[k],r.x+r.w*((s[0]-t[0])/t[2]+.5-.5*q),r.y+r.h*(.5-.5*q-(s[1]-t[1])/(t[2]*AR)),r.w*q,r.h*q);x.globalAlpha=g};
 const i=Math.floor(f),a=bath.near(i);if(a<0)return;one(a,1);const t=f-i;if(a===i&&bath.im[i+1]&&t>.03&&f>13)one(i+1,t)}

/* ---- the face: clay is brushed on and wiped off. The same drawing as in the site itself */
const FACE={h:{w:1600,h:896,cx:.324,cy:.385,rx:.122,ry:.25,a:.03,fx:0,fy:.42,zx:.2,zy:.4,z:.24},m:{w:896,h:1600,cx:.513,cy:.616,rx:.215,ry:.155,a:0,fx:.5,fy:.72,zx:.5,zy:.98,z:.3}};
let S,buf,bx,lay,lx,faceWanted=false;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function loadFace(){if(faceWanted)return;faceWanted=true;const g=gen,n=A.face;S=FACE[n];buf=canvas(S.w>>1,S.h>>1);bx=buf.getContext('2d');lay=canvas(S.w,S.h);lx=lay.getContext('2d');S.on=path(7,.98);S.off=path(4,1.1);
 for(const[k,f]of[['a',''],['b','_mask'],['c','_glow']])pic(`tour/img/face/${n}${f}.webp`).then(m=>{if(g===gen){face[k]=m;last='';tick()}}).catch(()=>{})}
function path(rows,k){const o=[],ca=Math.cos(S.a),sa=Math.sin(S.a),w=S.w/2,h=S.h/2,N=36;
 for(let r=0;r<rows;r++)for(let i=0;i<=N;i++){const v=(r+(i/N)*.55+.22)/rows*2-1,u=(r%2?1:-1)*Math.cos(i/N*Math.PI),half=Math.sqrt(Math.max(.12,1-v*v*.8)),px=u*half*S.rx*k*w,py=(v*k+.2*(.6-u*u)+.05*Math.sin(i/N*Math.PI))*S.ry*h;o.push([S.cx*w+px*ca-py*sa,S.cy*h+px*sa+py*ca])}return o}
const rnd=[...Array(40)].map((_,i)=>{const q=Math.sin(i*91.7)*4375.5;return q-Math.floor(q)});
function stroke(pts,p,width,bristles,rag){if(p<=0)return;const n=pts.length-1;bx.lineCap=bx.lineJoin='round';
 for(let b=0;b<bristles;b++){const off=(b/(bristles-1)-.5)*width,end=Math.min(n,p*(n+rag)-rnd[b]*rag);if(end<=0)continue;bx.lineWidth=width/bristles*(1.5+rnd[(b+9)%40]);bx.beginPath();
  for(let i=0;i<=Math.floor(end);i++){const a=pts[Math.max(0,i-1)],c=pts[Math.min(n,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,X=pts[i][0]-(c[1]-a[1])/l*off,Y=pts[i][1]+(c[0]-a[0])/l*off+Math.sin(i*.5+b*1.9)*width*.022;i?bx.lineTo(X,Y):bx.moveTo(X,Y)}bx.stroke()}}
const KEYS=[[0,0],[.18,.28],[.48,1],[.76,.82],[1,.06]],cam=p=>{for(let i=1;i<KEYS.length;i++)if(p<=KEYS[i][0]){const[a,u]=KEYS[i-1],[b,v]=KEYS[i];return mix(u,v,ease((p-a)/(b-a)))}return .06};
function faceRect(p){const r=cover(S.w,S.h,S.fx,S.fy),z=1+S.z*cam(p),ox=r.x+r.w*S.zx,oy=r.y+r.h*S.zy;return{x:ox-(ox-r.x)*z,y:oy-(oy-r.y)*z,w:r.w*z,h:r.h*z}}
function drawFace(p){fill([0,'#17402f'],[1,'#0f3325']);if(!face.a)return;const r=faceRect(p),put=i=>x.drawImage(i,r.x,r.y,r.w,r.h),on=span(p,.1,.46),off=span(p,.54,.86),bw=S.ry*S.h*.5/7*3.1,ow=S.ry*S.h*.5/4*3;
 const through=(img,f)=>{bx.globalCompositeOperation='source-over';bx.clearRect(0,0,buf.width,buf.height);bx.strokeStyle='#000';f();lx.globalCompositeOperation='copy';lx.drawImage(buf,0,0,S.w,S.h);lx.globalCompositeOperation='source-in';lx.drawImage(img,0,0,S.w,S.h);put(lay)};
 const wipe=()=>stroke(S.off,off,ow,18,9),full=span(p,.46,.5);put(face.a);
 if(off>0&&face.c)through(face.c,wipe);
 if(on>0&&off<1&&face.b)through(face.b,()=>{stroke(S.on,on,bw,26,16);if(full){bx.globalAlpha=full;bx.fillRect(0,0,buf.width,buf.height);bx.globalAlpha=1}bx.globalCompositeOperation='destination-out';wipe()});
 const g=span(p,.86,.92);if(g&&face.c){x.globalAlpha=g;put(face.c);x.globalAlpha=1}}

/* ---- going through an opening: the picture outside grows around it, the next place grows inside it */
function through(e,shape,outside,inside,F,fade=.2,over){
 const P=shape.pts,xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),B=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],bw=B[2]-B[0],bh=B[3]-B[1],c=[(B[0]+B[2])/2,(B[1]+B[3])/2],C=[W/2,H/2];
 const K=Math.max(W/bw,H/bh)*(shape.round?1.5:1.35),s=K**e,f=[(C[0]-K*c[0])/(1-K),(C[1]-K*c[1])/(1-K)],go=p=>[f[0]+(p[0]-f[0])*s,f[1]+(p[1]-f[1])*s];
 x.save();x.translate(f[0]*(1-s),f[1]*(1-s));x.scale(s,s);outside();x.restore();
 const q0=Math.max(bw/2/Math.min(F[0],W-F[0]),bh/2/Math.min(F[1],H-F[1]))*1.04,raw=q0*s,q=raw<.8?raw:1-.2*Math.exp(-(raw-.8)/.2),w=cl((q-q0)/(1-q0))**2.6,k=go(c),T=[mix(k[0],F[0],w),mix(k[1],F[1],w)];
 x.save();x.beginPath();if(shape.round)x.arc(k[0],k[1],bw/2*s,0,7);else P.map(go).forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.clip();
 x.globalAlpha=fade?cl(e/fade):1;x.translate(T[0]-F[0]*q,T[1]-F[1]*q);x.scale(q,q);inside();x.restore();
 if(over){x.save();x.translate(f[0]*(1-s),f[1]*(1-s));x.scale(s,s);over();x.restore()}}

/* the red door swings inwards on its hinges, drawn in narrow strips so it keeps its perspective */
function leaf(a){if(!door||a<=0)return;const r=doorRect(),b=A.door.box,X0=r.x+b[0]*r.w,Y0=r.y+b[1]*r.h,w=(b[2]-b[0])*r.w,h=(b[3]-b[1])*r.h,cy=Y0+h*.45,N=70,far=2.6*h,sx=b[0]*A.door.w,sy=b[1]*A.door.h,sw=(b[2]-b[0])*A.door.w,sh=(b[3]-b[1])*A.door.h;
 const L=A.door.left,g=L?1:-1,hx=L?X0:X0+w;
 const at=u=>{const k=1/(1+u*w*Math.sin(a)/far);return[hx+g*u*w*Math.cos(a)*k,k]};
 for(let i=0;i<N;i++){const[x1,k]=at((i+1)/N),[x0]=at(i/N);if(Math.abs(x0-x1)<.01)continue;x.drawImage(door,sx+(L?sw*i/N:sw*(1-(i+1)/N)),sy,sw/N,sh,Math.min(x0,x1)-(L?.6:0),cy-(cy-Y0)*k,Math.abs(x0-x1)+.6,h*k)}
 const[xe,ke]=at(1),t=cy-(cy-Y0)*ke,m=t+h*ke;x.fillStyle=`rgb(24 4 4/${.62*Math.sin(a)})`;x.beginPath();x.moveTo(hx,Y0);x.lineTo(xe,t);x.lineTo(xe,m);x.lineTo(hx,Y0+h);x.fill();
 const th=w*.035*Math.sin(a);x.fillStyle='#5d0a0f';x.fillRect(L?xe:xe-th,t,th,m-t)}

/* while moving, two neighbouring pictures are blended. once the scroll stops one clean picture stays */
const whole=f=>calmed?Math.round(f):f;
function draw(u){
 const key=u.toFixed(4)+W+'x'+H+calmed;if(key===last)return;last=key;x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);
 const tn=A.terrace.n-1,bn=A.bath.n-1,hold=13,tf=whole(span(u,.75,2.75)*tn),centre=[W/2,H/2];
 const mirror=()=>{const r=bathRect(),m=A.bath.mirror,c=inPic(r,m),R=m[2]*r.w;return{round:1,pts:[[c[0]-R,c[1]-R],[c[0]+R,c[1]+R]]}};
 const faceAt=p=>{const r=faceRect(p);return[cl(r.x+S.cx*r.w,W*.2,W*.8),cl(r.y+S.cy*r.h,H*.2,H*.8)]};
 if(u<1.25){const r=doorRect(),b=A.door.box,p=[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].map(q=>inPic(r,q)),a=ease(span(u,.02,.8))*1.45;
  if(a<=0)drawDoor();else through(ease(span(u,.22,1.25))**1.15,{pts:p},drawDoor,()=>drawTerrace(tf),centre,0,()=>leaf(a))}
 else if(u<2.5)drawTerrace(tf);
 else if(u<3.2){const r=terRect();through(ease(span(u,2.5,3.2)),{pts:A.terrace.open.map(q=>inPic(r,q))},()=>drawTerrace(tf),()=>drawBath(0),centre,.3)}
 else if(u<4.45)drawBath(span(u,3.2,4.5)*hold);
 else if(u<5.15)through(ease(span(u,4.45,5.15)),mirror(),()=>drawBath(span(u,3.2,4.5)*hold),()=>drawFace(0),faceAt(0),.3);
 else if(u<7.05)drawFace(span(u,5.1,7.1));
 else if(u<7.75)through(1-ease(span(u,7.05,7.75)),mirror(),()=>drawBath(hold),()=>drawFace(1),faceAt(1),.3);
 else drawBath(hold+span(u,7.7,9.15)*(bn-hold))}

const caps=$$('.cap'),where=$$('.where button'),words=$$('h1 span'),intro=$('.intro'),hint=$('.hint');
function paint(){req=0;const r=film.getBoundingClientRect();if(r.bottom<-300&&!still)return;
 const u=still?0:cl(-r.top/Math.max(1,r.height-innerHeight))*END;
 if(Math.abs(u-cur)>2.4)cur=u;cur+=(u-cur)*.24;if(Math.abs(u-cur)<.0012){cur=u;clearTimeout(rest);if(!calmed)rest=setTimeout(()=>{calmed=true;tick()},110)}else{calmed=false;tick()}
 terrace.want(cur);bath.want(cur);if(cur>.4)loadFace();else if(!S)S=FACE[A.face];
 draw(cur);
 const o=ease(span(cur,.05,.75));words.forEach((w,i)=>{w.style.transform=mob?`translateY(${-o*60}vh)`:`translateX(${(i?-1:1)*o*62}vw)`;w.style.visibility=o<1?'visible':'hidden'});
 const io=1-span(cur,.05,.3);for(const e of[intro,hint]){e.style.opacity=io;e.style.visibility=io?'visible':'hidden'}
 for(const c of caps)c.classList.toggle('on',!still&&cur>=+c.dataset.from&&cur<+c.dataset.to);
 let k=0;where.forEach((b,i)=>{if(cur>=b.dataset.at-.6)k=i});where.forEach((b,i)=>i===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))}
function tick(){if(!req)req=requestAnimationFrame(paint)}
function size(){W=cv.clientWidth;H=cv.clientHeight;D=Math.min(devicePixelRatio||1,2,Math.max(1,(mob?1000:1920)/W));cv.width=Math.round(W*D);cv.height=Math.round(H*D);
 const r=doorRect(),b=A.door.box;root.style.setProperty('--dw',Math.round((b[2]-b[0])/2*r.w+(mob?0:r.w*.045))+'px');
 {const h=$('h1');h.classList.remove('one');if(mob){const room=r.y+r.h*.405-70;if(room/2.05<W*.15){h.classList.add('one');h.style.fontSize=Math.max(30,Math.min(room*.72,W*.17))+'px'}else h.style.fontSize=Math.min(W*.25,room/2.05)+'px'}else{h.style.fontSize='100px';const m=Math.max(...$$('h1 span').map(e=>{const q=document.createRange();q.selectNodeContents(e);return q.getBoundingClientRect().width||1}));h.style.fontSize=Math.min(H*.36,100*(W/2-(b[2]-b[0])/2*r.w-r.w*.045-Math.max(18,r.x+r.w*.1))/m)+'px';h.style.setProperty('--ol',Math.max(0,r.x+r.w*.1)+'px')}}
 const n=$('.next'),s=Math.max(n.clientWidth/1600,n.clientHeight/896);root.style.setProperty('--dn',Math.round((AT.d.door.box[2]-AT.d.door.box[0])/2*1600*s+20)+'px');last='';tick()}
addEventListener('scroll',()=>{calmed=false;tick()},{passive:true});addEventListener('resize',size);tall.addEventListener('change',open);
where.forEach(b=>b.addEventListener('click',()=>{const f=film.offsetTop+(film.offsetHeight-innerHeight)*b.dataset.at/END;scrollTo({top:f,behavior:'auto'});cur=+b.dataset.at;tick()}));

/* ---- the intercom: a mouse or the keyboard shows the site on the screen, a click goes in */
const scr=$('.screen'),bells=$$('.com a');let ring=bells[0];
const show=a=>{ring=a;bells.forEach(b=>b.classList.toggle('on',b===a));let i=$(`[data-k="${a.dataset.s}"]`,scr);if(!i){i=new Image;i.dataset.k=a.dataset.s;i.alt='';i.src=`tour/img/${a.dataset.s}-d.webp`;scr.append(i)}requestAnimationFrame(()=>$$('img',scr).forEach(m=>m.classList.toggle('on',m===i)))};
bells.forEach(a=>{a.addEventListener('pointerenter',()=>show(a));a.addEventListener('focus',()=>show(a))});scr.addEventListener('click',()=>ring.click());
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();show(bells[0])}},{rootMargin:'600px'}).observe(scr.parentElement);

/* ---- your own name on the next door */
const biz=$('#biz'),plate=$('#plate'),link=()=>{const n=biz.value.trim();return'https://wa.me/972507771015?text='+encodeURIComponent(`היי לירוי, ראיתי את תיק העבודות שלך.${n?` העסק שלי: ${n}.`:''} אשמח לראות דוגמה.`)};
function name(){const n=biz.value.trim()||'השם שלכם';plate.textContent=n;const w=$('.mine').clientWidth-64,long=Math.max(...n.split(/\s+/).map(q=>q.length)),l=n.length;plate.style.setProperty('--sz',Math.min(w/(long*.62),w/Math.max(4,l*.34),w*.24)+'px');$$('.wa').forEach(a=>a.href=link())}
biz.addEventListener('input',name);addEventListener('resize',name);document.fonts?.ready.then(()=>{size();name()});name();
$('#f').addEventListener('submit',e=>{e.preventDefault();const a=document.createElement('a');a.href=link();a.target='_blank';a.rel='noopener';a.click()});

/* ---- display settings */
const calm=matchMedia('(prefers-reduced-motion:reduce)'),set=(k,v)=>{root.classList.toggle(k,v);$(`[data-o=${k}]`).setAttribute('aria-pressed',v);if(k==='still'){still=v;cur=0}last='';size();name()};
$$('[data-o]').forEach(b=>b.addEventListener('click',()=>{const v=b.getAttribute('aria-pressed')!=='true';set(b.dataset.o,v);try{localStorage['tour-'+b.dataset.o]=v?1:''}catch{}}));
$$('[data-open]').forEach(b=>b.addEventListener('click',()=>$('#'+b.dataset.open).showModal()));$$('.close').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
open();for(const k of['big','hc','ul','still']){let v='';try{v=localStorage['tour-'+k]}catch{}if(v||(k==='still'&&calm.matches))set(k,true)}
calm.addEventListener('change',()=>set('still',calm.matches));
}
