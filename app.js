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
const snapshot=$('#snapshot'),command=$('#command'),search=$('#commandSearch');
function openSnapshot(){if(command.open)command.close();snapshot.showModal()}
$('#printProfile').addEventListener('click',()=>window.print());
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
 pauseButton?.addEventListener('click',stopMotion);
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;dragging=true;px=e.clientX;py=e.clientY;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!dragging)return;ry+=(e.clientX-px)*.009;rx+=(e.clientY-py)*.009;px=e.clientX;py=e.clientY;invalidate()});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{dragging=false;schedule()});
 let tx=0,ty=0;canvas.addEventListener('touchstart',e=>{if(e.touches.length===1){tx=e.touches[0].clientX;ty=e.touches[0].clientY}},{passive:true});canvas.addEventListener('touchmove',e=>{if(e.touches.length===1){const x=e.touches[0].clientX,y=e.touches[0].clientY;if(Math.abs(x-tx)>Math.abs(y-ty)){ry+=(x-tx)*.012;invalidate()}tx=x;ty=y}},{passive:true});
 canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')ry-=.18;if(e.key==='ArrowRight')ry+=.18;if(e.key==='ArrowUp')rx-=.18;if(e.key==='ArrowDown')rx+=.18;invalidate()}});
 new ResizeObserver(resize).observe(canvas);new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){last=0;invalidate()}else if(frameId){cancelAnimationFrame(frameId);frameId=0}},{rootMargin:'80px'}).observe(canvas);
 window.addEventListener('appearance',invalidate);window.addEventListener('motionchange',invalidate);document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)invalidate()});
 return{invalidate,setPaused(value){paused=value;invalidate()},reset(){rx=initial.rx;ry=initial.ry;invalidate()}}
}
const nodes=sphere(122);const edges=[];for(let i=0;i<nodes.length;i++){const closest=[];for(let j=i+1;j<nodes.length;j++){const a=nodes[i],b=nodes[j],dist=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);if(dist<.42)closest.push([j,dist])}for(const [j] of closest.sort((a,b)=>a[1]-b[1]).slice(0,4))edges.push([i,j])}
const heroScene=makeScene($('#neural'),(ctx,w,h,rx,ry,t,animate)=>{
 const light=html.dataset.theme==='light',c=light?'#406ed7':'#8eb0ff',a=light?'#de7750':'#ffc199',r=Math.min(w,h)*.34,cx=w*.53,cy=h*.53;
 const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,r*1.55);glow.addColorStop(0,rgba(c,.16));glow.addColorStop(.5,rgba(c,.06));glow.addColorStop(1,rgba(c,0));ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
 ctx.strokeStyle=rgba(c,.15);ctx.lineWidth=1;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(cx,cy,r*(1.19+i*.12),r*(1.19+i*.12)*.77,-.48+i*.46,0,TAU);ctx.stroke()}
 const p=nodes.map(n=>project(n,rx,ry,r,cx,cy));
 for(const [i,j] of edges){const q=p[i],v=p[j],depth=(q.z+v.z)/2;ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(v.x,v.y);ctx.strokeStyle=rgba(c,Math.max(.06,.33-depth*.14));ctx.stroke()}
 p.map((q,i)=>({...q,i})).sort((u,v)=>v.z-u.z).forEach(q=>{const hot=q.i%13===0,alpha=Math.max(.22,.75-q.z*.4);ctx.fillStyle=rgba(hot?a:c,alpha);ctx.beginPath();ctx.arc(q.x,q.y,(hot?3.6:1.7)*q.f,0,TAU);ctx.fill();if(hot){ctx.beginPath();ctx.arc(q.x,q.y,6.5*q.f,0,TAU);ctx.strokeStyle=rgba(a,.2);ctx.stroke()}});

 if(animate){for(let i=0;i<4;i++){const e=edges[(Math.floor(t/420)+i*17)%edges.length],f=(t%420)/420;const u=p[e[0]],v=p[e[1]];ctx.fillStyle=a;ctx.beginPath();ctx.arc(u.x+(v.x-u.x)*f,u.y+(v.y-u.y)*f,2.5,0,TAU);ctx.fill()}}
});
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

// Cosmic Spiral. A cached disc holds the distant stars and interstellar dust.
// Only the nearby points and their glints need individual updates each frame.
(() => {
  const canvas = $('#cosmicSpiral');
  const button = $('#galaxyPause');
  const ctx = canvas.getContext('2d');
  if (!ctx) { button.hidden = true; return; }

  const disc = document.createElement('canvas');
  const dust = disc.getContext('2d');
  if (!dust) { button.hidden = true; return; }
  let w, h, ratio, radius, light, frame = 0, last = 0, seconds = 0;
  let px = 0, py = 0, targetX = 0, targetY = 0, camera = 0;
  let paused = false;
  function randomStream(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const random = randomStream(701);
  const sky = Array.from({length: 430}, () => ({
    u:random(), v:random(), z:random(), p:random()*TAU, speed:.4+random()*.8
  }));
  const nearby = Array.from({length: 122}, (_, i) => {
    const r = .07 + .86*Math.sqrt(random());
    return {r, a:angle(r, i%3)+(random()-.5)*.64, z:random()-.5,
      p:random()*TAU, size:.5+random()**4*1.45};
  });

  function angle(r, arm) {
    return .62 + arm*TAU/3 + 5.95*Math.pow(r,.82);
  }
  // Small radial brushes keep the arms soft even as the plane tips.
  function brush(rgb) {
    const spot=document.createElement('canvas');
    spot.width=spot.height=96;
    const c=spot.getContext('2d');
    const g=c.createRadialGradient(48,48,0,48,48,48);
    for (const [stop,a] of [[0,1],[.18,.68],[.46,.24],[.74,.055],[1,0]])
      g.addColorStop(stop,'rgba('+rgb+','+a+')');
    c.fillStyle=g;
    c.fillRect(0,0,96,96);
    return spot;
  }
  const blue=brush('70,116,255'), violet=brush('141,84,250');
  const pink=brush('240,124,215'), ice=brush('95,213,255');
  const warm=brush('255,211,169'), white=brush('245,242,255');
  const ink=brush('43,54,157');
  function stamp(c, image, x, y, size, alpha) {
    c.globalAlpha=alpha;
    c.drawImage(image,x-size,y-size,size*2,size*2);
  }
  function paintDisc() {
    const size=Math.max(600,Math.min(1800,Math.ceil(radius*ratio*2)));
    if (size===disc.width && disc.height===size) return;
    disc.width=disc.height=size;
    const n=size/2, rand=randomStream(914);
    const normal=()=>rand()+rand()+rand()+rand()-2;
    const clouds=[violet,blue,pink], knots=[blue,ice,violet];
    dust.setTransform(n,0,0,n,n,n);
    dust.globalCompositeOperation='lighter';
    stamp(dust,blue,0,0,.98,.23);
    stamp(dust,violet,0,0,.60,.24);
    for(let arm=0;arm<3;arm++){
      for(let i=0;i<500;i++){
        const r=.04+rand()*.92, a=angle(r,arm)+normal()*.17;
        const x=r*Math.cos(a),y=r*Math.sin(a),fade=(1-r)**1.1*Math.min(1,(r/.34)**1.7);
        stamp(dust,clouds[arm],x,y,.035+rand()*.19,.032*fade);
        stamp(dust,knots[arm],x,y,.015+rand()*.08,.072*fade);
      }
    }
    // Offset clouds give each arm a darker inner lane.
    dust.globalCompositeOperation='source-over';
    for(let i=0;i<720;i++){
      const r=.13+rand()*.7, a=angle(r,i%3)-.23+normal()*.085;
      stamp(dust,ink,r*Math.cos(a),r*Math.sin(a),.025+rand()*.066,.24*(1-r));
    }
    const palette=['#dddcff','#9faaff','#eccef9','#85dfff','#f5efff'];
    dust.globalCompositeOperation='lighter';
    for(let i=0;i<25000;i++){
      const r=.045+Math.sqrt(rand())*.91;
      const a=angle(r,i%3)+normal()*(i%4===0?.66:.19);
      const d=r+normal()*.022, x=d*Math.cos(a), y=d*Math.sin(a);
      const scale=rand()**5;
      const s=(.0007+scale*.0028);
      const intensity=Math.min(1,(1-r)*2,r/.28);
      if(scale>.86)stamp(dust,knots[i%3],x,y,s*6,.26*intensity);
      dust.globalAlpha=(.2+rand()*.78)*intensity;
      dust.fillStyle=palette[i%palette.length];
      dust.fillRect(x,y,s,s);
    }
    stamp(dust,pink,0,0,.31,.31);
    stamp(dust,warm,0,0,.14,.45);
    stamp(dust,white,0,0,.055,.78);
    dust.globalAlpha=1;
  }

  function resize() {
    w=canvas.clientWidth; h=canvas.clientHeight;
    ratio=Math.min(devicePixelRatio||1,1.75,Math.sqrt(3500000/Math.max(1,w*h)));
    canvas.width=Math.max(1,Math.round(w*ratio));
    canvas.height=Math.max(1,Math.round(h*ratio));
    ctx.setTransform(ratio,0,0,ratio,0,0);
    radius=w<=760?Math.min(w*.95,h*.58):Math.min(w*.54,h*.83);
    paintDisc();
    schedule();
  }
  function draw() {
    const mobile=w<=760, t=seconds;
    const cx=w*(mobile ? .85 : .596)+px*radius*.055;
    const cy=h*(mobile ? .24 : .39)+py*radius*.036+Math.sin(camera*.00097)*h*.044;
    const tilt=-.39+Math.sin(camera*.00044)*.12+px*.047;
    const flatten=.54+py*.042, spin=t*.047+camera*.00022;
    ctx.clearRect(0,0,w,h);
    ctx.save();
    for (const s of sky) {
      const x=s.u*w+px*16*s.z, y=s.v*h+py*14*s.z;
      const twinkle=.73+.27*Math.sin(t*s.speed+s.p);
      const r=.42+s.z**3*1.15;
      if (s.z>.946) stamp(ctx,light?ink:blue,x,y,r*5,.48*twinkle);
      ctx.globalAlpha=(.2+.68*s.z)*twinkle;
      ctx.fillStyle=light?'#5969ac':s.z>.85?'#e8faff':'#a8bafe';
      ctx.beginPath();ctx.arc(x,y,r*.82,0,TAU);ctx.fill();
    }
    ctx.translate(cx,cy);
    ctx.rotate(tilt);
    ctx.save();
    ctx.scale(1,flatten);
    ctx.rotate(spin);
    ctx.globalAlpha=light ? .39 : .93;
    ctx.drawImage(disc,-radius,-radius,radius*2,radius*2);
    ctx.restore();
    // Fine orbit paths preserve the outline of the original Cosmic Spiral.
    ctx.lineWidth=.7;
    ctx.strokeStyle=light?'#5969c0':'#a49dff';
    for (const r of [.38,.61,.84,1.04]) {
      ctx.globalAlpha=light?.19:.23;
      ctx.beginPath();ctx.ellipse(0,0,radius*r,radius*r*flatten,0,0,TAU);ctx.stroke();
    }
    for(const s of nearby){
      const a=s.a+spin, d=radius*s.r;
      const x=Math.cos(a)*d+s.z*px*19, y=Math.sin(a)*d*flatten+s.z*(14+py*16);
      const pulse=.72+.28*Math.sin(s.p+t*1.28);
      if(s.size>1.18)stamp(ctx,light?ink:ice,x,y,s.size*5,.54*pulse);
      ctx.globalAlpha=.9*pulse;
      ctx.fillStyle=light?'#475cc6':'#e3f4ff';
      ctx.beginPath();ctx.arc(x,y,s.size,0,TAU);ctx.fill();
    }
    const glow=light?ink:white;
    stamp(ctx,glow,0,0,radius*.065,light ? .47 : .76);
    ctx.scale(1,.055);
    stamp(ctx,glow,0,0,radius*.17,light?.34:.58);
    ctx.restore();
    // A short, infrequent shooting star above the text.
    const cycle=Math.floor((t+7)/13), phase=(t+7)%13;
    if(phase<1.25){
      const fraction=phase/1.25;
      const x=w*(.92-(cycle%3)*.11)-fraction*Math.min(.36*w,395);
      const y=h*(.105+.045*(cycle%2))+fraction*Math.min(h*.18,165);
      const l=Math.min(107,w*.16);
      const tail=ctx.createLinearGradient(x,y,x+l,y-l*.45);
      tail.addColorStop(0,light?'#6364c7':'#f4faff');
      tail.addColorStop(1,'#a497ff00');
      ctx.save();ctx.globalAlpha=Math.sin(fraction*Math.PI)**2*.86;
      ctx.strokeStyle=tail;ctx.lineWidth=1.4;ctx.beginPath();
      ctx.moveTo(x,y);ctx.lineTo(x+l,y-l*.45);ctx.stroke();ctx.restore();
    }
  }
  function schedule(){
    if(!frame&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(!reduced&&!paused){
      const dt=last?Math.min(60,now-last):0;
      seconds+=dt*.001;
      const ease=1-Math.exp(-dt*.006);
      px+=(targetX-px)*ease;py+=(targetY-py)*ease;
      camera+=(scrollY-camera)*ease;
      last=now;
    }
    draw();
    if(!reduced&&!paused)schedule();
  }
  function updateMotion(){
    last=0;
    heroScene?.setPaused(paused);
    button.hidden=reduced;
    button.textContent=paused?'Resume background':'Pause background';
    button.setAttribute('aria-pressed',String(paused));
    schedule();
  }
  button.addEventListener('click',()=>{paused=!paused;updateMotion()});
  window.addEventListener('pointermove',e=>{
    if(paused||reduced||e.pointerType==='touch')return;
    targetX=e.clientX/Math.max(1,w)*2-1;
    targetY=e.clientY/Math.max(1,h)*2-1;
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{targetX=targetY=0});
  window.addEventListener('motionchange',updateMotion);
  function appearance(){light=html.dataset.theme==='light';schedule()}
  window.addEventListener('appearance',appearance);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0}
    else {last=0;schedule()}
  });
  appearance();
  new ResizeObserver(resize).observe(canvas);
  resize();
  updateMotion();
})();

// Each project has a small, local example. These never submit real requests.
(() => {
  const reader = $('#work-reader'), cards = $$('.folio');
  const examples = {
    abhang: {
      intro: 'This ongoing industry project focuses on crane transport and logistics. A sample job shows why the lift and the truck need a shared schedule.',
      steps: [
        ['Request','A machine needs moving','The example starts with a pickup location, a destination and a time window. The transport team needs all three to plan the move.'],
        ['Coordinate','Two teams, one time window','The crane crew and the truck need to arrive together. A change to the pickup time affects both teams.'],
        ['Delivery','Confirm the handover','Once the load arrives, the receiving team confirms the handover. This example illustrates the business context while development continues.']
      ],
      path: ['Yard','Pickup','Delivery']
    },
    pickmyview: {
      intro: 'I built a seat comparison prototype with Next.js and TypeScript. It lets visitors explore first-person views and compare preferences before a simulated booking handoff.',
      steps: [
        ['Behind pitch','A straight view down the pitch','From the end stand, the two wickets line up. This angle helps a spectator follow the direction of a delivery.'],
        ['Side stand','Watch the run between wickets','From the side, the wickets appear farther apart. The change in viewing angle makes it easier to follow both batters.'],
        ['Compare','Same pitch, different sightlines','The end stand lines up with the bowler. The side stand shows the full length of the pitch. PickMyView lets a visitor weigh that trade-off before choosing a seat.']
      ]
    },
    tracemail: {
      intro: 'For Smart India Hackathon 2026, I worked on explaining email threats from raw messages. Select a clue in this fictional email to see how a reviewer might interpret it.',
      steps: [
        ['Sender','Check the sender’s identity','The display name says “Campus IT”, but the address uses a billing domain. That difference deserves a closer look.'],
        ['Reply-to','Where would a reply go?','The reply address points to a different domain. A reviewer can compare it with the sender before deciding whether to respond.'],
        ['Wording','Spot the pressure to act','The subject gives the reader ten minutes to act. Urgency is a clue to consider alongside the address mismatch, not proof on its own.']
      ]
    },
    helpdesk: {
      intro: 'I built a Java application with JSP, Servlets, JDBC, Derby and GlassFish 7. Users submit tickets, technicians handle them, and administrators can search the history and review reports.',
      steps: [
        ['Open','Employee reports a problem','An employee opens ticket IT-102 because they cannot connect to the office network. The request enters the support queue.'],
        ['Assigned','A technician takes ownership','An administrator assigns IT-102 to a technician. The employee can now see that someone is working on the request.'],
        ['Resolved','Keep a searchable record','The technician restores access and records the resolution. The ticket stays in the history so the team can look it up later.']
      ],
      path: ['Open','Assigned','Resolved']
    }
  };
  let current;
  const stage=$('#work-stage'), choices=$('#work-options');
  function illustration(id,n) {
    const data=examples[id];
    if(id==='tracemail'){
      const fields=[['From','Campus IT &lt;notice@billing.example&gt;'],['Reply-to','help@accounts.example'],['Subject','Verify in 10 minutes or lose access']];
      return '<div class="sample">'+fields.map(([label,value],i)=>'<div class="'+(i===n?'selected':'')+'"><b>'+label+'</b>'+value+'</div>').join('')+'</div>';
    }
    let art;
    if(id==='pickmyview'){
      art='<ellipse cx="250" cy="93" rx="178" ry="77" fill="#153b55" stroke="#586e96" stroke-width="14" stroke-dasharray="2 4"/><ellipse cx="250" cy="93" rx="153" ry="62" fill="#10505d" stroke="#568d9d"/><rect x="241" y="61" width="18" height="63" rx="3" fill="#ffdcad"/><path d="M241 68h18M241 117h18" stroke="#86543a" stroke-width="2"/>';
      [[250,176,'A'],[432,93,'B']].forEach(([x,y,label],i)=>{
        art+='<g opacity="'+(n===i||n===2?1:.35)+'" style="color:'+(i?'#ffbe80':'#8ce6ff')+'"><path d="M'+x+' '+y+'L250 68L250 117Z" fill="currentColor" fill-opacity=".3"/><path d="M'+x+' '+y+'L250 93" stroke="currentColor" stroke-width="3" stroke-dasharray="5 4"/><circle cx="'+x+'" cy="'+y+'" r="15" fill="currentColor"/><text font-size="18" font-weight="700" x="'+x+'" y="'+(y+6)+'" text-anchor="middle" fill="#0e1831">'+label+'</text></g>';
      });
    } else {
      const route=id==='abhang';
      art='<text x="250" y="38" fill="white" font-size="20" text-anchor="middle">'+(route?'Machine transport':'IT-102 · Network access')+'</text>';
      art+='<path d="M76 98H424" stroke="#435476" stroke-width="5"/><path d="M76 98h'+(174*n)+'" stroke="var(--tone)" stroke-width="5"/>';
      data.path.forEach((label,i)=>{
        art+='<g transform="translate('+(76+174*i)+' 98)"><circle r="23" fill="'+(i<=n?'var(--tone)':'#273756')+'"/><text y="59" font-size="20" font-weight="600" text-anchor="middle" fill="'+(i===n?'var(--tone)':'#c9d4f1')+'">'+label+'</text>';
        if(i<n) art+='<path d="M-10 0l7 7 14 -14" fill="none" stroke="#12213f" stroke-width="4"/>';
        if(i===n) art+='<circle r="29" stroke="var(--tone)" fill="none" stroke-width="2"/>'+(route?'<path fill="#182643" d="M-16 -9h19v15h-19ZM5 -5h6l6 7v4H5Z"/><circle cx="-9" cy="8" r="4" fill="#182643"/><circle cx="10" cy="8" r="4" fill="#182643"/>':'<path d="M-9 -11H9V11H-9ZM-5 -4H5M-5 3H3" fill="none" stroke="#151e38" stroke-width="3"/>');
        art+='</g>';
      });
    }
    return '<svg aria-hidden="true" viewBox="0 0 500 200">'+art+'</svg>';
  }
  function showStep(n){
    const [,title,body]=examples[current.id].steps[n];
    stage.innerHTML=illustration(current.id,n);
    $$('#work-options button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===n)));
    $('#work-result h3').textContent=title;
    $('#work-result p').textContent=body;
  }
  function openCard(card){
    current=card;
    const story=examples[card.id];
    reader.dataset.story=card.id;
    $('#work-name').textContent=$('h3',card).textContent;
    $('#work-label').textContent=$('.work-cover span',card).textContent+' · '+$('small',card).textContent;
    $('#work-summary').textContent=story.intro;
    choices.replaceChildren();
    story.steps.forEach(([name],i)=>{
      const option=document.createElement('button');
      option.textContent=name;
      option.addEventListener('click',()=>showStep(i));
      choices.append(option);
    });
    showStep(0);
    $('#work-permalink').href='#'+card.id;
    $('#next-work').hidden=cards.filter(c=>!c.hidden).length===1;
    if(!reader.open)reader.showModal();
    reader.scrollTop=0;
    $('.close-dialog',reader).focus({preventScroll:true});
  }
  cards.forEach(card=>$('.work-open',card).addEventListener('click',()=>openCard(card)));
  $('#next-work').addEventListener('click',()=>{
    const visible=cards.filter(c=>!c.hidden);
    openCard(visible[(visible.indexOf(current)+1)%visible.length]);
  });
  $('#work-permalink').addEventListener('click',()=>reader.close());
  reader.addEventListener('click',e=>{
    if(e.target!==reader)return;
    const box=reader.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)reader.close();
  });
  function followHash(){
    const match=cards.find(c=>'#'+c.id===location.hash);
    if(match?.hidden){$('.work-filters [data-filter=all]').click();match.scrollIntoView()}
  }
  window.addEventListener('hashchange',followHash);
})();

// The academic results stay in the DOM. Only the illustration needs a canvas.
(() => {
  const rows=$$('.academic-step'), orbit=$('.grade-orbit'), canvas=$('#planet');
  const caption=$('.planet-caption'), pause=$('#galaxyPause');
  const ctx=canvas.getContext('2d'), spheres=[];
  const schemes=[
    [[107,239,255],[45,102,236],[167,110,252]],
    [[224,195,255],[131,74,235],[98,166,255]],
    [[255,190,191],[220,65,134],[158,97,246]]
  ];
  let index=0,w=0,h=0,visible=false,frame=0,last=0,clock=0,tilt=0,target=0,pulse=0;
  const moving=()=>!reduced&&pause.getAttribute('aria-pressed')!=='true';
  function select(i) {
    if(i===index)return;
    index=i;
    rows.forEach((row,n)=>row.setAttribute('aria-pressed',String(n===i)));
    orbit.dataset.active=i;
    const row=rows[i], stage=$('.stage-name',row).textContent.split(' · ')[0];
    $('b',caption).textContent=$('.result b',row).textContent;
    $('span',caption).textContent=i===0?'CGPA':stage;
    $('.planet-place span').textContent=row.dataset.place+' · '+stage;
    if(moving()){
      pulse=1;
      caption.animate([{opacity:.35,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});
    }
    schedule();
  }
  rows.forEach((row,i)=>row.addEventListener('click',()=>select(i)));
  orbit.addEventListener('click',()=>select((index+1)%rows.length));
  orbit.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||!moving())return;
    target=((e.clientY-orbit.getBoundingClientRect().top)/h-.5)*.32;
  });
  orbit.addEventListener('pointerleave',()=>target=0);

  // Render each palette once. Warped bands follow the surface of a sphere.
  function paintSphere([ice,blue,violet]){
    const size=512, surface=document.createElement('canvas');
    surface.width=surface.height=size;
    const brush=surface.getContext('2d'), pixels=brush.createImageData(size,size);
    const {sin,cos,pow,sqrt,max}=Math;
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const x=(i+.5)*2/size-1,y=(j+.5)*2/size-1,d=x*x+y*y;
      if(d>=1)continue;
      const z=sqrt(1-d), v=y*.94+x*.34+z*.21;
      const warp=v+.026*sin(8*x+sin(12*v))+.01*cos(23*v+8*z+5*x)+.003*sin(55*v+13*x);
      const gas=.83+.14*sin(31*warp)+.08*sin(112*warp+4*x)+.07*cos(210*warp)+.05*sin(541*warp);
      const sun=max(0,-.56*x-.83*y-.27*z), bounce=max(0,.78*x+.62*y-.24*z);
      const rim=pow(1-z,2.9), grain=Math.random()*3;
      const a=pow(sun,4)*gas+rim*(.45+sun), b=(sun*.85+.29*d)*gas;
      const c=pow(bounce,3)*gas*.8+rim*.7;
      const offset=4*(j*size+i);
      for(let k=0;k<3;k++)pixels.data[offset+k]=[5,12,39][k]+grain+ice[k]*a+blue[k]*b+violet[k]*c;
      pixels.data[offset+3]=Math.min(255,(1-d)*size*64);
    }
    brush.putImageData(pixels,0,0);
    return surface;
  }
  function schedule(){
    if(ctx&&visible&&!document.hidden&&!frame)frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    if(!visible||document.hidden||!w||!h)return;
    const dt=Math.min(50,now-last)/1000;
    last=now;
    if(moving()){
      clock+=dt;
      tilt+=(target-tilt)*Math.min(1,dt*6);
      pulse=Math.max(0,pulse-dt*1.7);
    }else{pulse=tilt=target=0}
    const light=html.dataset.theme==='light', palette=schemes[index];
    const [ice,blue,violet]=palette, ink=light?blue:ice;
    const r=Math.min(w*.257,h*.32), slant=-.315+tilt+Math.sin(clock*.35)*.035-pulse*.12;
    const color=(rgb,a)=>'rgba('+rgb+','+a+')';
    ctx.clearRect(0,0,w,h);
    ctx.save();
    ctx.translate(w/2,h/2);
    const glow=ctx.createRadialGradient(0,0,r*.93,0,0,r*1.56);
    glow.addColorStop(0,color(blue,.72));glow.addColorStop(.24,color(blue,.28));glow.addColorStop(1,color(blue,0));
    ctx.fillStyle=glow;ctx.fillRect(-w/2,-h/2,w,h);
    function rings(front){
      ctx.save();ctx.rotate(slant);
      const start=front?0:Math.PI, end=start+Math.PI;
      function arc(distance,ratio,stroke,width){
        ctx.beginPath();ctx.ellipse(0,0,r*distance,r*distance*ratio,0,start,end);
        ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();
      }
      arc(1.88,.395,color(ink,.42),.85);
      arc(1.28,.395,color(ink,.27),.8);
      for(let k=0;k<34;k++){
        const t=k/33,alpha=(.12+.37*Math.sin(t*Math.PI))*(.65+.35*Math.cos(k*2.8));
        arc(1.365+.34*t,.395,color(k<12?violet:k<26?blue:ink,alpha),Math.max(.8,r*.015));
      }
      arc(1.745,.395,color(ink,.82),1.25);
      arc(1.656,.395,color(ice,.82),.8);
      for(let n=0;n<3;n++){
        const angle=clock*(.24+.07*n)+[.44,3.4,2.46][n];
        if((Math.sin(angle)>0)!==front)continue;
        const distance=r*[1.88,1.745,1.28][n],x=distance*Math.cos(angle),y=distance*.395*Math.sin(angle);
        const size=Math.max(3,r*(n===0?.046:.026));
        ctx.shadowBlur=13;ctx.shadowColor=color(blue,1);
        ctx.beginPath();ctx.arc(x,y,size,0,TAU);ctx.fillStyle=color(n===0?ink:violet,1);ctx.fill();
        ctx.beginPath();ctx.arc(x-size*.22,y-size*.25,size*.45,0,TAU);ctx.fillStyle='white';ctx.fill();
        ctx.shadowBlur=0;
      }
      ctx.restore();
    }
    rings(false);
    const radius=r*(1-.055*pulse);
    spheres[index]??=paintSphere(palette);
    ctx.drawImage(spheres[index],-radius,-radius,2*radius,2*radius);
    rings(true);
    ctx.restore();
    if(moving())schedule();
  }
  new ResizeObserver(()=>{
    w=canvas.clientWidth;h=canvas.clientHeight;
    const scale=Math.min(2,devicePixelRatio||1);
    canvas.width=w*scale;canvas.height=h*scale;
    ctx?.setTransform(scale,0,0,scale,0,0);
    schedule();
  }).observe(orbit);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()},{rootMargin:'100px'}).observe(orbit);
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('appearance',schedule);
  window.addEventListener('motionchange',schedule);
  pause.addEventListener('click',schedule);
})();
