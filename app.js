'use strict';
document.documentElement.classList.add('js');
const $ = (q,root=document)=>root.querySelector(q), $$=(q,root=document)=>[...root.querySelectorAll(q)];
const html=document.documentElement;
const prefMotion=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=prefMotion.matches;
try {if(localStorage.getItem('sr-motion')!==null)reduced=localStorage.getItem('sr-motion')==='true';html.dataset.theme=localStorage.getItem('sr-theme-v3')||'dark'} catch {}
const themeBtn=$('#theme'),themeIcon=$('#themeIcon');
function setTheme(theme){html.dataset.theme=theme;themeIcon.textContent=theme==='dark'?'☼':'☾';themeBtn.setAttribute('aria-label','Switch to '+(theme==='dark'?'light':'dark')+' theme');try{localStorage.setItem('sr-theme-v3',theme)}catch{};window.dispatchEvent(new CustomEvent('appearance'))}
setTheme(html.dataset.theme);
themeBtn.addEventListener('click',()=>setTheme(html.dataset.theme==='dark'?'light':'dark'));
let toastTimer;
function toast(s){$('#toast').textContent=s;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2600)}
const motionBtn=$('#motionToggle');
function setMotion(value){reduced=value;html.classList.toggle('reduce-motion',value);motionBtn.textContent=value?'Enable motion':'Reduce motion';motionBtn.setAttribute('aria-pressed',String(value));try{localStorage.setItem('sr-motion',value)}catch{};window.dispatchEvent(new CustomEvent('motionchange'))}
setMotion(reduced);motionBtn.addEventListener('click',()=>setMotion(!reduced));
prefMotion.addEventListener('change',e=>setMotion(e.matches));
const nav=$('#navlinks'),menu=$('#menu');menu.addEventListener('click',()=>{let open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');menu.textContent=open?'×':'☰'});
$$('#navlinks a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');menu.textContent='☰'}));
let scrollBusy=false;const sections=$$('main section[id]');function scrollUpdate(){scrollBusy=false;const max=document.documentElement.scrollHeight-innerHeight;$('#progress').style.width=(max?scrollY/max*100:0)+'%';let current='';for(const s of sections){if(s.getBoundingClientRect().top<innerHeight*.45)current=s.id}$$('#navlinks a').forEach(a=>{a.classList.toggle('current',a.hash==='#'+current);if(a.hash==='#'+current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
window.addEventListener('scroll',()=>{if(!scrollBusy){scrollBusy=true;requestAnimationFrame(scrollUpdate)}},{passive:true});scrollUpdate();
if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');obs.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -25px 0px'});$$('.reveal').forEach(el=>obs.observe(el))}else $$('.reveal').forEach(el=>el.classList.add('visible'));
$$('.filter').forEach(btn=>btn.addEventListener('click',()=>{const f=btn.dataset.filter;$$('.filter').forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn))});$$('.project').forEach(p=>{p.hidden=f!=='all'&&!p.dataset.cat.split(' ').includes(f);if(!p.hidden)p.classList.add('visible')});scrollUpdate()}));
$$('.details-btn').forEach(btn=>btn.addEventListener('click',()=>{const d=document.getElementById(btn.getAttribute('aria-controls'));const open=d.hidden;d.hidden=!open;btn.setAttribute('aria-expanded',String(open));$('span',btn).textContent=open?'−':'+'}));
const snapshot=$('#snapshot'),command=$('#command'),search=$('#commandSearch');
function openSnapshot(){if(command.open)command.close();snapshot.showModal()}
$('#quickview')?.addEventListener('click',openSnapshot);$('#printProfile').addEventListener('click',()=>window.print());
function openCommand(){if(snapshot.open)snapshot.close();if(!command.open)command.showModal();search.value='';$$('#commandItems button').forEach(b=>b.hidden=false);search.focus()}
$('.cmd-trigger').addEventListener('click',openCommand);
$$('.close-dialog').forEach(btn=>btn.addEventListener('click',()=>btn.closest('dialog').close()));
[snapshot,command].forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(command.open)command.close();else openCommand()}});
search.addEventListener('input',()=>{const q=search.value.trim().toLowerCase();$$('#commandItems button').forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(q))});
search.addEventListener('keydown',e=>{if(e.key==='Enter'){const b=$$('#commandItems button').find(x=>!x.hidden);b?.click()}else if(e.key==='ArrowDown'){$$('#commandItems button').find(x=>!x.hidden)?.focus()}});
$$('#commandItems button').forEach(b=>b.addEventListener('click',()=>{command.close();const t=b.dataset.target;if(t)document.getElementById(t).scrollIntoView({behavior:reduced?'instant':'smooth'});if(b.dataset.action==='snapshot')openSnapshot();if(b.dataset.action==='theme')themeBtn.click()}));
$('#copyLink').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname);toast('Portfolio link copied')}catch{toast('Copy the address from your browser.')}});


const TAU=Math.PI*2, golden=Math.PI*(3-Math.sqrt(5));
function sphere(n,r=1){return Array.from({length:n},(_,i)=>{let y=1-(i/(n-1))*2,rr=Math.sqrt(1-y*y),a=golden*i;return{x:rr*Math.cos(a)*r,y:y*r,z:rr*Math.sin(a)*r}})}
function project(p,rx,ry,r,cx,cy){const co=Math.cos(ry),si=Math.sin(ry),x=p.x*co+p.z*si,z=p.z*co-p.x*si;const cos=Math.cos(rx),sin=Math.sin(rx),y=p.y*cos-z*sin,zz=p.y*sin+z*cos;const f=3.4/(3.4+zz);return{x:cx+x*r*f,y:cy+y*r*f,z:zz,f}}
function rgba(hex,a){let h=hex.replace('#','');return 'rgba('+parseInt(h.slice(0,2),16)+','+parseInt(h.slice(2,4),16)+','+parseInt(h.slice(4,6),16)+','+a+')'}
function makeScene(canvas,draw,pauseButton,initial={rx:-.12,ry:.25}) {
 const ctx=canvas.getContext('2d');if(!ctx)return;
 let w=0,h=0,rx=initial.rx,ry=initial.ry,frameId=0,visible=true,paused=false,dragging=false,px=0,py=0,last=0,dirty=true;
 function resize(){const rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;schedule()}
 function schedule(){if(!frameId&&visible&&!document.hidden)frameId=requestAnimationFrame(tick)}
 function tick(t){frameId=0;const dt=last?Math.min(38,t-last):16;last=t;let animate=!paused&&!reduced&&!dragging;if(animate){ry+=dt*.00019;rx=Math.max(-.7,Math.min(.7,rx+Math.sin(t*.0005)*dt*.000013));dirty=true}if(dirty&&w&&h){ctx.clearRect(0,0,w,h);draw(ctx,w,h,rx,ry,t,animate);dirty=false}if(animate)schedule()}
 function invalidate(){dirty=true;schedule()}
 function stopMotion(){paused=!paused;pauseButton.textContent=paused?'Resume rotation':'Pause rotation';pauseButton.setAttribute('aria-pressed',String(paused));invalidate()}
 pauseButton.addEventListener('click',stopMotion);
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;dragging=true;px=e.clientX;py=e.clientY;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!dragging)return;ry+=(e.clientX-px)*.009;rx+=(e.clientY-py)*.009;px=e.clientX;py=e.clientY;invalidate()});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{dragging=false;schedule()});
 let tx=0,ty=0;canvas.addEventListener('touchstart',e=>{if(e.touches.length===1){tx=e.touches[0].clientX;ty=e.touches[0].clientY}},{passive:true});canvas.addEventListener('touchmove',e=>{if(e.touches.length===1){const x=e.touches[0].clientX,y=e.touches[0].clientY;if(Math.abs(x-tx)>Math.abs(y-ty)){ry+=(x-tx)*.012;invalidate()}tx=x;ty=y}},{passive:true});
 canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')ry-=.18;if(e.key==='ArrowRight')ry+=.18;if(e.key==='ArrowUp')rx-=.18;if(e.key==='ArrowDown')rx+=.18;invalidate()}});
 new ResizeObserver(resize).observe(canvas);new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){last=0;invalidate()}else if(frameId){cancelAnimationFrame(frameId);frameId=0}},{rootMargin:'80px'}).observe(canvas);
 window.addEventListener('appearance',invalidate);window.addEventListener('motionchange',invalidate);document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)invalidate()});
 return{invalidate,reset(){rx=initial.rx;ry=initial.ry;invalidate()}}
}
const nodes=sphere(122);const edges=[];for(let i=0;i<nodes.length;i++){const closest=[];for(let j=i+1;j<nodes.length;j++){const a=nodes[i],b=nodes[j],dist=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);if(dist<.42)closest.push([j,dist])}for(const [j] of closest.sort((a,b)=>a[1]-b[1]).slice(0,4))edges.push([i,j])}
const heroScene=makeScene($('#neural'),(ctx,w,h,rx,ry,t,animate)=>{
 const light=html.dataset.theme==='light',c=light?'#406ed7':'#8eb0ff',a=light?'#de7750':'#ffc199',r=Math.min(w,h)*.335,cx=w*.37,cy=h*.46;
 const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,r*1.55);glow.addColorStop(0,rgba(c,.16));glow.addColorStop(.5,rgba(c,.06));glow.addColorStop(1,rgba(c,0));ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 ctx.strokeStyle=rgba(c,.15);ctx.lineWidth=1;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(cx,cy,r*(1.19+i*.12),r*(1.19+i*.12)*.77,-.48+i*.46,0,TAU);ctx.stroke()}
 const p=nodes.map(n=>project(n,rx,ry,r,cx,cy));
 for(const [i,j] of edges){const q=p[i],v=p[j],depth=(q.z+v.z)/2;ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(v.x,v.y);ctx.strokeStyle=rgba(c,Math.max(.06,.33-depth*.14));ctx.stroke()}
 p.map((q,i)=>({...q,i})).sort((u,v)=>v.z-u.z).forEach(q=>{const hot=q.i%13===0,alpha=Math.max(.22,.75-q.z*.4);ctx.fillStyle=rgba(hot?a:c,alpha);ctx.beginPath();ctx.arc(q.x,q.y,(hot?3.6:1.7)*q.f,0,TAU);ctx.fill();if(hot){ctx.beginPath();ctx.arc(q.x,q.y,6.5*q.f,0,TAU);ctx.strokeStyle=rgba(a,.2);ctx.stroke()}});
 ctx.font='11px "Courier New",monospace';ctx.textAlign='center';ctx.fillStyle=rgba(c,.8);const labels=[['DATA',-.88,-.85],['MODELS',.92,-.87],['SYSTEMS',-.98,.87]];for(const [txt,x,y] of labels){const lx=cx+x*r,ly=cy+y*r;ctx.fillText(txt,lx,ly);ctx.beginPath();ctx.moveTo(lx-12,ly+7);ctx.lineTo(lx+12,ly+7);ctx.strokeStyle=rgba(c,.45);ctx.stroke()}
 if(animate){for(let i=0;i<4;i++){const e=edges[(Math.floor(t/420)+i*17)%edges.length],f=(t%420)/420;const u=p[e[0]],v=p[e[1]];ctx.fillStyle=a;ctx.beginPath();ctx.arc(u.x+(v.x-u.x)*f,u.y+(v.y-u.y)*f,2.5,0,TAU);ctx.fill()}}
},$('#heroPause'));
const skillSet=[
 ['Python','languages'],['DSA','fundamentals'],['Machine Learning','learning'],['Linux','security'],['Next.js','engineering'],['C++','languages'],['OOP','fundamentals'],['Data Analysis','learning'],['Networking','security'],['React','engineering'],['Java','languages'],['DBMS','fundamentals'],['AI Security','learning'],['TryHackMe','security'],['TypeScript','engineering'],['SQL','languages'],['Algorithms','fundamentals'],['CCST','security'],['PostgreSQL','engineering'],['C','languages'],['Threat Detection','security'],['MongoDB','engineering'],['JavaScript','languages'],['Git','engineering'],['Prisma','engineering'],['Java Web','engineering']];
const skillColors={languages:'#90aaff',fundamentals:'#c2a2f0',engineering:'#ffb58b',learning:'#8bd9f1',security:'#f6a0b4'};
const skillColorsLight={languages:'#3259d5',fundamentals:'#7544ac',engineering:'#b65c37',learning:'#00799d',security:'#b43f68'};
let filterSkill='all';
const skillScene=makeScene($('#skillOrb'),(ctx,w,h,rx,ry)=>{
 const cx=w/2,cy=h/2,r=Math.min(w*.335,h*.325),light=html.dataset.theme==='light',colors=light?skillColorsLight:skillColors,ring=light?'#567fce':'#8ba9f3',items=filterSkill==='all'?skillSet:skillSet.filter(x=>x[1]===filterSkill),points=sphere(items.length);
 ctx.lineWidth=1;ctx.strokeStyle=rgba(ring,.19);for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(cx,cy,r*1.23,r*.68,rx+i*Math.PI/3,0,TAU);ctx.stroke()}
 const pts=points.map((p,i)=>({...project(p,rx,ry,r,cx,cy),i})).sort((a,b)=>b.z-a.z);ctx.textAlign='center';ctx.textBaseline='middle';
 for(const p of pts){const [name,cat]=items[p.i];if(filterSkill==='all'&&p.z>.33){ctx.fillStyle=rgba(colors[cat],.25);ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,TAU);ctx.fill();continue} const alpha=Math.max(.48,.9-p.z*.3),size=Math.max(12,(15-p.z*2.3)*p.f);ctx.font='650 '+size+'px system-ui, sans-serif';const tw=ctx.measureText(name).width+18,th=size+13;ctx.fillStyle=rgba(colors[cat],.09);ctx.strokeStyle=rgba(colors[cat],alpha*.45);ctx.beginPath();ctx.roundRect(p.x-tw/2,p.y-th/2,tw,th,7);ctx.fill();ctx.stroke();ctx.fillStyle=rgba(colors[cat],alpha);ctx.fillText(name,p.x,p.y+.5)}
},$('#skillPause'),{rx:-.14,ry:.6});
$$('.skill-category').forEach(b=>b.addEventListener('click',()=>{filterSkill=b.dataset.skill;$$('.skill-category').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))});skillScene?.invalidate()}));
$('#resetOrb').addEventListener('click',()=>skillScene?.reset());
$('#heroVisual').addEventListener('pointermove',e=>{if(reduced)return;const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--mx',(e.clientX-r.left)+'px');e.currentTarget.style.setProperty('--my',(e.clientY-r.top)+'px')});

// Credential gallery: filter, keyboard navigation and viewing original image.
const certDialog=$('#certificateDialog'),certCards=$$('.cert-card');
let certIndex=0,certFilter='all',certVisible=certCards.map((_,i)=>i);
function renderCert(){
 const item=certCards[certIndex],image=$('img',item),title=$('h3',item).textContent,meta=$('.cert-copy p',item).textContent;
 $('#certTitle').textContent=title;$('#certMeta').textContent=meta;$('#certFullImage').src=image.getAttribute('src');$('#certFullImage').alt=image.alt;
 $('#certPosition').textContent=(certVisible.indexOf(certIndex)+1)+' / '+certVisible.length;
 $('#certPrevious').disabled=certVisible.length<2;$('#certNext').disabled=certVisible.length<2;
}
function stepCert(direction){let i=certVisible.indexOf(certIndex);certIndex=certVisible[(i+direction+certVisible.length)%certVisible.length];renderCert()}
$$('.cert-open').forEach(btn=>btn.addEventListener('click',()=>{certIndex=Number(btn.dataset.cert);renderCert();certDialog.showModal()}));
$$('.cert-filter').forEach(btn=>btn.addEventListener('click',()=>{certFilter=btn.dataset.certFilter;$$('.cert-filter').forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn))});certVisible=[];certCards.forEach((c,i)=>{c.hidden=certFilter!=='all'&&c.dataset.certCategory!==certFilter;if(!c.hidden){c.classList.add('visible');certVisible.push(i)}})}));
$('#certPrevious').addEventListener('click',()=>stepCert(-1));$('#certNext').addEventListener('click',()=>stepCert(1));
certDialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();stepCert(-1)} if(e.key==='ArrowRight'){e.preventDefault();stepCert(1)}});
certDialog.addEventListener('click',e=>{if(e.target!==certDialog)return;const r=certDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)certDialog.close()});

// A full-screen, dependency-free perspective landscape. Scroll changes the
// camera position; the pointer moves the horizon and ripples the mesh.
(() => {
 const canvas=$('#terrain'),ctx=canvas?.getContext('2d',{alpha:true});if(!ctx)return;
 let w=0,h=0,dpr=1,raf=0,paused=false,last=0,elapsed=0,dirty=true;
 let x=.62,y=.55,mx=x,my=y,scroll=0,goalScroll=0;
 const control=$('#terrainPause'),cols=49,rows=34;
 let scene='terrain';
 const sceneNames={terrain:'Digital Terrain',aurora:'Aurora Flow',galaxy:'Cosmic Spiral',circuit:'Cyber Circuit',particles:'Particle Constellation'};
 try {const saved=localStorage.getItem('sr-background-v1');if(sceneNames[saved])scene=saved}catch{}
 const picker=$('#backgroundOptions'),toggle=$('#backgroundToggle');
 document.body.append(picker);
 function setPicker(open){picker.hidden=!open;toggle.setAttribute('aria-expanded',String(open))}
 toggle.addEventListener('click',()=>setPicker(picker.hidden));
 $('#backgroundClose').addEventListener('click',()=>{setPicker(false);toggle.focus()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!picker.hidden){setPicker(false);toggle.focus()}});
 document.addEventListener('pointerdown',e=>{if(!picker.hidden&&!picker.contains(e.target)&&!toggle.contains(e.target))setPicker(false)});
 function chooseScene(name){if(!sceneNames[name])return;scene=name;html.dataset.background=name;$('#backgroundCurrent').textContent=sceneNames[name];$$('.background-option').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bg===name)));try{localStorage.setItem('sr-background-v1',name)}catch{};invalidate()}
 $$('.background-option').forEach(b=>b.addEventListener('click',()=>chooseScene(b.dataset.bg)));
 const points=Array.from({length:rows},()=>Array.from({length:cols},()=>({x:0,y:0})));
 let seed=149;
 function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 const stars=Array.from({length:100},()=>({x:rand(),y:rand()*.9,r:.5+rand()*1.5,p:rand()*TAU,drift:rand()*.13}));
 function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(render)}
 function invalidate(){dirty=true;schedule()}
 function resize(){w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,1.7);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);invalidate()}
 function drawTerrain(t){
   ctx.clearRect(0,0,w,h);
   const light=html.dataset.theme==='light',motion=!paused&&!reduced,aspect=w/Math.max(1,h);
   const horizon=h*(.36+Math.sin(scroll*.00035)*.055)+(y-.5)*28;
   const focal=Math.min(w*.46,h*.72),center=w*.60+(x-.5)*w*.075;
   const teal=light?'56,101,204':'87,214,255',violet=light?'119,73,184':'165,112,255';
   const glow=ctx.createRadialGradient(w*.71,horizon,0,w*.71,horizon,Math.max(w,h)*.53);
   glow.addColorStop(0,light?'rgba(112,156,237,.20)':'rgba(55,95,205,.28)');
   glow.addColorStop(.43,light?'rgba(157,146,245,.1)':'rgba(77,51,161,.14)');glow.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
   // Sparse luminous nodes above the terrain.
   for(const s of stars){
     const sx=(s.x*w+(x-.5)*20+scroll*s.drift)%w,sy=(s.y*h+(y-.5)*12+scroll*.012)%h;
     const pulse=motion?.44+.30*Math.sin(t*.85+s.p):.52;
     ctx.fillStyle='rgba('+teal+','+(pulse*(s.r>1.6?.85:.5))+')';
     ctx.beginPath();ctx.arc(sx,sy,s.r,0,TAU);ctx.fill();
     if(s.r>1.85){ctx.strokeStyle='rgba('+violet+',0.20)';ctx.beginPath();ctx.arc(sx,sy,4.5,0,TAU);ctx.stroke()}
   }
   // World-space wave grid. The mesh wraps toward the horizon instead of
   // being a flat pattern, and changes shape as the visitor scrolls.
   const travel=scroll*.13;
   for(let r=0;r<rows;r++){
     const z=90+r*63,scale=focal/(z+285);
     for(let c=0;c<cols;c++){
       const wx=(c-(cols-1)/2)*83*(aspect<.8?.92:1);
       const phase=z+travel;
       const hills=66*Math.sin(wx*.006+phase*.005-t*.55)+52*Math.sin(phase*.011-wx*.004+t*.65)+34*Math.cos(wx*.012+phase*.005-t*.33);
       const px=center+wx*scale,base=horizon+scale*h*.65;
       const distance=Math.hypot(px-x*w,base-y*h);
       const ripple=motion?36*Math.sin(distance*.025-t*1.7)*Math.exp(-distance/180):0;
       const ridge= Math.exp(-Math.pow((wx-360)/610,2))*(92+43*Math.sin(phase*.004+t*.23));
       points[r][c].x=px;
       points[r][c].y=base-(hills+ridge+ripple)*scale;
     }
   }
   ctx.lineWidth=.78;
   for(let r=rows-1;r>=0;r--){
     const p=points[r],fade=Math.pow(1-r/(rows+4),.65),a=(light?.34:.65)*fade;
     ctx.strokeStyle='rgba('+teal+','+a+')';ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);for(let c=1;c<cols;c++)ctx.lineTo(p[c].x,p[c].y);ctx.stroke();
   }
   const grad=ctx.createLinearGradient(0,horizon-60,0,h);
     grad.addColorStop(0,'rgba('+violet+',0)');grad.addColorStop(.34,'rgba('+violet+','+(light?.17:.32)+')');grad.addColorStop(1,'rgba('+teal+','+(light?.48:.8)+')');
   for(let c=0;c<cols;c++){
     ctx.strokeStyle=grad;ctx.beginPath();ctx.moveTo(points[rows-1][c].x,points[rows-1][c].y);for(let r=rows-2;r>=0;r--)ctx.lineTo(points[r][c].x,points[r][c].y);ctx.stroke();
   }
   // Traveling data points along the ridges; capped workload, no assets.
   for(let i=0;i<28;i++){
     const r=Math.floor((i*7+elapsed*.00065)%rows),c=(i*13+5)%cols,p=points[r][c],a=1-r/rows;
     ctx.fillStyle='rgba('+teal+','+(.25+.65*a)+')';ctx.beginPath();ctx.arc(p.x,p.y,1.1+1.65*a,0,TAU);ctx.fill();
     if(i%5===0){ctx.strokeStyle='rgba('+violet+',.2)';ctx.beginPath();ctx.arc(p.x,p.y,5+2*a,0,TAU);ctx.stroke()}
   }
 }
 
 // Distinct original scenes, sharing the same motion and theme controls.
 const galaxy=Array.from({length:480},(_,i)=>{const r=Math.sqrt(rand());return{r,angle:rand()*TAU,arm:i%3,scatter:(rand()-.5)*.50,size:.5+rand()*1.5,twinkle:rand()*TAU}});
 const network=Array.from({length:95},()=>({x:rand(),y:rand(),angle:rand()*TAU,speed:5+rand()*11,r:.8+rand()*1.7}));
 const traces=Array.from({length:46},(_,i)=>({x:rand(),y:rand(),dir:i%2?1:-1,len:.12+rand()*.18,turn:.045+rand()*.12,p:rand(),color:i%4}));
 function drawAurora(t,light){
   const colors=light?['76,96,218','144,88,200','26,170,208']:['73,100,255','166,87,255','29,221,246'];
   const cx=w*.7+(x-.5)*w*.1,cy=h*.47+(y-.5)*h*.07;
   const halo=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*.58);halo.addColorStop(0,'rgba('+colors[1]+',.22)');halo.addColorStop(1,'rgba('+colors[0]+',0)');ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
   ctx.globalCompositeOperation=light?'source-over':'screen';
   for(let k=0;k<6;k++){
     const base=h*(.25+k*.095)+(y-.5)*h*.07,amp=h*(.10+k*.012),phase=t*.33+k*.77+scroll*.0006;
     const g=ctx.createLinearGradient(0,base-amp,0,base+amp*2.1);
     const c=colors[k%3];g.addColorStop(0,'rgba('+c+',0)');g.addColorStop(.35,'rgba('+c+','+(light?.20:.24)+')');g.addColorStop(.53,'rgba('+c+','+(light?.35:.48)+')');g.addColorStop(1,'rgba('+c+',0)');
     ctx.beginPath();for(let i=0;i<=75;i++){const u=i/75,px=u*w,py=base+Math.sin(u*4.4+phase)*amp+Math.cos(u*9-phase*.7)*amp*.35+(x-.5)*(u-.45)*95; if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)}
     for(let i=75;i>=0;i--){const u=i/75,px=u*w,py=base+Math.sin(u*4.4+phase)*amp+Math.cos(u*9-phase*.7)*amp*.35+(x-.5)*(u-.45)*95+h*(.065+k*.009);ctx.lineTo(px,py)}
     ctx.closePath();ctx.fillStyle=g;ctx.fill();
     ctx.beginPath();for(let i=0;i<=75;i++){const u=i/75,px=u*w,py=base+Math.sin(u*4.4+phase)*amp+Math.cos(u*9-phase*.7)*amp*.35+(x-.5)*(u-.45)*95+h*.035;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)}ctx.strokeStyle='rgba('+c+','+(light?.20:.43)+')';ctx.lineWidth=1.25;ctx.stroke();
   }
   ctx.globalCompositeOperation='source-over';
   for(const s of stars){ctx.fillStyle='rgba('+colors[2]+','+(.17+.16*Math.sin(s.p+t))+')';ctx.beginPath();ctx.arc(s.x*w,s.y*h,s.r,0,TAU);ctx.fill()}
 }
 function drawGalaxy(t,light){
   const c=light?'77,103,211':'132,163,255',v=light?'146,89,177':'214,130,255';
   const cx=w*.74+(x-.5)*w*.1,cy=h*.43+(y-.5)*h*.08,rad=Math.min(w*.46,h*.74);
   const g=ctx.createRadialGradient(cx,cy,0,cx,cy,rad);g.addColorStop(0,'rgba('+v+',.37)');g.addColorStop(.2,'rgba('+c+',.21)');g.addColorStop(.75,'rgba('+v+',.06)');g.addColorStop(1,'rgba('+v+',0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   const tilt=-.32+Math.sin(scroll*.00043)*.18,cos=Math.cos(tilt),sin=Math.sin(tilt);
   for(const s of galaxy){const a=s.arm*TAU/3+s.r*5.6+s.scatter+t*.10+scroll*.00022,rr=s.r*rad,xx=Math.cos(a)*rr,yy=Math.sin(a)*rr*.52;const px=cx+xx*cos-yy*sin,py=cy+xx*sin+yy*cos;ctx.fillStyle='rgba('+(s.arm===1?v:c)+','+(.24+.58*(1-s.r*.6)+.1*Math.sin(s.twinkle+t)) +')';ctx.beginPath();ctx.arc(px,py,s.size*(1.1-s.r*.3),0,TAU);ctx.fill()}
   for(const s of stars){ctx.fillStyle='rgba('+c+','+(.28+.20*Math.sin(t*.6+s.p))+')';ctx.beginPath();ctx.arc(s.x*w,s.y*h,s.r*.83,0,TAU);ctx.fill()}
   ctx.strokeStyle='rgba('+v+',.18)';ctx.lineWidth=.9;for(let k=1;k<=4;k++){ctx.beginPath();ctx.ellipse(cx,cy,rad*k*.20,rad*k*.1,tilt,0,TAU);ctx.stroke()}
 }
 function drawCircuit(t,light){
   const colors=light?['45,93,194','133,65,173']:['63,210,255','165,105,254'],shift=(x-.5)*25;
   ctx.lineWidth=1;
   for(const n of traces){
     const px=n.x*w+shift,py=(n.y*h+scroll*.04)%h;
     const vx=n.dir*n.len*w,vy=n.turn*h*(n.color%2===0?1:-1);
     const c=colors[n.color%2],route=[[px,py],[px+vx*.35,py],[px+vx*.35,py+vy],[px+vx,py+vy],[px+vx,py+vy+h*.045]];
     ctx.strokeStyle='rgba('+c+','+(light?.28:.34)+')';ctx.beginPath();route.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.stroke();
     const p=((n.p+t*.18+scroll*.00018)%1)*4,idx=Math.min(Math.floor(p),3),q=p-idx,r=route[idx],s=route[idx+1],xx=r[0]+(s[0]-r[0])*q,yy=r[1]+(s[1]-r[1])*q;
     ctx.fillStyle='rgba('+c+',.9)';ctx.beginPath();ctx.arc(xx,yy,2.4,0,TAU);ctx.fill();
     ctx.strokeStyle='rgba('+c+',.52)';ctx.strokeRect(px-3,py-3,6,6);ctx.strokeRect(route[4][0]-3,route[4][1]-3,6,6);
   }
   const g=ctx.createRadialGradient(x*w,y*h,0,x*w,y*h,180);g.addColorStop(0,'rgba('+colors[0]+',.13)');g.addColorStop(1,'rgba('+colors[0]+',0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 }
 function drawParticles(t,light){
   const c=light?'49,83,193':'107,207,255',v=light?'134,69,177':'204,138,255';
   const threshold=Math.min(180,w*.16),px=x*w,py=y*h;
   const pts=network.map((n,i)=>{let xx=n.x*w+Math.sin(n.angle+t*.24)*n.speed*2,yy=(n.y*h+Math.cos(n.angle+t*.21)*n.speed*2+scroll*.016)%h;const d=Math.hypot(xx-px,yy-py);if(d<230){const f=(1-d/230)*.16;xx+=(px-xx)*f;yy+=(py-yy)*f}return{x:xx,y:yy,r:n.r,i}});
   ctx.lineWidth=.7;for(let i=0;i<pts.length;i++){const a=pts[i];for(let j=i+1;j<pts.length;j++){const b=pts[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<threshold){ctx.strokeStyle='rgba('+c+','+(.07+.40*(1-d/threshold))+')';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}}
   for(const a of pts){ctx.fillStyle='rgba('+(a.i%7===0?v:c)+',.75)';ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,TAU);ctx.fill();const d=Math.hypot(a.x-px,a.y-py);if(d<210){ctx.strokeStyle='rgba('+v+','+(.4*(1-d/210))+')';ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(a.x,a.y);ctx.stroke()}}
   const g=ctx.createRadialGradient(px,py,0,px,py,170);g.addColorStop(0,'rgba('+v+',.16)');g.addColorStop(1,'rgba('+v+',0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 }
 function draw(t){
   if(scene==='terrain')return drawTerrain(t);
   ctx.clearRect(0,0,w,h);const light=html.dataset.theme==='light';
   if(scene==='aurora')drawAurora(t,light);else if(scene==='galaxy')drawGalaxy(t,light);else if(scene==='circuit')drawCircuit(t,light);else drawParticles(t,light);
 }
 function render(now){raf=0;const moving=!paused&&!reduced;const dt=last?Math.min(now-last,45):16;last=now;
   if(moving){elapsed+=dt;x+=(mx-x)*.075;y+=(my-y)*.075;scroll+=(goalScroll-scroll)*.08;dirty=true}
   else if(dirty){scroll=goalScroll;x=.62;y=.55}
   if(dirty){draw(elapsed*.001);dirty=false}if(moving)schedule();
 }
 window.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||paused||reduced)return;mx=e.clientX/Math.max(1,w);my=e.clientY/Math.max(1,h)},{passive:true});
 window.addEventListener('scroll',()=>{goalScroll=scrollY;invalidate()},{passive:true});
 window.addEventListener('resize',resize,{passive:true});
 window.addEventListener('appearance',invalidate);
 window.addEventListener('motionchange',()=>{last=0;invalidate()});
 document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0}else invalidate()});
 control.addEventListener('click',()=>{paused=!paused;control.textContent=paused?'Resume background':'Pause background';control.setAttribute('aria-pressed',String(paused));last=0;invalidate()});
 resize();chooseScene(scene);
})();
