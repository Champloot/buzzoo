{
const {T,DT,L,BACK,ROOMS,make,step,headOf,trees,low,LOW,clone}=ZOO,$=i=>document.getElementById(i),cv=$('c'),x=cv.getContext('2d');
const COL=['#5f8ff5','#f7b92e','#b58cf0','#f2764f'],FR=[1,2,3.5,6];           // цвет и частота волны: слон, жираф, коала, броненосец
const INK='#24434b',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let edit=false,demo=null,hum=4,G={};
let s,room=0,done={},known=[0,0,0,0],fx=[],shake=0,wipe=1,wdir=-1,next=null,clock=0,end=false,mouth=0,sq=0;
// чему игрок уже научился: ходить, звать через колесо (раз), летать от топота, ловить момент при медленном времени
let learn={walk:0,wheel:0,air:0,slow:0},walked=0,rollT=0,airT=0,slowTip=false;
try{const p=JSON.parse(localStorage.zoo2||'{}'),d=localStorage.zoo3?JSON.parse(localStorage.zoo3):{known:p.known,done:{},room:0};
  if(!localStorage.zoo3){for(const i in p.done||{})done[+i<7?i:+i==7?12:+i+(+i==8?-1:+i==9?1:-2)]=1;if(p.used)learn.walk=1,learn.wheel=2;room=p.room<7?p.room:0}else{done=d.done||{};room=d.room||0;Object.assign(learn,d.learn)}
  known=d.known||known;
  const OLD=['Мостик и лифт','Бросок','Нора','Топот','В такт','Горка','Все вместе','Высокая дверь','Другое дерево','Туда и обратно','Сквозняк','Пересадка','Навстречу']; // раньше прогресс хранился по номерам
  for(const k of Object.keys(done))if(OLD[k]){done[OLD[k]]=1;delete done[k]}
  room=Math.max(0,ROOMS.findIndex(r=>r.name==(typeof room=='number'?OLD[room]:room)))}catch(e){}
const save=()=>{try{localStorage.zoo3=JSON.stringify({done,known,learn,room:ROOMS[room=='ed'?0:room].name})}catch(e){}};
function load(i){room=i;s=make(i);pend=-1;demo=null;meet=[0,1,2,3].filter(n=>kinds(n).length&&!known[n]);meetT=.7;rollT=airT=0;fx=[];end=false;save();bar()}
// знакомство: незнакомый зверь поёт, волна летит к чудику и появляется в колесе
let meet=[],meetT=0;
const kinds=n=>{const R=ROOMS[room];return n==3?s.b.map((b,i)=>b.k=='dillo'?i:-1).filter(i=>i>=0):((n==0?R.ele:n==1?R.gir:R.koa)||[]).map((_,i)=>i)};
const can=n=>n>=0&&n<4&&!!known[n]&&kinds(n).length>0; // звук есть в колесе, только если такой зверь есть в комнате
const spot=(n,i)=>{const R=ROOMS[room],d=n==0?R.ele[i]:n==1?R.gir[i]:n==2?s.k[i]:s.b[i];if(n==1){const h=headOf(d,s.g[i].a);return[h[0],Math.max(16,h[1]-16)]}
  return n==0?[d.x+34,d.y-84]:n==2?[d.x,Math.max(16,d.y-14)]:[d.x,d.y-24]};
function social(dt){if(meet.length&&(meetT-=dt)<=0){const n=meet.shift();meetT=1.2;ANS[n]();kinds(n).forEach((i,j)=>{const [X,Y]=spot(n,i);fx.push({k:'f',x:X,y:Y,f:FR[n],c:COL[n],t:0,d:1.3,end:j?0:()=>{known[n]=1;save();CALL[n]();fx.push({k:'w',x:s.b[0].x,y:s.b[0].y-14,f:FR[n],c:COL[n],t:0,d:.5,r:40})}})})}
  if((hum-=dt)<0){hum=3+Math.random()*3;const a=[0,1,2,3].filter(n=>known[n]&&kinds(n).length);if(a.length){const n=a[Math.random()*a.length|0],k=kinds(n),[X,Y]=spot(n,k[Math.random()*k.length|0]);fx.push({k:'n',x:X,y:Y,f:FR[n],c:COL[n],t:0,d:1.6})}}}
function go(i){if(next==null){next=i;wdir=1}}
function bar(){$('rooms').innerHTML=ROOMS.map((r,i)=>`<button data-i="${i}" title="${r.name}" aria-label="Комната ${i+1}: ${r.name}" aria-current="${i==room}">${i+1}${done[r.name]?' ✓':''}</button>`).join('')}
$('rooms').onclick=e=>{const b=e.target.closest('button');if(b){go(+b.dataset.i);cv.focus()}};
$('re').onclick=()=>{go(room);cv.focus()};

// ---------- звук ----------
let ac,out,muted=false,beat=0,nextT=0;
function tone(f,f2,d,type,v,t0=0,wob=0){if(!ac||muted)return;const t=ac.currentTime+t0,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);
  if(wob){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=wob;lg.gain.value=f*.12;l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+d)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)}
const CALL=[()=>tone(82,62,.5,'triangle',.5),()=>tone(175,150,.42,'sine',.4),()=>tone(330,250,.35,'triangle',.22,0,18),()=>{for(let i=0;i<3;i++)tone(1050,1350,.07,'sine',.14,i*.08)}];
const ANS=[()=>tone(70,120,.35,'sawtooth',.12,.12),()=>tone(130,165,.4,'sine',.35,.12),()=>tone(210,140,.35,'sawtooth',.09,.12,25),()=>tone(800,1500,.12,'sine',.12,.12)];
const SCALE=[196,233.1,261.6,293.7,349.2,392],TUNE=[0,-1,2,-1,3,-1,2,4,-1,1,-1,3,0,-1,-1,-1,0,-1,2,-1,4,-1,5,3,-1,2,-1,1,2,-1,-1,-1];
setInterval(()=>{if(!ac||muted||document.hidden)return;const n=ac.currentTime;if(nextT<n)nextT=n+.05;
  while(nextT<n+.25){const k=TUNE[beat%32];if(k>=0)tone(SCALE[k]*2,SCALE[k]*2,.35,'sine',.05,nextT-n);if(beat%8==0)tone(SCALE[(beat/8|0)%4==2?1:0]/2,SCALE[(beat/8|0)%4==2?1:0]/2,.9,'triangle',.07,nextT-n);beat++;nextT+=.22}},90);
$('mu').onclick=()=>{muted=!muted;$('mu').textContent=muted?'Звук выкл':'Звук вкл';$('mu').setAttribute('aria-pressed',muted);cv.focus()};
let playing=false;
const begin=()=>{if(playing)return;$('start').hidden=true;playing=true;try{ac=new AudioContext();out=ac.createGain();out.gain.value=.7;out.connect(ac.destination)}catch(e){}cv.focus()};
$('start').onclick=begin;
$('all').onclick=()=>{known=[0,0,0,0];done={};learn={walk:0,wheel:0,air:0,slow:0};walked=0;go(0);cv.focus()};

// ---------- ввод ----------
// колесо: вверх, вправо, вниз, влево = 4 звука от низкого к высокому
const K={},wheel={on:false,sel:-1,src:'',x:0,y:0,stay:false,t:0},wc={X:0,Y:0,k:1},coarse=matchMedia('(pointer:coarse)').matches;let pend=-1,pendT=0,early=-1,earlyT=-9;
const DIRK={ArrowUp:0,KeyW:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3};
const open=src=>{Object.assign(wheel,{on:true,sel:-1,src,stay:false,t:performance.now()});if(frozen){learn.slow=1;slowTip=true;save()}},call=n=>{if(!can(n)||demo)return;pend=n;pendT=.5;if(frozen){learn.slow=1;save()}},fire=()=>{if(wheel.on){wheel.on=false;if(can(wheel.sel)){call(wheel.sel);learn.wheel++;save()}slowTip=false}};
addEventListener('keydown',e=>{if(!playing||edit||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const c=e.code;
  if(c=='Space'&&e.target.tagName=='BUTTON'&&e.target.id!='start')return;
  if(c=='Space'||c in DIRK)e.preventDefault();if(e.repeat)return;K[c]=true;
  if((c=='Space'||c=='Enter')&&wheel.on&&wheel.stay){fire();e.preventDefault()}else if(c=='Space'&&!wheel.on){open('key');if(clock-earlyT<.12&&can(early))wheel.sel=early}else if(wheel.on&&(c=='Escape'||c=='Backspace')){wheel.on=false;e.preventDefault()}
  else if(wheel.on&&c in DIRK)wheel.sel=wheel.sel==DIRK[c]||!can(DIRK[c])?-1:DIRK[c]; // та же стрелка ещё раз: снять выбор
  else if(c in DIRK){early=DIRK[c];earlyT=clock}
  else if(/^(Digit|Numpad)[1-4]$/.test(c))call(+c.slice(-1)-1);else if(c=='KeyR')go(room);else if(c=='KeyM')$('mu').click()});
addEventListener('keyup',e=>{K[e.code]=false;if(e.code=='Space'&&wheel.on&&wheel.src=='key'&&!wheel.stay){if(wheel.sel<0&&performance.now()-wheel.t<350)wheel.stay=true;else fire()}});
addEventListener('blur',()=>{for(const k in K)K[k]=false;wheel.on=false});
const pt=(dx,dy,m)=>{wheel.sel=Math.hypot(dx,dy)<m?-1:Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy<0?0:2);if(!can(wheel.sel))wheel.sel=-1};
let frozen=false;
// Указатель: зажал, потянул, отпустил. Или короткий тап: колесо остаётся открытым, вторым тапом выбираешь сектор.
const onWheel=e=>{const r=cv.getBoundingClientRect(),X=(e.clientX-r.left)/r.width*640-wc.X,Y=(e.clientY-r.top)/r.height*360-wc.Y;if(Math.hypot(X,Y)<84*wc.k)pt(X,Y,18*wc.k);else wheel.sel=-1};
const down=(el,e)=>{if(!playing||edit||demo)return;if(wheel.on){if(!wheel.stay)return;if(el!=cv){wheel.on=false;return}wheel.src='tap';el.setPointerCapture(e.pointerId);onWheel(e);return}
  el.setPointerCapture(e.pointerId);open('ptr');wheel.x=e.clientX;wheel.y=e.clientY;wheel.t=performance.now()};
const move=e=>{if(!wheel.on||wheel.stay&&wheel.src!='tap')return;if(wheel.src=='tap')onWheel(e);else if(wheel.src=='ptr')pt(e.clientX-wheel.x,e.clientY-wheel.y,18)};
const up=e=>{if(!wheel.on)return;if(wheel.src=='tap')fire();else if(wheel.src=='ptr'&&!wheel.stay){
  if(wheel.sel<0&&performance.now()-wheel.t<350&&Math.hypot(e.clientX-wheel.x,e.clientY-wheel.y)<18)wheel.stay=true;else fire()}};
for(const el of [cv,$('ts')]){el.onpointerdown=e=>{if(el!=cv)e.preventDefault();down(el,e)};el.onpointermove=move;el.onpointerup=up;el.onpointercancel=()=>{wheel.on=false};el.oncontextmenu=e=>e.preventDefault()}
for(const [id,k] of [['tl','tL'],['tr','tR']]){const b=$(id);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);K[k]=true};b.onpointerup=b.onpointercancel=()=>{K[k]=false};b.oncontextmenu=e=>e.preventDefault()}
let padX=0,padLock=false;
function pad(){padX=0;const p=[...(navigator.getGamepads?.()||[])].find(Boolean);if(!p||!playing)return;
  if(Math.abs(p.axes[0])>.35)padX=Math.sign(p.axes[0]);if(p.buttons[14]?.pressed)padX=-1;if(p.buttons[15]?.pressed)padX=1;
  const a=p.axes[2]||0,b=p.axes[3]||0,far=Math.hypot(a,b)>.55;               // правый стик: отклонил, выбрал, отпустил
  if(p.buttons[1]?.pressed&&wheel.on&&wheel.src=='pad'){wheel.on=false;padLock=true}if(!far)padLock=false;if(padLock)return; // B: отмена
  if(far){if(!wheel.on)open('pad');if(wheel.src=='pad')pt(a,b,.5)}else if(wheel.src=='pad')fire()}

// ---------- рисование ----------
const el=(X,Y,a,b,c,r=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(X,Y,a,b,r,0,7);x.fill()};
const rr=(X,Y,w,h,r,c)=>{x.fillStyle=c;x.beginPath();x.roundRect(X,Y,w,h,r);x.fill()};
const ln=(p,w,c)=>{x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()};
const eye=(X,Y,r=2)=>{el(X,Y,r,r,'#1d2f35');el(X+r*.3,Y-r*.35,r*.35,r*.35,'#fff')};
function wave(X,Y,w,f,c,ph=0,a=6,lw=2.6){const p=[];for(let i=0;i<=40;i++){const u=i/40;p.push([X-w/2+u*w,Y+Math.sin(u*f*6.283+ph)*a*Math.sin(u*3.1416)])}ln(p,lw,c)}
function sky(){x.fillStyle='#c9efe4';x.fillRect(0,0,640,360);el(520,66,30,30,'#fff3b8');
  for(const [X,Y,k] of [[120,50,1],[330,84,.7],[590,120,.8]]){const u=(X+clock*3*k)%760-60;x.globalAlpha=.8;el(u,Y,26*k,9*k,'#fff');el(u+16*k,Y-7*k,15*k,10*k,'#fff');x.globalAlpha=1}
  for(const [X,a,b,c] of [[90,190,120,'#a9dfce'],[430,260,150,'#a9dfce'],[640,170,130,'#9ad5c3'],[250,170,80,'#9ad5c3']])el(X,360,a,b,c);
  // ограда зоопарка вдали
  for(let i=0;i<41;i++)rr(i*16+2,232,3,70,1.5,'#86c5b3');rr(0,240,640,4,2,'#86c5b3');rr(0,284,640,4,2,'#86c5b3')}
function water(R){for(const w of R.water||[]){const X=w[0]*T,Y=w[1]*T,W=w[2]*T;x.fillStyle='#3aa6c9';x.beginPath();x.moveTo(X,Y+w[3]*T);
  for(let i=0;i<=W;i+=5)x.lineTo(X+i,Y+Math.sin(i*.09+clock*2)*2);x.lineTo(X+W,Y+w[3]*T);x.lineTo(X,Y+w[3]*T);x.fill();
  x.globalAlpha=.35;for(let i=0;i<3;i++)rr(X+14+(i*53+clock*7)%(W-40),Y+14+i*12,22,2.5,1,'#fff');x.globalAlpha=1}}
function ground(R){const inS=(a,b)=>R.solid.some(c=>a>=c[0]&&a<c[0]+c[2]&&b>=c[1]&&b<c[1]+c[3]);
  burrows(R,inS);
  for(const c of R.solid){x.fillStyle='#2f5661';x.fillRect(c[0]*T,c[1]*T,c[2]*T+.5,c[3]*T+.5)}
  for(let b=0;b<18;b++)for(let a=0;a<32;a++)if(inS(a,b)){const h=(a*37+b*91)%17;if(h<4)rr(a*T+3+h,b*T+7+h,7,3,1.5,'#3b6673');
    if(b&&!inS(a,b-1)){x.fillStyle='#4fbf7d';x.fillRect(a*T-.3,b*T,T+.6,5);for(let i=0;i<3;i++)el(a*T+3+i*7,b*T+5,3.6,2.6+((h+i)%3)*.8,'#4fbf7d')}}}
function burrows(R,inS){const wet=(a,b)=>(R.water||[]).some(c=>a>=c[0]&&a<c[0]+c[2]&&b>=c[1]),is=(a,b)=>a>=0&&a<32&&b>0&&b<17&&!inS(a,b)&&!wet(a,b)&&inS(a,b-1)&&inS(a,b+1);
  for(let b=1;b<17;b++)for(let a=0;a<32;a++)if(is(a,b)){const X=a*T,Y=b*T;x.fillStyle='#1b3138';x.fillRect(X-.3,Y-.3,T+.6,T+.6);
    for(const q of [-1,1])if(!is(a+q,b)&&!inS(a+q,b)){const E=q<0?X-.3:X+T+.3;x.fillStyle='#2f5661';x.beginPath();x.moveTo(E,Y-1);x.lineTo(E-q*11,Y-1);x.quadraticCurveTo(E-q*1,Y,E,Y+11);x.fill(); // скруглённый вход
      ln([[E-q*11,Y+.5],[E-q*4,Y+3],[E-q*.5,Y+11]],2,'#5f8b95')}}}
function giraffe(d,g){const a=g.a,q=d.dir,[hx,hy]=headOf(d,a),px=d.x,py=d.y,Y='#f7b92e',B='#b86a24',bob=Math.sin(clock*2)*.6;
  const cx=px-q*25,wt=(ROOMS[room].water||[]).find(w=>cx>w[0]*T&&cx<(w[0]+w[2])*T);let ft=358;
  for(const c of ROOMS[room].solid)if(cx>c[0]*T&&cx<(c[0]+c[2])*T&&c[1]*T>py+20)ft=Math.min(ft,c[1]*T);
  if(wt&&ft==358){ft=Math.max(py+38,wt[1]*T-3);x.save();x.beginPath();x.rect(wt[0]*T,0,wt[2]*T,360);x.clip();x.fillStyle='#2f5661';x.beginPath();x.moveTo(cx-31,ft+3);x.lineTo(cx+31,ft+3);x.lineTo(cx+36,360);x.lineTo(cx-36,360);x.fill();rr(cx-33,ft-2,66,8,4,'#4fbf7d');x.restore()}
  for(const o of [6,16,36,46])ln([[px-q*o,py+20],[px-q*o,ft-3]],6,o==6||o==36?'#dd9c1f':Y);
  ln([[px-q*48,py+8],[px-q*56,py+24+bob]],2.5,B);rr(Math.min(px-q*BACK,px+q*4),py,BACK+4,26,11,Y);
  const nx=6*Math.sin(a)*0,ny=6*Math.cos(a),s0=[px-q*2+nx,py+ny+1],s1=[hx-q*Math.cos(a)*2,hy+6];ln([s0,s1],12,Y);
  for(let i=1;i<6;i++){const u=i/6;el(s0[0]+(s1[0]-s0[0])*u,s0[1]+(s1[1]-s0[1])*u+(i%2?1.5:-1.5),4,3,B,-q*a)}
  for(const [i,j,r] of [[12,9,5],[26,14,6],[39,8,5],[20,20,3.5]])el(px-q*i,py+j,r,r*.75,B);
  rr(hx-17,hy,34,13,[3,3,6,6],Y);rr(hx+(q>0?7:-18),hy+4,11,9,4,'#ffe0a0');el(hx+q*15,hy+7,1,1.3,B);eye(hx+q*4,hy+6,2.1);rr(hx-18,hy-1,36,4,2,B);
  ln([[hx-q*13,hy+7],[hx-q*21,hy+11]],4.5,Y)}
function tree(d){const q=d.dir,t=d.y-d.h;x.strokeStyle='#7a5a4a';x.lineWidth=11;x.lineCap='round';x.beginPath();x.moveTo(d.x-q*2,d.y+2);x.quadraticCurveTo(d.x-q*6,d.y-d.h*.6,d.x+q*4,t+4);x.stroke();
  for(const [a,b,r] of [[-14,-12,17],[6,-22,20],[24,-12,15]])el(d.x+q*a,t+b-6,r*1.15,r,'#3aa86b');for(const [a,b,r] of [[0,-24,9],[18,-20,7]])el(d.x+q*a,t+b-6,r,r*.8,'#58c487');
  // куда бросит: ветка с листом
  ln([[d.x+q*8,t+2],[d.x+q*30,t-3]],4,'#7a5a4a');el(d.x+q*36,t-5,8,4,'#58c487',-q*.4);
  if((ROOMS[room].ele||[]).length&&d.h>LOW)for(const o of [-3,0,3])ln([[d.x-q*3+o-1.5,d.y-LOW-3],[d.x-q*3+o+1.5,d.y-LOW+4]],1.6,'#e3c4a8');
  const Y=d.y-(d.h<90?12:34),u=calm?0:Math.sin(clock*3)*1.2;rr(d.x-17,Y-10,34,20,4,'#4b3427');rr(d.x-15.500,Y-8.500,31,17,3,'#8d6a52');
  ln([[d.x-q*9+q*u,Y+4],[d.x-q*2+q*u,Y-3],[d.x+q*8+q*u,Y-2]],2.8,'#fff');ln([[d.x+q*4+q*u,Y-6],[d.x+q*9+q*u,Y-2],[d.x+q*4+q*u,Y+3]],2.8,'#fff')}
function koala(d,k){const run=k.ph==4,y=k.y+(k.ph>3?-24:16-40*Math.max(0,(k.y-d.y+d.h)/d.h))+(run?6-Math.abs(Math.sin(clock*16))*5:0);
  const X=k.x+(k.ph>2?0:d.dir*3),c='#a7a3c7',dk='#847fa8';el(X,y+7,9,11,c);el(X,y+9,5,7,'#e6e3f5');for(const o of [-1,1]){el(X+o*9,y-9,6,6,dk);el(X+o*9,y-9,3.4,3.4,'#f3c9dc')}
  el(X,y-4,10,8.5,c);el(X,y-2,2.6,3.6,'#38324f');const bl=!k.ph&&clock%4<2.4;for(const o of [-1,1])bl?ln([[X+o*5-1.6,y-5],[X+o*5+1.6,y-5]],1.5,'#38324f'):eye(X+o*5,y-5,1.7);
  const r=k.ph?12:7;for(const o of [-1,1])ln([[X+o*7,y+3],[X+o*r,y+(k.ph?12:8)]],4.5,dk);
  if(k.at>=0&&(ROOMS[room].ele||[]).length&&low(k,d)){rr(X-2,y-35,4,10,2,'#ff5d8f');el(X,y-21.500,2.2,2.2,'#ff5d8f')}} // невысоко: топот её стряхнёт
function elephant(d,e){const c='#7f9fd6',k='#6484bf',X=d.x,Y=d.y,up=e.t>.58?Math.min(1,(.7-e.t)*11)*15:0,b=e.t>.48&&e.t<.58?3:0;
  x.save();x.translate(0,b);for(const o of [-22,14])rr(X+o,Y-28,12,28-b,4,k);rr(X-14,Y-28,13,28-b,4,c);
  el(X,Y-42,36,25,c);ln([[X-34,Y-46],[X-42,Y-28]],2.5,k);rr(X+20,Y-30-up,13,28,5,c);
  el(X+34,Y-54-up*.3,18,17,c);el(X+22,Y-52-up*.3,12,16,k,.15);
  ln([[X+48,Y-50-up*.3],[X+56,Y-36-up*.6],[X+54,Y-20-up*1.3],[X+61,Y-16-up*1.8]],8,c);ln([[X+45,Y-42-up*.3],[X+53,Y-40-up*.3]],3.5,'#fff');eye(X+40,Y-58-up*.3,2.2);x.restore()}
function chud(b){const v=b.vx,w=Math.abs(v)>1&&b.gnd,k=w?Math.sin(clock*16):0,st=b.gnd?1-sq*.25:1+Math.min(.18,Math.abs(b.vy)/1800);
  x.save();x.translate(b.x,b.y);if(b.sl)x.rotate(-b.dir*.5);else if(b.fly)x.rotate(Math.sin(clock*9)*.25);x.scale((2-st)*.97,st*1.2);const q=b.dir;
  ln([[-3,-5],[-3-k*3,-1]],3.4,'#a92a58');ln([[3,-5],[3+k*3,-1]],3.4,'#a92a58');rr(-8,-26,16,23,8,'#ff5d8f');rr(-5,-13,10,8,4,'#ff96b6');
  ln([[0,-25],[-q*4,-31],[-q*9+k,-31]],2.4,'#ff5d8f');el(-q*10+k,-31,2.6,2.6,'#ffd23f');
  el(q*1-3.4,-19,3.2,3.6,'#fff');el(q*1+3.4,-19,3.2,3.6,'#fff');el(q*2.2-3.2,-19,1.5,1.9,'#1d2f35');el(q*2.2+3.4,-19,1.5,1.9,'#1d2f35');
  if(mouth>0)el(q*3,-12,3.4,3.6,'#5b1230');else ln([[q*1,-12.5],[q*5,-13]],1.7,'#5b1230');x.restore()}
function dillo(b){const c='#d9825f',k='#a9543a',q=b.dir;x.save();x.translate(b.x,b.y);
  if(b.roll||b.fly||b.held){x.translate(0,-8);x.rotate(b.x*.13);el(0,0,8.5,8.5,c);for(const r of [6,3.3]){x.strokeStyle=k;x.lineWidth=1.6;x.beginPath();x.arc(0,0,r,0,4.6);x.stroke()}}
  else{for(const o of [-4,3])rr(o-1.5,-4,3.4,4,1,'#f0b79a');ln([[-q*8,-4],[-q*14,-2]],2.6,'#f0b79a');el(q*8,-5.5,5.5,3.8,'#f0b79a',q*.25);el(q*6,-10,2,3,'#f0b79a');eye(q*8,-6.5,1.3);
    x.fillStyle=c;x.beginPath();x.ellipse(0,-3,9.5,11,0,Math.PI,0);x.fill();for(const o of [-4,0,4])ln([[o,-12+Math.abs(o)*.4],[o,-4]],1.4,k)}x.restore()}
function crate(b){rr(b.x-9,b.y-18,18,18,2,'#e2b06a');x.strokeStyle='#9a6a33';x.lineWidth=2;x.strokeRect(b.x-8,b.y-17,16,16);ln([[b.x-6,b.y-15],[b.x+6,b.y-3]],2,'#9a6a33')}
function gate(R){if(!R.gate)return;const [gx,gy,h]=R.gate,X=gx*T,o=s.open?1:0;
  gate.k=(gate.k??0)+((o-(gate.k??0))*.2);const hh=h*T*(1-gate.k*.9);
  for(let i=0;i<3;i++)rr(X+2+i*6.5,gy*T,4,hh,2,o?'#8fe3b0':'#ffd23f');rr(X,gy*T-3,T,6,2,INK);}
const plate=R=>{if(!R.gate)return;const p=R.plate,o=s.open;rr(p[0]-10,p[1]-(o?2:5),20,o?3:6,2,o?'#8fe3b0':'#ffd23f')};
function sign(R){const [X,Y]=R.exit;if(X<320){x.save();x.translate(2*X,0);x.scale(-1,1);R={exit:[X,Y]}}ln([[X+16,Y],[X+16,Y-34]],3.5,'#7a5a4a');rr(X-2,Y-46,32,17,3,'#fff3d6');const u=Math.sin(clock*4)*1.5;ln([[X+5+u,Y-37.5],[X+21+u,Y-37.5]],3,'#ff5d8f');ln([[X+16+u,Y-42],[X+21+u,Y-37.5],[X+16+u,Y-33]],3,'#ff5d8f');if(X<320)x.restore()}
function drawWheel(){if(!wheel.on)return;const c=s.b[0],k=Math.max(1,Math.min(1.5,560/cv.clientWidth)),m=72*k+4,X0=Math.max(m,Math.min(640-m,c.x)),Y0=c.y>175?m:360-m,X=0,Y=0;Object.assign(wc,{X:X0,Y:Y0,k}); // подальше от чудика, чтобы не закрывать действие
  x.fillStyle='#14323a38';x.fillRect(0,0,640,360);x.save();x.translate(X0,Y0);x.scale(k,k);
  for(let i=0;i<4;i++){if(!kinds(i).length)continue;const a=-Math.PI/2+i*Math.PI/2,on=wheel.sel==i,r=on?68:62;x.fillStyle=on?'#fffaf0':'#1d4a53';x.beginPath();x.arc(X,Y,r,a-.74,a+.74);x.arc(X,Y,20,a+.7,a-.7,true);x.fill();
    if(!known[i]){el(X+Math.cos(a)*43,Y+Math.sin(a)*43,3,3,'#3d757e');continue}
    const col=COL[i];wave(X+Math.cos(a)*43,Y+Math.sin(a)*43,34,FR[i],col,clock*(on?9:2),on?8:6);
    if(!coarse){const A=X+Math.cos(a)*27,B=Y+Math.sin(a)*27;x.save();x.translate(A,B);x.rotate(a);x.fillStyle=on?'#1d4a53':'#eafaf4';x.beginPath();x.moveTo(5,0);x.lineTo(-3,-5);x.lineTo(-3,5);x.fill();x.restore()}}
  el(X,Y,15,15,'#ff5d8f');eye(X-4,Y-3,2.2);eye(X+4,Y-3,2.2);
  if(wheel.sel<0){ln([[X-4,Y+5],[X+4,Y+5]],2,'#5b1230')}else el(X,Y+6,3.4,3.8,'#5b1230');x.restore()} // рот закрыт: отпустишь, и будет тишина
// предпросмотр: что будет, если отпустить колесо прямо сейчас (только для уже знакомых звуков)
function preview(){const n=wheel.on?wheel.sel:-1;if(n<0||!known[n])return;const R=ROOMS[room],a=clone(s),b=clone(s),N=n==2?170:n==0&&s.k.some(k=>k.ph)?130:78,path=s.b.map(()=>[]),kp=s.k.map(()=>[]),dif=s.b.map(()=>0),at=Math.min(N-1,((clock*1.1)%(N*DT+.5))/DT|0);
  b.cd=0;for(let i=0;i<N;i++){step(a,0,-1);step(b,0,i?-1:n);b.b.forEach((q,j)=>{path[j].push({...q});dif[j]=Math.max(dif[j],Math.hypot(q.x-a.b[j].x,q.y-a.b[j].y))});b.k.forEach((q,j)=>kp[j].push({...q}))}
  if(n==1)(R.gir||[]).forEach((d,i)=>{const g=s.g[i];if(g.to<0){const h=headOf(d,[0,Math.PI/4,Math.PI/2][(g.st+1)%3]);x.globalAlpha=.55;ln([[d.x,d.y+5],[h[0],h[1]+6]],11,COL[1]);el(h[0],h[1]+6,13,7,COL[1]);x.globalAlpha=1}});
  // топот стряхнёт коалу: стрелка к новому дереву
  if(n==0)b.k.forEach((k,i)=>{const o=trees(R)[k.at];if(!o||k.at==s.k[i].at)return;const X=s.k[i].x,q=Math.sign(o.x-X);x.globalAlpha=.9;for(let u=14;u<Math.abs(o.x-X)-14;u+=12)el(X+q*u,o.y-9,3,3,'#fff');
    x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.arc(o.x+o.dir*3,o.y-o.h+20,15,0,7);x.stroke();x.globalAlpha=1});
  const dot=(X,Y)=>{el(X,Y,4.3,4.3,INK);el(X,Y,3,3,'#fff')};
  if(n==2||n==0)kp.forEach((p,j)=>{if(n==0&&p[N-1].at==s.k[j].at)return;const k=p[at];x.globalAlpha=.6;koala(trees(R)[k.at]||{x:k.x,y:k.y,h:1,dir:1},k);x.globalAlpha=1});
  path.forEach((p,j)=>{if(dif[j]<5)return;for(let i=3;i<N;i+=N>78?8:5)if(!p[i].held||j)dot(p[i].x,p[i].y-p[i].h/2);const e=p[N-1],q=p[at];
    x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();const up=e.k=='chud'?6:0;x.roundRect(e.x-e.w/2-2,e.y-e.h-2-up,e.w+4,e.h+4+up,5);x.stroke();x.globalAlpha=.8;q.k=='crate'?crate(q):q.k=='dillo'?dillo(q):chud(q);x.globalAlpha=1})}
// ---------- обучение: один шаг за раз, картинками клавиш ----------
function lesson(){if(!playing||edit||demo||end||next!=null||s.dead||s.win)return null;const R=ROOMS[room],n=[1,0,2,3].find(can);
  if(!learn.walk)return'walk';if(frozen)return'slow';if(airT>0)return'air';
  if(learn.wheel<2&&n!=null)return!wheel.on?(s.g.some(g=>g.to>=0)||pend>=0?null:'hold'):wheel.sel<0?'pick':'fire';
  return wheel.on&&slowTip?'wait':null}
const KEYW={space:104,L:30,R:30,U:30,D:30,call:104};
function key(k,X,Y,dn){const w=KEYW[k];rr(X,Y-13,w,30,7,'#7fb0a8');rr(X,Y-15+(dn?4:0),w,27,7,dn?'#ff5d8f':'#eafaf4');const c=dn?'#2b0715':'#143a40',y=Y-1.500+(dn?4:0);
  if(w>40){x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';x.font='800 14px Rubik,sans-serif';x.fillText(k=='call'?'Позвать':'ПРОБЕЛ',X+w/2,y+1)}
  else{x.save();x.translate(X+15,y);x.rotate({R:0,D:1.5708,L:3.1416,U:-1.5708}[k]);ln([[-6,0],[6,0]],3,c);ln([[2,-4.500],[6.500,0],[2,4.500]],3,c);x.restore()}}
function tip(p){x.font='500 17px Rubik,sans-serif';const W=q=>{x.font='500 17px Rubik,sans-serif';return Array.isArray(q)?KEYW[q[0]]:x.measureText(q).width},w=p.reduce((a,q)=>a+W(q),(p.length-1)*9)+32,Y=332;let X=320-w/2;rr(X,Y-23,w,46,14,'#143a40f2');X+=16;
  for(const q of p){const d=W(q);if(Array.isArray(q))key(q[0],X,Y,q[1]);else{x.font='500 17px Rubik,sans-serif';x.textAlign='left';x.textBaseline='middle';x.fillStyle='#eafaf4';x.fillText(q,X,Y+1)}X+=d+9}x.textBaseline='alphabetic'}
function teach(){const l=lesson();if(!l)return;const c=s.b[0],n=[1,0,2,3].find(can),t=clock%1.6,dn=t>.5,A=['U','R','D','L'][n],hold=wheel.on&&!wheel.stay;
  const walk=()=>{if(coarse)return;const q=clock%2<1;key('L',Math.max(3,c.x-54),c.y-16,q);key('R',c.x+24,c.y-16,!q)};
  if(l=='walk'){walk();tip(coarse?['Ходить: кнопки внизу',['L',dn],['R',!dn]]:[['L',clock%2<1],['R',clock%2>=1],'ходить'])}
  if(l=='air'){walk();tip(['Ты в воздухе! Держи',['L',dn],'или',['R',dn],'и лети в сторону'])}
  if(l=='hold')tip(coarse?['Нажми',['call',dn]]:['Нажми и держи',['space',dn]]);
  if(l=='pick')tip(coarse||wheel.src!='key'?['Выбери звук в колесе']:hold?['Держи',['space',true],'и нажми',[A,dn]]:['Теперь нажми',[A,dn]]);
  if(l=='fire')tip(wheel.src!='key'?['Призрак показывает, что будет. Отпусти, чтобы позвать']:hold?['Призрак показывает, что будет. Отпусти',['space',!dn]]:['Призрак показывает, что будет. Нажми',['space',dn]]);
  if(l=='slow')tip(['Стоп! Время можно замедлить. Открой колесо:',[coarse?'call':'space',dn]]);
  if(l=='wait')tip(['Пока колесо открыто, время почти стоит. Не спеши'])}
function draw(){const R=ROOMS[room],w=cv.clientWidth*devicePixelRatio|0,h=w*9/16|0;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
  x.setTransform(w/640,0,0,w/640,0,0);sky();if(shake>0&&!calm)x.translate(Math.sin(clock*90)*shake*5,Math.cos(clock*70)*shake*6);
  trees(R).forEach(tree);(R.ele||[]).forEach((d,i)=>elephant(d,s.e[i]));sign(R);
  gate(R);water(R);ground(R);plate(R);(R.gir||[]).forEach((d,i)=>giraffe(d,s.g[i]));
  for(const b of s.b.slice(1))b.k=='crate'?crate(b):dillo(b);if(!s.dead)chud(s.b[0]);s.k.forEach(k=>koala(trees(R)[k.at]||{x:k.x,y:k.y,h:1,dir:1},k));
  for(const f of fx){const u=f.t/f.d;x.globalAlpha=1-u;if(f.k=='w'){for(let i=0;i<2;i++){x.strokeStyle=f.c;x.lineWidth=3;x.beginPath();const n=60,r=(f.r||90)*(u*.9+i*.12);for(let j=0;j<=n;j++){const a=j/n*6.2832,q=r+Math.sin(a*f.f*4)*3;x.lineTo(f.x+Math.cos(a)*q,f.y+Math.sin(a)*q)}x.stroke()}}
    else if(f.k=='f'){const c=s.b[0],e=Math.max(0,u*1.6-.6),q=e*e*(3-2*e);x.globalAlpha=1;wave(f.x+(c.x-f.x)*q,f.y+(c.y-14-f.y)*q-Math.sin(q*3.14)*30,46-q*20,f.f,f.c,clock*10,10-q*4,4.5)}
    else if(f.k=='n')wave(f.x,f.y-u*10,30,f.f,f.c,clock*10,7,3);else el(f.x+f.vx*f.t,f.y+f.vy*f.t+260*f.t*f.t,f.r,f.r,f.c)}x.globalAlpha=1;
  if(end){x.fillStyle='#143a40d9';x.fillRect(0,0,640,360);x.fillStyle='#eafaf4';x.textAlign='center';x.font='800 34px Rubik,sans-serif';x.fillText('Весь зоопарк пройден',320,150);x.font='500 16px Rubik,sans-serif';x.fillText('Выбери любую комнату внизу, чтобы поискать другое решение',320,182);for(let i=0;i<4;i++)wave(200+i*80,225,56,FR[i],COL[i],clock*4,9,4)}
  if(edit&&G.over)G.over(x);
  drawWheel();preview();teach();
  if(wipe>0&&!edit){const c=s.b[0];x.fillStyle='#143a40';x.beginPath();x.rect(-20,-20,680,400);x.arc(c.x,c.y-13,Math.max(0,(1-wipe)*720),0,6.2832,true);x.fill('evenodd')}}

// ---------- события ----------
const puff=(X,Y,c,n,v=90)=>{for(let i=0;i<n;i++)fx.push({k:'p',x:X,y:Y,vx:(Math.random()-.5)*v*2,vy:-Math.random()*v,r:2+Math.random()*3,c,t:0,d:.6})};
let deadT=0;
function events(){const R=ROOMS[room],c=s.b[0];for(const e of s.ev){const n=e[1];
  if(e[0]=='call'){CALL[n]();mouth=.35;fx.push({k:'w',x:c.x,y:c.y-14,f:FR[n],c:known[n]?COL[n]:'#fff',t:0,d:.6,r:150})}
  if(e[0]=='ans'){ANS[n]();const d=spot(n,e[2]);fx.push({k:'n',x:d[0],y:Math.max(16,d[1]),f:FR[n],c:COL[n],t:0,d:1})}
  if(e[0]=='stomp'){shake=.8;tone(75,32,.35,'sine',.8);for(const d of R.ele)puff(d.x+27,d.y,'#fff',10)}
  if(e[0]=='slide')tone(700,260,.3,'sine',.14);if(e[0]=='whee'){tone(300,760,.25,'sine',.2);puff(n,e[2],'#fff',5)}
  if(e[0]=='grab')tone(300,420,.1,'triangle',.18);if(e[0]=='shake'){tone(700,240,.22,'triangle',.2);puff(e[1],e[2]+10,'#58c487',8,70)}if(e[0]=='throw')tone(320,900,.22,'sine',.2);
  if(e[0]=='land'){sq=1;tone(140,80,.1,'triangle',.25)}if(e[0]=='bonk')tone(180,110,.09,'square',.07);
  if(e[0]=='open'){tone(523,523,.12,'triangle',.2);tone(784,784,.2,'triangle',.2,.1)}if(e[0]=='shut')tone(400,260,.15,'triangle',.15);
  if(e[0]=='splash'){tone(500,120,.3,'sine',.3);puff(n,e[2],'#d9f6ff',16,130);if(s.dead)deadT=.7}
  if(e[0]=='win'){[523,659,784,1046].forEach((f,i)=>tone(f,f,.22,'triangle',.18,i*.09));if(room=='ed'){demo=null;setTimeout(()=>G.onWin&&G.onWin(),700);continue}
    done[ROOMS[room].name]=1;save();if(room==ROOMS.length-1)end=true;else setTimeout(()=>{if(s.win)go(room+1)},500);bar()}}}
let last=0,acc=0,bumpT=0;
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;clock+=dt;pad();
  mouth=Math.max(0,mouth-dt);shake=Math.max(0,shake-dt*3);sq=Math.max(0,sq-dt*6);
  for(const f of [...fx])if((f.t+=dt)>=f.d&&f.end)f.end();
  if(playing&&!edit&&next==null)social(dt);fx=fx.filter(f=>f.t<f.d);
  if(next!=null&&(wipe+=dt*(next==room?8:3.5))>=1){wipe=1;load(next);next=null;wdir=-1}else if(next==null)wipe=Math.max(0,wipe-dt*4);
  if(deadT>0&&(deadT-=dt)<=0)go(room);
  if(playing&&!edit&&next==null){const c0=s.b[0],mvn=K.KeyD||K.ArrowRight||K.tR||K.KeyA||K.ArrowLeft||K.tL||padX;
    rollT=!demo&&!learn.slow&&known[0]&&(ROOMS[room].ele||[]).length&&s.b.some(b=>b.k=='dillo'&&b.roll&&b.gnd)?rollT+(frozen?0:dt):0;frozen=rollT>.3&&!wheel.on&&pend<0&&learn.wheel>1; // первый раз: останавливаем время и показываем, как его замедлить
    if(!demo&&!learn.air&&!c0.gnd&&c0.hc>0&&c0.vy<0&&c0.air>.14&&!mvn&&!wheel.on)airT||=6;if(airT>0&&(airT-=dt,mvn||airT<=0||wheel.on)){airT=0;learn.air=1;save()}
    if(!learn.walk&&mvn&&!wheel.on&&(walked+=dt)>.35){learn.walk=1;save()}
    acc+=dt*(frozen||wheel.on&&learn.wheel<2?0:airT>0?.05:wheel.on?.1:1);                            // при открытом колесе время почти стоит
    while(acc>=DT){acc-=DT;if(demo){const a=demo[demo.f/6|0];if(a){step(s,a[0],demo.f%6?-1:a[1]);demo.f++;events()}else{step(s,0,-1);events()}continue}
      const mv=wheel.on&&wheel.src=='key'?0:Math.sign((K.KeyD||K.ArrowRight||K.tR?1:0)-(K.KeyA||K.ArrowLeft||K.tL?1:0)+padX);
      // зов не теряется, если зверь ещё занят: ждёт до полусекунды
      const busy=s.cd>0||pend==0&&s.e.some(e=>e.t>0)||pend==1&&s.g.some(g=>g.to>=0)||pend==2&&s.k.some(k=>k.ph);
      let c=-1;if(pend>=0&&(!busy||(pendT-=DT)<=0)){c=pend;pend=-1}const bx=s.b[0].x;step(s,mv,c);events();bumpT-=DT;const h=s.b[0];
      if(mv&&h.gnd&&!h.on&&bumpT<=0&&Math.abs(h.x-bx)<.1){const S=ROOMS[room].solid,a=Math.floor((h.x+mv*11)/T),b=Math.round(h.y/T)-1,q=(a,b)=>S.some(c=>a>=c[0]&&a<c[0]+c[2]&&b>=c[1]&&b<c[1]+c[3]);
        if(!q(a,b)&&q(a,b-1)){bumpT=.9;sq=1;tone(190,110,.1,'triangle',.2);puff(h.x+mv*9,h.y-25,'#ffd23f',6,45)}}}}
  $('ts').className=learn.wheel<2&&playing&&can(1)?'new':'';
  draw()}
load(Math.min(room,ROOMS.length-1));requestAnimationFrame(frame);
window.__zoo={get s(){return s},load};
Object.assign(G,{cv,go,load,begin,bar,play(list){load('ed');wipe=0;if(list){demo=list;demo.f=0}cv.focus()},setEdit(v){edit=v;wheel.on=false;if(v){next=null;deadT=0;load('ed')}}});
Object.defineProperty(G,'edit',{get:()=>edit});
window.GAME=G;
}
