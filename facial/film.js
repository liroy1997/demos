/* The opening: three photographs of the same face. Scrolling brushes the clay on, then wipes it off. */
(()=>{
const film=$('.film'),cv=$('.stage canvas'),x=cv.getContext('2d'),caps=$$('.cap'),open=$('#open'),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const tall=matchMedia('(max-aspect-ratio:4/5)');
/* face: centre, half width, half height and tilt, as parts of the picture. fx, fy: what stays in view when the picture is cropped */
const SET={h:{w:1600,h:896,cx:.324,cy:.385,rx:.122,ry:.25,a:.03,fx:.0,fy:.42,zx:.2,zy:.4,z:.24},m:{w:896,h:1600,cx:.513,cy:.616,rx:.215,ry:.155,a:0,fx:.5,fy:.72,zx:.5,zy:.72,z:.2}};
let S,im={},buf,bx,shd,sx,lay,lx,last='',gen=0;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function setup(){
 const n=tall.matches?'m':'h',g=++gen;S=SET[n];im={};last='';
 buf=canvas(S.w>>1,S.h>>1);bx=buf.getContext('2d');shd=canvas(S.w>>1,S.h>>1);sx=shd.getContext('2d');lay=canvas(S.w,S.h);lx=lay.getContext('2d');
 S.on=path(7,.98);S.off=path(4,1.1);
 const get=(k,f)=>fetch(`img/${n}${f}.webp`).then(r=>r.ok?r.blob():Promise.reject()).then(createImageBitmap).then(b=>{if(g===gen){im[k]=b;last='';tick()}}).catch(()=>{});
 get('a','').then(()=>{get('b','_mask');get('c','_glow')})}
/* back and forth across the face, from the forehead down */
function path(rows,k){const o=[],ca=Math.cos(S.a),sa=Math.sin(S.a),W=S.w/2,H=S.h/2,N=36;
 for(let r=0;r<rows;r++)for(let i=0;i<=N;i++){const v=(r+(i/N)*.55+.22)/rows*2-1,u=(r%2?1:-1)*Math.cos(i/N*Math.PI),half=Math.sqrt(Math.max(.12,1-v*v*.8));
  const px=u*half*S.rx*k*W,py=(v*k+.2*(.6-u*u)+.05*Math.sin(i/N*Math.PI))*S.ry*H;o.push([S.cx*W+px*ca-py*sa,S.cy*H+px*sa+py*ca])}
 return o}
const rnd=[...Array(40)].map((_,i)=>{const q=Math.sin(i*91.7)*4375.5;return q-Math.floor(q)});
/* a brush is many bristles, each a little ahead of or behind the others */
function stroke(pts,p,width,bristles,rag){
 if(p<=0)return;const n=pts.length-1;bx.lineCap='round';bx.lineJoin='round';
 for(let b=0;b<bristles;b++){const off=(b/(bristles-1)-.5)*width,end=Math.min(n,p*(n+rag)-rnd[b]*rag);if(end<=0)continue;
  bx.lineWidth=width/bristles*(1.5+rnd[(b+9)%40]);bx.beginPath();
  for(let i=0;i<=Math.floor(end);i++){const a=pts[Math.max(0,i-1)],c=pts[Math.min(n,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,X=pts[i][0]-(c[1]-a[1])/l*off,Y=pts[i][1]+(c[0]-a[0])/l*off+Math.sin(i*.5+b*1.9)*width*.022;i?bx.lineTo(X,Y):bx.moveTo(X,Y)}
  bx.stroke()}}
const matte=f=>{bx.globalCompositeOperation='source-over';bx.clearRect(0,0,buf.width,buf.height);bx.strokeStyle='#000';f()};
const through=(img,al,edge)=>{lx.globalCompositeOperation='copy';lx.drawImage(buf,0,0,S.w,S.h);lx.globalCompositeOperation='source-in';lx.drawImage(img,0,0,S.w,S.h);if(edge){const d=S.w*.0016*R[2]/S.w;x.globalAlpha=.24;sx.globalCompositeOperation='copy';sx.drawImage(img,0,0,buf.width,buf.height);sx.globalCompositeOperation='source-in';sx.fillRect(0,0,buf.width,buf.height);sx.globalCompositeOperation='destination-in';sx.drawImage(buf,0,0);x.drawImage(shd,R[0]+d,R[1]+d*1.6,R[2],R[3])}x.globalAlpha=al;put(lay);x.globalAlpha=1};
/* the camera never stands still: it leans in while the clay goes on, stays close for the wipe, then pulls back */
const ease=v=>v*v*(3-2*v),keys=[[0,0],[.55,1],[.78,.78],[1,.06]];
const cam=p=>{for(let i=1;i<keys.length;i++)if(p<=keys[i][0]){const[a,u]=keys[i-1],[b,v]=keys[i];return u+(v-u)*ease((p-a)/(b-a))}return keys.at(-1)[1]};
/* steam from the hot towel: soft puffs that rise with the scroll */
const puff=canvas(256,256);{const g=puff.getContext('2d'),q=g.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(.45,'rgba(255,255,255,.17)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,256,256)}
/* the folded towel: a round, soft-edged patch at the head of the wipe */
const soft=canvas(128,128);{const g=soft.getContext('2d'),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#000');q.addColorStop(.5,'#000');q.addColorStop(.75,'rgba(0,0,0,.45)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}
function steam(p){const k=cl((p-.5)/.1)*cl((.86-p)/.12);if(k<=0)return;for(let i=0;i<22;i++){const t=(rnd[i]+(p-.5)*(1.5+rnd[i+9]))%1,z=R[3]*(.16+.34*t+.12*rnd[i+3]),X=R[0]+R[2]*(S.cx+(rnd[i+14]-.5)*S.rx*3.4+.03*Math.sin(t*5+i)),Y=R[1]+R[3]*(S.cy+S.ry*1.1-t*S.ry*2.9);x.globalAlpha=k*(tall.matches?.34:.46)*Math.sin(t*Math.PI);x.drawImage(puff,X-z/2,Y-z/2,z,z)}x.globalAlpha=1}
let R;const put=i=>x.drawImage(i,R[0],R[1],R[2],R[3]);
function draw(p){
 const on=cl((p-.215)/.255),off=cl((p-.52)/.27),full=cl((p-.46)/.04),glow=cl((p-.79)/.05),k=p.toFixed(5)+cv.width+'x'+cv.height;if(k===last||!im.a)return;last=k;
 const s=Math.max(cv.width/S.w,cv.height/S.h),z=1+S.z*cam(p),w=S.w*s,h=S.h*s,X=(cv.width-w)*S.fx,Y=(cv.height-h)*S.fy,ox=X+w*S.zx,oy=Y+h*S.zy;R=[ox-(ox-X)*z,oy-(oy-Y)*z,w*z,h*z];
 put(im.a);const bw=S.ry*S.h*.5/7*3.1,ow=S.ry*S.h*.5/4*3;
 /* the towel leaves a thin streaky film at its edge, not a cut line */
 const pad=()=>{const q=S.off[Math.min(S.off.length-1,Math.floor(off*S.off.length))],r=ow*.95;if(off<1)bx.drawImage(soft,q[0]-r,q[1]-r,r*2,r*2)},wipe=()=>{bx.globalAlpha=.2;stroke(S.off,off,ow*1.5,12,2.6);bx.globalAlpha=.3;stroke(S.off,off,ow*1.25,14,1.8);bx.globalAlpha=1;stroke(S.off,off,ow,18,1);pad()};
 if(off>0&&im.c){matte(wipe);through(im.c,1)}
 if(on>0&&off<1&&im.b){matte(()=>{bx.globalAlpha=.3;stroke(S.on,on,bw*1.3,16,16);bx.globalAlpha=1;stroke(S.on,on,bw,26,16);if(full){bx.globalAlpha=full;bx.fillRect(0,0,buf.width,buf.height);bx.globalAlpha=1}bx.globalCompositeOperation='destination-out';wipe()});through(im.b,1,1)}
 if(glow>0&&im.c){x.globalAlpha=glow;put(im.c);x.globalAlpha=1}
 steam(p)}
let cur=0,req=0;
function paint(){req=0;const still=root.classList.contains('still'),r=film.getBoundingClientRect(),p=still||r.height<innerHeight*1.5?0:cl(-r.top/(r.height-innerHeight));
 if(r.bottom<-200)return;
 if(Math.abs(p-cur)>.25)cur=p;cur+=(p-cur)*.28;if(Math.abs(p-cur)<.0004)cur=p;else tick();
 draw(cur);const o=cl(1-(p-.03)/.06);open.style.opacity=o;open.style.visibility=o?'visible':'hidden';
 [[.1,.205],[.225,.49],[.56,.77],[.83,2]].forEach(([a,b],i)=>caps[i].classList.toggle('on',p>a&&p<b))}
function tick(){if(!req)req=requestAnimationFrame(paint)}
function size(){const d=Math.min(devicePixelRatio||1,2),s=Math.min(1,(tall.matches?1000:1920)/(cv.clientWidth*d));cv.width=Math.round(cv.clientWidth*d*s);cv.height=Math.round(cv.clientHeight*d*s);last='';tick()}
addEventListener('scroll',tick,{passive:true});addEventListener('resize',size);addEventListener('viewchange',size);tall.addEventListener('change',()=>{setup();size()});
setup();size();
})();
