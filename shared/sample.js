/* For the sample sites: contact buttons explain that this is a sample, and a display-settings menu. */
{
const root=document.documentElement,key=k=>'sample-'+k,get=k=>{try{return localStorage[key(k)]}catch{}},put=(k,v)=>{try{localStorage[key(k)]=v}catch{}};
const st=document.createElement('style');st.textContent=`
.smp-b{position:fixed;z-index:40;left:16px;bottom:16px;width:50px;height:50px;border-radius:50%;border:2px solid #fff;background:#1b1d1f;color:#fff;display:grid;place-items:center;cursor:pointer;padding:0}
.smp-d{border:0;border-radius:6px;padding:28px;width:min(500px,calc(100vw - 32px));max-height:86vh;margin:auto;background:#fff;color:#1b1d1f;font:400 17px/1.55 inherit;font-family:inherit;text-align:right}
.smp-d::backdrop{background:rgb(20 20 20/.65)}.smp-d h2{font-size:28px;font-weight:700;margin:0 0 12px;line-height:1.2}.smp-d p{margin:0 0 12px;font-size:17px;color:#1b1d1f}
.smp-d button{min-height:52px;padding:8px 14px;border:2px solid #1b1d1f;background:#fff;color:#1b1d1f;font:inherit;border-radius:4px;cursor:pointer}.smp-d [aria-pressed=true]{background:#1b1d1f;color:#fff}
.smp-o{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px}
.smp-b:focus-visible,.smp-d button:focus-visible{outline:3px solid #0a5bd3;outline-offset:3px;box-shadow:0 0 0 3px #fff}
.big main,.big footer{zoom:1.15}.ul a{text-decoration:underline!important}.still *{animation:none!important;transition:none!important;scroll-behavior:auto!important}`;document.head.append(st);
const dlg=(t,h)=>{const d=document.createElement('dialog');d.className='smp-d';d.setAttribute('aria-label',t);d.innerHTML=`<h2>${t}</h2>${h}<button type="button" class="smp-c">סגירה</button>`;d.querySelector('.smp-c').onclick=()=>d.close();document.body.append(d);return d};
const note=dlg('כאן פונים לעסק','<p>זה אתר לדוגמה של עסק בדיוני, אז הכפתור לא מחובר לאף אחד. באתר אמיתי הוא פותח הודעה כתובה לבעל העסק.</p>');
const set=dlg('הגדרות תצוגה','<div class="smp-o"><button type="button" data-o="big">טקסט גדול</button><button type="button" data-o="ul">קו מתחת לקישורים</button><button type="button" data-o="still">בלי תנועה</button><button type="button" data-o="stm">הצהרת נגישות</button></div>');
const stm=dlg('הצהרת נגישות','<p>הדף נבנה לפי תקן ישראלי 5568 ברמה AA. אפשר לעבור עליו במקלדת ובקורא מסך, להגדיל את הטקסט ולעצור את התנועה.</p><p>באתר אמיתי מופיעים כאן שם וטלפון של בעל העסק לפניות בנושא נגישות.</p>');
for(const b of set.querySelectorAll('[data-o]')){const k=b.dataset.o;if(k==='stm'){b.onclick=()=>{set.close();stm.showModal()};continue}
 const on=k==='still'?root.classList.contains('still'):!!get(k);root.classList.toggle(k,on);b.setAttribute('aria-pressed',on);
 b.onclick=()=>{const v=b.getAttribute('aria-pressed')!=='true';put(k,v?1:'0');if(k==='still')return location.reload();if(!v)put(k,'');root.classList.toggle(k,v);b.setAttribute('aria-pressed',v)}}
const b=document.createElement('button');b.className='smp-b';b.type='button';b.setAttribute('aria-label','הגדרות נגישות');b.innerHTML='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="4" r="1.6" fill="currentColor"/><path d="M5 8.5l7 1.3 7-1.3M12 10v5l-3.2 6M12 15l3.2 6"/></svg>';b.onclick=()=>set.showModal();document.body.append(b);
document.addEventListener('click',e=>{const t=e.target.closest('[data-demo]');if(t){e.preventDefault();note.showModal()}});
}
