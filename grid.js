// Вид и управление клеточной пробы. Правила в grid-core.js
(()=>{const {parse,move,neck,scared,D,NECK}=GRID,$=i=>document.getElementById(i),cv=$('c'),C=64;let x=cv.getContext('2d');
let R,s,room=0,hist=[],Q=[],anim=null,wait=null,done={},over=0,clock=0,look=1,edir=[],mdir=[],shake=0,ac;
try{const d=JSON.parse(localStorage.buzzooGrid||'{}');done=d.done||{};room=Math.min(d.room||0,GRID.ROOMS.length-1)}catch(e){}
// запись ходов: > v < ^ шаги, 1 слон, 2 жираф, s постоял, z отмена, r заново, W прошёл, x упёрся, точка: думал ещё 5 секунд
let log={},tick=0;try{log=JSON.parse(localStorage.buzzooLog||'{}')}catch(e){}
const rec=c=>{const n=GRID.ROOMS[room].name,t=Date.now(),p=tick?Math.min(9,(t-tick)/5000|0):0;tick=t;log[n]=((log[n]||'')+'.'.repeat(p)+c).slice(-6000);try{localStorage.buzzooLog=JSON.stringify(log)}catch(e){}};
const save=()=>{try{localStorage.buzzooGrid=JSON.stringify({done,room})}catch(e){}};
const IMG={};for(const n of ['chud','elephant','mouse']){IMG[n]=new Image;IMG[n].src='art/grid/'+n+'.png'}
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const tone=(a,b,t,type='sine',v=.15,w=0)=>{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+w;o.type=type;o.frequency.setValueAtTime(a,n);o.frequency.exponentialRampToValueAtTime(b,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);o.connect(g);g.connect(ac.destination);o.start(n);o.stop(n+t)};
const XY=i=>[(i%R.w+.5)*C,((i/R.w|0)+.5)*C];
function load(i){room=i;({R,s}=parse(GRID.ROOMS[i]));hist=[];Q=[];anim=null;wait=null;over=0;look=1;edir=s.e.map(()=>1);mdir=s.m.map(()=>1);face();save();size();bar()}
function size(){const k=Math.min(3,Math.max(1,devicePixelRatio||1));cv.width=(R.w-1)*C*k;cv.height=(R.h-1)*C*k;cv.style.aspectRatio=(R.w-1)+'/'+(R.h-1);cv.style.setProperty('--r',(R.w-1)/(R.h-1));R.k=k}
function bar(){$('rooms').innerHTML=GRID.ROOMS.map((r,i)=>`<button data-i="${i}" aria-current="${i==room}" aria-label="Комната ${i+1}: ${r.name}">${i+1}${done[r.name]?' ✓':''}</button>`).join('')}
// ход: считаем сразу, показываем по очереди
function act(a){if(over)return;if(anim){wait=a;return}const n=move(R,s,a);if(a==0||a==2)look=a?-1:1;rec(n?'>v<^12s'[a]:'x');if(!n){tone(150,110,.08,'triangle',.08);return}
  hist.push({s,look,edir:[...edir],mdir:[...mdir]});Q=n.ev.slice();if(a>3&&n.ev.every(e=>e.k=='no'))hist.pop();const from=s;s=n;anim={from:GRID.clone(from),st:null};
  if(a==4){tone(180,90,.25,'sine',.3)}next()}
function next(){const st=anim.pos||(anim.pos={p:anim.from.p,m:[...anim.from.m],e:[...anim.from.e],g:anim.from.g.map(g=>g.d)});
  if(anim.cur)for(const e of anim.cur){if(e.k=='p')st.p=e.to;if(e.k=='m')st.m[e.i]=e.to;if(e.k=='e')st.e[e.i]=e.to;if(e.k=='g')st.g[e.i]=e.to}
  if(!Q.length){anim=null;face();if(s.p==R.flag){over=1;rec('W');done[GRID.ROOMS[room].name]=1;save();bar();[523,659,784].forEach((f,i)=>tone(f,f,.18,'triangle',.18,i*.09));setTimeout(()=>{tick=0;if(over)load((room+1)%GRID.ROOMS.length)},900)}else if(wait!=null){const w=wait;wait=null;act(w)}return}
  const e=Q.shift(),cur=[e];if(e.k=='g'||e.k=='stomp'||e.fly)while(Q.length&&(Q[0].ride!=null||Q[0].fly||e.k=='g'&&Q[0].k=='g'))cur.push(Q.shift());
  let t=.1;for(const e of cur){const dx=e.to!=null&&e.k!='g'?(e.to%R.w)-(e.from%R.w):0;if(e.k=='m'){if(dx)mdir[e.i]=Math.sign(dx);t=Math.max(t,e.fly?.3:.12);if(!e.fly&&e.ride==null)tone(1100,1500,.06,'sine',.06)}
    if(e.k=='e'){if(dx)edir[e.i]=Math.sign(dx);const n=Math.abs(e.to-e.from),l=n>=R.w?n/R.w:n;t=.07*l+.08;tone(300,380,.15,'sawtooth',.05);tone(120,70,.12,'sine',.25,t)}
    if(e.k=='stomp'){shake=1;t=Math.max(t,.12)}if(e.fly)t=Math.max(t,.32);if(e.k=='g'){t=Math.max(t,.26);tone(420,520,.2,'triangle',.12)}if(e.k=='no'){t=.2;tone(200,160,.15,'triangle',.1)}}
  anim.cur=cur;anim.t=0;anim.T=calm?.01:t}
const again=()=>{rec('r');load(room)};
// слон, который сейчас побежит, уже повёрнут в ту сторону
const face=()=>{const n=move(R,s,6);if(n&&s.p!=R.flag)for(const e of n.ev)if(e.k=='e'&&e.d%2==0)edir[e.i]=e.d?-1:1};
const undo=()=>{if(anim||!hist.length)return;rec('z');const h=hist.pop();s=h.s;look=h.look;edir=h.edir;mdir=h.mdir;over=0;tone(300,240,.06,'sine',.08)};
// рисование: бумага, штриховка, чёрный контур
const hatch=(path,col,ink=2.2,step=7,bg='#fff')=>{x.save();x.beginPath();path();x.fillStyle=bg;x.fill();x.clip();x.strokeStyle=col;x.lineWidth=step*.62;x.beginPath();const W=R.w*C,H=R.h*C;for(let i=-H;i<W;i+=step){x.moveTo(i,H);x.lineTo(i+H,0)}x.stroke();x.restore();if(ink){x.beginPath();path();x.lineWidth=ink;x.strokeStyle='#2a2a2a';x.lineJoin='round';x.stroke()}};
const rr=(a,b,w,h,r)=>x.roundRect(a,b,w,h,r);
const img=(n,X,Y,h,dir=1,ro=0,sy=1)=>{const g=IMG[n];if(!g.width)return;const w=h*g.width/g.height;x.save();x.translate(X,Y);x.rotate(ro);x.scale(dir,sy);x.drawImage(g,-w/2,-h,w,h);x.restore()};
const ease=u=>u*u*(3-2*u);
function draw(){const k=R.k;x.setTransform(k,0,0,k,-C/2*k,-C/2*k); // от ограды видно только половину клетки
  x.fillStyle='#ebeae5';x.fillRect(0,0,R.w*C,R.h*C);if(shake>0&&!calm)x.translate(Math.sin(clock*70)*3*shake,Math.cos(clock*55)*3*shake);
  const T=(X,Y)=>X<0||Y<0||X>=R.w||Y>=R.h?1:R.t[Y*R.w+X];
  for(let Y=0;Y<R.h;Y++)for(let X=0;X<R.w;X++)if(T(X,Y)!=1){x.fillStyle=(X+Y)%2?'#fbfaf6':'#f3f1ea';x.fillRect(X*C,Y*C,C,C)}
  const reg=(v,f)=>{x.beginPath();for(let Y=0;Y<R.h;Y++)for(let X=0;X<R.w;X++)if(T(X,Y)==v)x.rect(X*C,Y*C,C,C);f()};
  // вода
  x.save();reg(2,()=>x.clip());x.fillStyle='#d8eef8';x.fillRect(0,0,R.w*C,R.h*C);x.strokeStyle='#58add6';x.lineWidth=4;const o=calm?0:clock*6%10;x.beginPath();for(let i=-R.h*C;i<R.w*C;i+=10){x.moveTo(i+o,R.h*C);x.lineTo(i+o+R.h*C,0)}x.stroke();x.restore();
  // контуры воды и ограды
  x.strokeStyle='#2a2a2a';x.lineWidth=2.4;x.lineCap='round';x.beginPath();for(let Y=0;Y<R.h;Y++)for(let X=0;X<R.w;X++){const a=T(X,Y);if(a!=T(X+1,Y)&&X<R.w-1){x.moveTo((X+1)*C,Y*C);x.lineTo((X+1)*C,Y*C+C)}if(a!=T(X,Y+1)&&Y<R.h-1){x.moveTo(X*C,(Y+1)*C);x.lineTo(X*C+C,(Y+1)*C)}}x.stroke();
  for(let Y=1;Y<R.h-1;Y++)for(let X=1;X<R.w-1;X++)if(T(X,Y)==1){const a=X*C+C/2,b=Y*C+C/2;hatch(()=>{for(let i=0;i<=16;i++){const u=i/16*6.283,q=24+Math.sin(u*7+X)*2.5;x[i?'lineTo':'moveTo'](a+Math.cos(u)*q,b+Math.sin(u)*q)}},'#a9b79a')}
  {const [a,b]=XY(R.flag),y=b+26;hatch(()=>rr(a-4,y-30,8,30,2),'#e8b31f',2);hatch(()=>{x.moveTo(a-22,y-52);x.lineTo(a+8,y-52);x.lineTo(a+25,y-39);x.lineTo(a+8,y-26);x.lineTo(a-22,y-26);x.closePath()},'#f2b81c')}
  const u=anim?ease(Math.min(1,anim.t/anim.T)):0,P=anim?anim.pos:{p:s.p,m:s.m,e:s.e,g:s.g.map(g=>g.d)},cur=anim?anim.cur:[];
  const at=(k,i,c)=>{const e=cur.find(e=>e.k==k&&(e.i==i||k=='p'));let[X,Y]=XY(c),z=0;if(e){const[A,B]=XY(e.to);if(e.ride!=null){const g=s.g[e.ride],[gx,gy]=XY(g.i),r=Math.hypot(X-gx,Y-gy),a=Math.atan2(Y-gy,X-gx)+u*Math.PI/2*(e.w==3?-1:1);X=gx+Math.cos(a)*r;Y=gy+Math.sin(a)*r}else{X+=(A-X)*u;Y+=(B-Y)*u;if(e.fly)z=Math.sin(u*Math.PI)*44}}return[X,Y,z,e]};
  // жирафы: сверху видно спину и шею
  s.g.forEach((g,i)=>{const e=cur.find(e=>e.k=='g'&&e.i==i),no=cur.find(e=>e.k=='no'&&e.i==i),[X,Y]=XY(g.i),a=(P.g[i]+(e?u*(e.w==3?-1:1):0))*Math.PI/2+(no?Math.sin(u*Math.PI*3)*.08:0);x.save();x.translate(X,Y);x.rotate(a);const l=NECK*C;
    const shape=()=>{x.moveTo(-26,-20);x.quadraticCurveTo(-30,0,-26,20);x.lineTo(14,22);x.quadraticCurveTo(24,18,30,13);x.lineTo(l-6,13);x.quadraticCurveTo(l+26,17,l+27,0);x.quadraticCurveTo(l+26,-17,l-6,-13);x.lineTo(30,-13);x.quadraticCurveTo(24,-18,14,-22);x.closePath()};
    x.beginPath();shape();x.lineWidth=9;x.strokeStyle='#2a2a2a';x.lineJoin='round';x.stroke();x.lineWidth=5;x.strokeStyle='#fff';x.stroke();
    x.save();x.beginPath();shape();x.fillStyle='#fff3da';x.fill();x.clip();x.strokeStyle='#f5a623';x.lineWidth=4.6;x.beginPath();for(let q=-60;q<l+60;q+=7){x.moveTo(q,30);x.lineTo(q+45,-30)}x.stroke();x.fillStyle='#a35a1f';for(const[p,q,w]of[[-14,-8,8],[-10,10,7],[4,-3,8],[24,4,6],[42,-4,6],[60,5,6],[80,-4,5],[100,4,5]]){x.beginPath();x.ellipse(p,q,w,w*.7,.4,0,7);x.fill()}x.restore();
    x.strokeStyle='#2a2a2a';x.lineWidth=3;x.beginPath();x.moveTo(l+4,-15);x.lineTo(l-2,-23);x.moveTo(l+4,15);x.lineTo(l-2,23);x.stroke();x.fillStyle='#2a2a2a';for(const q of[-8,8]){x.beginPath();x.arc(l+12,q,3.2,0,7);x.fill()}x.restore()});
  const L=[];s.e.forEach((_,i)=>{const[X,Y,z,e]=at('e',i,P.e[i]),f=!anim&&scared(R,s,i),st=cur.some(e=>e.k=='stomp')?Math.sin(Math.min(1,u*1.6)*Math.PI)*10:0;L.push([Y,()=>{img('elephant',X+(f&&!calm?Math.sin(clock*45)*1.6:0),Y+27-st+(e&&!calm?-Math.abs(Math.sin(clock*22))*3:0),52,edir[i])}])});
  s.m.forEach((_,i)=>{const[X,Y,z,e]=at('m',i,P.m[i]);L.push([Y,()=>{if(z)sh(X,Y);img('mouse',X,Y+16-z,28,mdir[i])}])});
  {const[X,Y,z,e]=at('p',0,P.p);L.push([Y+1,()=>{if(z)sh(X,Y);img('chud',X,Y+25-z,50,look,e&&!z&&e.ride==null&&!calm?Math.sin(u*Math.PI)*.08:0,calm||e?1:1+Math.sin(clock*2.6)*.015)}])}
  L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());if(over){x.fillStyle='#ebeae580';x.fillRect(-9,-9,R.w*C+18,R.h*C+18)}}
const sh=(X,Y)=>{x.fillStyle='#2a2a2a22';x.beginPath();x.ellipse(X,Y+22,16,6,0,0,7);x.fill()};
let last=0;function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;clock+=dt;shake=Math.max(0,shake-dt*5);if(anim){anim.t+=dt;if(anim.t>=anim.T)next()}draw();requestAnimationFrame(loop)}
// управление: стрелки, 1 и 2; на телефоне провести пальцем, а зверя позвать, нажав на него. Нажать на чудика: постоять
const KEY={ArrowRight:0,KeyD:0,ArrowDown:1,KeyS:1,ArrowLeft:2,KeyA:2,ArrowUp:3,KeyW:3,Digit1:4,Digit2:5,Space:6};
const wake=()=>{try{ac=ac||new(window.AudioContext||webkitAudioContext);ac.resume()}catch(e){}};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;wake();if(KEY[e.code]!=null){e.preventDefault();act(KEY[e.code])}else if(e.code=='KeyZ'||e.code=='Backspace'){e.preventDefault();undo()}else if(e.code=='KeyR')again()});
let pt=null;const cell=e=>{const r=cv.getBoundingClientRect(),X=(e.clientX-r.left)/r.width*(R.w-1)+.5|0,Y=(e.clientY-r.top)/r.height*(R.h-1)+.5|0;return Y*R.w+X};
cv.addEventListener('pointerdown',e=>{wake();pt={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!pt)return;const a=e.clientX-pt.x,b=e.clientY-pt.y,m=Math.max(Math.abs(a),Math.abs(b));if(m>(pt.sw?34:22)){act(Math.abs(a)>Math.abs(b)?a>0?0:2:b>0?1:3);pt={x:e.clientX,y:e.clientY,sw:1}}});
cv.addEventListener('pointerup',e=>{if(pt&&!pt.sw){const i=cell(e);if(i==s.p)act(6);else if(s.e.includes(i))act(4);else if(s.g.some(g=>g.i==i||neck(R,g).includes(i)))act(5)}pt=null});cv.addEventListener('pointercancel',()=>pt=null);
$('rooms').onclick=e=>{const b=e.target.closest('button');if(b){tick=0;load(+b.dataset.i);if(log[GRID.ROOMS[room].name])rec('r')}};$('undo').onclick=undo;$('re').onclick=again;$('log').onclick=async()=>{const t='buzzoo клетки, версия '+(window.BUZZOO||'?')+'\n'+GRID.ROOMS.filter(r=>log[r.name]).map(r=>r.name+': '+log[r.name]).join('\n'),b=$('log');let ok=true;try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();ok=document.execCommand('copy');a.remove()}b.textContent=ok?'Скопировано':'Не вышло';setTimeout(()=>b.textContent='Скопировать запись',1500)};
window.__grid={load,act,get s(){return s},get busy(){return!!anim}};load(room);requestAnimationFrame(loop)})();
