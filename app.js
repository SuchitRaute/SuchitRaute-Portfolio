'use strict';
document.documentElement.classList.add('js');
const $ = (q,root=document)=>root.querySelector(q), $$=(q,root=document)=>[...root.querySelectorAll(q)];
const html=document.documentElement;
const prefMotion=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=prefMotion.matches;
try {if(localStorage.getItem('sr-motion')!==null)reduced=localStorage.getItem('sr-motion')==='true';html.dataset.theme=localStorage.getItem('sr-theme')||'dark'} catch {}
const themeBtn=$('#theme'),themeIcon=$('#themeIcon');
function setTheme(theme){html.dataset.theme=theme;themeIcon.textContent=theme==='dark'?'☼':'☾';themeBtn.setAttribute('aria-label','Switch to '+(theme==='dark'?'light':'dark')+' theme');try{localStorage.setItem('sr-theme',theme)}catch{};window.dispatchEvent(new CustomEvent('appearance'))}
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
$('#quickview').addEventListener('click',openSnapshot);$('#printProfile').addEventListener('click',()=>window.print());
function openCommand(){if(snapshot.open)snapshot.close();if(!command.open)command.showModal();search.value='';$$('#commandItems button').forEach(b=>b.hidden=false);search.focus()}
$('.cmd-trigger').addEventListener('click',openCommand);
$$('.close-dialog').forEach(btn=>btn.addEventListener('click',()=>btn.closest('dialog').close()));
[snapshot,command].forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(command.open)command.close();else openCommand()}});
search.addEventListener('input',()=>{const q=search.value.trim().toLowerCase();$$('#commandItems button').forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(q))});
search.addEventListener('keydown',e=>{if(e.key==='Enter'){const b=$$('#commandItems button').find(x=>!x.hidden);b?.click()}else if(e.key==='ArrowDown'){$$('#commandItems button').find(x=>!x.hidden)?.focus()}});
$$('#commandItems button').forEach(b=>b.addEventListener('click',()=>{command.close();const t=b.dataset.target;if(t)document.getElementById(t).scrollIntoView({behavior:reduced?'instant':'smooth'});if(b.dataset.action==='snapshot')openSnapshot();if(b.dataset.action==='theme')themeBtn.click()}));
$('#copyLink').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.origin+location.pathname);toast('Portfolio link copied')}catch{toast('Copy the address from your browser.')}});
const roles=['Aspiring AI/ML Engineer','Software Engineer in the Making','Building Intelligent Experiences'];
let roleIdx=0;setInterval(()=>{if(reduced||document.hidden)return;roleIdx=(roleIdx+1)%roles.length;$('#role').textContent=roles[roleIdx]},3800);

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
 function stopMotion(){paused=!paused;pauseButton.textContent=paused?'Resume motion':'Pause motion';pauseButton.setAttribute('aria-pressed',String(paused));invalidate()}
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
 const light=html.dataset.theme==='light',c=light?'#3c7b64':'#85dac1',a=light?'#698f2c':'#d9f27c',r=Math.min(w,h)*.315,cx=w*.48,cy=h*.46;
 const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,r*1.55);glow.addColorStop(0,rgba(c,.16));glow.addColorStop(.5,rgba(c,.06));glow.addColorStop(1,rgba(c,0));ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 ctx.strokeStyle=rgba(c,.15);ctx.lineWidth=1;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(cx,cy,r*(1.19+i*.12),r*(1.19+i*.12)*.77,-.48+i*.46,0,TAU);ctx.stroke()}
 const p=nodes.map(n=>project(n,rx,ry,r,cx,cy));
 for(const [i,j] of edges){const q=p[i],v=p[j],depth=(q.z+v.z)/2;ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(v.x,v.y);ctx.strokeStyle=rgba(c,Math.max(.06,.33-depth*.14));ctx.stroke()}
 p.map((q,i)=>({...q,i})).sort((u,v)=>v.z-u.z).forEach(q=>{const hot=q.i%13===0,alpha=Math.max(.22,.75-q.z*.4);ctx.fillStyle=rgba(hot?a:c,alpha);ctx.beginPath();ctx.arc(q.x,q.y,(hot?3.6:1.7)*q.f,0,TAU);ctx.fill();if(hot){ctx.beginPath();ctx.arc(q.x,q.y,6.5*q.f,0,TAU);ctx.strokeStyle=rgba(a,.2);ctx.stroke()}});
 ctx.font='11px "Courier New",monospace';ctx.textAlign='center';ctx.fillStyle=rgba(c,.8);const labels=[['DATA',-.88,-.85],['MODELS',.92,-.87],['SYSTEMS',-.98,.87]];for(const [txt,x,y] of labels){const lx=cx+x*r,ly=cy+y*r;ctx.fillText(txt,lx,ly);ctx.beginPath();ctx.moveTo(lx-12,ly+7);ctx.lineTo(lx+12,ly+7);ctx.strokeStyle=rgba(c,.45);ctx.stroke()}
 if(animate){for(let i=0;i<4;i++){const e=edges[(Math.floor(t/420)+i*17)%edges.length],f=(t%420)/420;const u=p[e[0]],v=p[e[1]];ctx.fillStyle=a;ctx.beginPath();ctx.arc(u.x+(v.x-u.x)*f,u.y+(v.y-u.y)*f,2.5,0,TAU);ctx.fill()}}
},$('#heroPause'));
const skillSet=[
 ['Python','languages'],['C++','languages'],['Java','languages'],['SQL','languages'],['DSA','fundamentals'],['OOP','fundamentals'],['DBMS','fundamentals'],['Algorithms','fundamentals'],['Next.js','engineering'],['TypeScript','engineering'],['JSP','engineering'],['Servlets','engineering'],['JDBC','engineering'],['GlassFish','engineering'],['Git','engineering'],['Derby','engineering'],['Machine Learning','learning'],['Data Analysis','learning'],['AI Security','learning'],['Cybersecurity','learning'],['3D Web','engineering']];
const skillColors={languages:'#c9f37a',fundamentals:'#6fc7ef',engineering:'#f4b381',learning:'#bb9df1'};
const skillColorsLight={languages:'#3a6b2a',fundamentals:'#176387',engineering:'#985124',learning:'#7546a8'};
const skillNodes=sphere(skillSet.length);let filterSkill='all';
const skillScene=makeScene($('#skillOrb'),(ctx,w,h,rx,ry)=>{
 const cx=w/2,cy=h/2,r=Math.min(w*.31,h*.32),light=html.dataset.theme==='light',colors=light?skillColorsLight:skillColors,ring=light?'#609082':'#94d6bd';
 ctx.lineWidth=1;ctx.strokeStyle=rgba(ring,.15);for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(cx,cy,r*1.18,r*.6,rx+i*Math.PI/3,0,TAU);ctx.stroke()}
 const pts=skillNodes.map((p,i)=>({...project(p,rx,ry,r,cx,cy),i})).sort((a,b)=>b.z-a.z);ctx.textAlign='center';ctx.textBaseline='middle';
 for(const p of pts){const [name,cat]=skillSet[p.i],selected=filterSkill==='all'||filterSkill===cat,alpha=selected?Math.max(.35,.88-p.z*.33):.13;const size=Math.max(11,(15-p.z*3)*p.f);ctx.font='600 '+size+'px Arial, sans-serif';const txtW=ctx.measureText(name).width+18,txtH=size+14;ctx.fillStyle=rgba(colors[cat],selected?.13:.04);ctx.strokeStyle=rgba(colors[cat],alpha*.65);ctx.beginPath();ctx.roundRect(p.x-txtW/2,p.y-txtH/2,txtW,txtH,7);ctx.fill();ctx.stroke();ctx.fillStyle=rgba(colors[cat],alpha);ctx.fillText(name,p.x,p.y+.5)}
},$('#skillPause'),{rx:-.14,ry:.6});
$$('.skill-category').forEach(b=>b.addEventListener('click',()=>{filterSkill=b.dataset.skill;$$('.skill-category').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))});skillScene?.invalidate()}));
$('#resetOrb').addEventListener('click',()=>skillScene?.reset());
$('#heroVisual').addEventListener('pointermove',e=>{if(reduced)return;const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--mx',(e.clientX-r.left)+'px');e.currentTarget.style.setProperty('--my',(e.clientY-r.top)+'px')});
