{
const {T,DT,L,BACK,ROOMS,make,step,headOf,trees,low,LOW,clone,hit,landAt}=ZOO,$=i=>document.getElementById(i),cv=$('c');let x=cv.getContext('2d');
const PAPER=!/[?&]old/.test(location.search),NEW=/[?&]new/.test(location.search)&&ZOO.DRAFTS.length>0; // бумажный вид на рисунках Kenney (CC0); ?old: прежний плоский, ?new: черновики комнат
const BOX=/[?&]box/.test(location.search),BIG=/[?&]big/.test(location.search),HARD=!BIG&&!/[?&](box|new|map|edit|v1)/.test(location.search),FREE=BOX||HARD||BIG; // ?box: песочница, ?v1: прежняя игра. FREE: никаких подсказок
if(BOX)ROOMS.splice(0,99,...ZOO.BOX);if(HARD)ROOMS.splice(0,99,...ZOO.HARD);if(BIG)ROOMS.splice(0,99,...ZOO.BIG);const hipo=()=>!!RR()?.hip; // песочница: бегемот и мышь, без цели
if(NEW)ROOMS.push(...ZOO.DRAFTS);
// карта вместо таблицы комнат: черновик по адресу ?map, прогресс у неё свой
const MAP=/[?&]map/.test(location.search),STORE=MAP?'zoo4':BIG?'zoo6':HARD?'zoo5':'zoo3',LAST=ROOMS.length;let at=null,near=null;
if(MAP){for(const r of ZOO.DRAFTS){const h=r.home;if(h&&!ROOMS.some(q=>q.name==r.name)){ROOMS.push(r);ZOO.MAP.find(m=>m.name==h[0]).doors.push([h[1],h[2],r.name,1])}}ROOMS.push(...ZOO.MAP)}
const count=R=>R.doors.filter(d=>done[d[2]]).length,total=()=>Object.keys(done).filter(n=>ROOMS.some(r=>r.name==n)).length;
const toDoor=name=>{const i=ROOMS.findIndex(r=>r.map&&r.doors.some(d=>d[2]==name));if(i<0)return;const d=ROOMS[i].doors.find(d=>d[2]==name);at=[d[0],d[1]];go(i)};
const enter=()=>{if(near&&next==null){tone(330,520,.14,'triangle',.18);go(ROOMS.findIndex(r=>r.name==near[2]))}};
function stage(R){ // кто уже на воле
  const f=R.need&&count(R)>=R.need;for(const k in R.free||{})R[k]=f?R.free[k]:[];
  if(R.gates){R.solid=total()>=R.gates?[[0,14,32,4]]:[[0,14,32,4],[16,0,1,14]];R.exit=total()>=R.gates?[600,280]:[-99,-99]}}
const COL=['#5f8ff5','#f7b92e','#b58cf0','#f2764f'],FR=[1,2,3.5,6];           // цвет и частота волны: слон, жираф, коала, броненосец
const INK='#24434b',calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let edit=false,demo=null,hum=4,G={};
const RR=()=>s&&s.i==room&&s.g?ZOO.RM(s):ROOMS[room]; // комната с повёрнутыми жирафами
let s,room=0,done={},known=[0,0,0,0],fx=[],shake=0,wipe=1,wdir=-1,next=null,clock=0,end=false,mouth=0,sq=0;
// чему игрок уже научился: ходить, звать через колесо (раз), летать от топота, ловить момент при медленном времени
let learn={walk:0,wheel:0,air:0,slow:0},walked=0,slowNow=false,airOn=false,airX=0,tipT=0,tipK='',tall=null,topY=999,drown=false,notes={},toast=0,safe=null;
try{const p=JSON.parse(!MAP&&!HARD&&localStorage.zoo2||'{}'),d=localStorage[STORE]?JSON.parse(localStorage[STORE]):{known:p.known,done:{},room:0};
  if(!localStorage[STORE]){for(const i in p.done||{})done[+i<7?i:+i==7?12:+i+(+i==8?-1:+i==9?1:-2)]=1;if(p.used)learn.walk=1,learn.wheel=2;room=p.room<7?p.room:0}else{done=d.done||{};room=d.room||0;Object.assign(learn,d.learn);notes=d.notes||{}}
  known=d.known||known;if(learn.wheel>8)for(let n=0;n<4;n++)if(known[n]&&learn['s'+n]==null)learn['s'+n]=3; // уже знакомые звери
  const OLD=['Мостик и лифт','Бросок','Нора','Топот','В такт','Горка','Все вместе','Высокая дверь','Другое дерево','Туда и обратно','Сквозняк','Пересадка','Навстречу']; // раньше прогресс хранился по номерам
  for(const k of Object.keys(done))if(OLD[k]){done[OLD[k]]=1;delete done[k]}
  room=localStorage[STORE]||p.room?Math.max(0,ROOMS.findIndex(r=>r.name==(typeof room=='number'?OLD[room]:room))):0 // новый игрок начинает с первой
  }catch(e){}
const save=()=>{if(NEW||BOX)return;try{localStorage[STORE]=JSON.stringify({done,known,learn,notes,room:ROOMS[room=='ed'?0:room].name})}catch(e){}};
function load(i){if(i!==room)logT=0;room=i;past=[];lastMv=0;if(ROOMS[i]?.map)stage(ROOMS[i]);voice3();s=make(i);if(at&&ROOMS[i]?.map){Object.assign(s.b[0],{x:at[0],y:at[1]})}at=null;near=null;pend=-1;demo=null;meet=[0,1,2,3].filter(n=>kinds(n).length&&!known[n]);meetT=.7;slowNow=airOn=false;tall=null;safe=null;topY=999;tipT=0;if(drown){drown=false;tipK='steer';tipT=6}fx=[];end=false;save();bar();if(typeof cam!='undefined'){cam.far=false;cam.z=1;aimCam()}if($('zo'))$('zo').hidden=!wide()}
// знакомство: незнакомый зверь поёт, волна летит к чудику и появляется в колесе
let meet=[],meetT=0;
const kinds=n=>{const R=RR();return n==3?s.b.map((b,i)=>b.k=='dillo'||b.k=='hippo'&&!b.cage?i:-1).filter(i=>i>=0):((n==0?R.ele:n==1?R.gir:R.koa)||[]).map((_,i)=>i)};
const can=n=>n>=0&&n<4&&!!known[n]&&kinds(n).length>0; // звук есть в колесе, только если такой зверь есть в комнате
const spot=(n,i)=>{const R=RR(),d=n==0?s.e[i]:n==1?R.gir[i]:n==2?s.k[i]:s.b[i];if(n==1){const h=headOf(d,s.g[i].a);return[h[0],Math.max(16,h[1]-16)]}
  return n==0?[d.x+34,d.y-84]:n==2?[d.x,Math.max(16,d.y-14)]:[d.x,d.y-(d.k=='hippo'?46:24)]};
function social(dt){if(meet.length&&(meetT-=dt)<=0){const n=meet.shift();meetT=1.2;ANS[n]();kinds(n).forEach((i,j)=>{const [X,Y]=spot(n,i);fx.push({k:'f',x:X,y:Y,f:FR[n],c:COL[n],t:0,d:1.3,end:j?0:()=>{known[n]=1;save();CALL[n]();fx.push({k:'w',x:s.b[0].x,y:s.b[0].y-14,f:FR[n],c:COL[n],t:0,d:.5,r:40})}})})}
  if((hum-=dt)<0){hum=3+Math.random()*3;const a=[0,1,2,3].filter(n=>known[n]&&kinds(n).length);if(a.length){const n=a[Math.random()*a.length|0],k=kinds(n),[X,Y]=spot(n,k[Math.random()*k.length|0]);fx.push({k:'n',x:X,y:Y,f:FR[n],c:COL[n],t:0,d:1.6})}}}
function go(i){if(next==null){next=i;wdir=1}}
// отмена: возвращает к мигу перед последним зовом. Запись: >x и <x дошёл до x, 1-4@x позвал, z отменил, r заново, X погиб, W прошёл, точка: думал ещё 5 секунд
let past=[],lastMv=0,logs={},logT=0;try{logs=JSON.parse(localStorage.buzzooLog2||'{}')}catch(e){}
const rec=c=>{if(!FREE||edit||demo)return;const n=ROOMS[room].name,t=Date.now(),p=logT?Math.min(9,(t-logT)/5000|0):0;logT=t;logs[n]=((logs[n]||'')+'.'.repeat(p)+c+' ').slice(-5000);try{localStorage.buzzooLog2=JSON.stringify(logs)}catch(e){}};
const undo=()=>{if(!FREE||edit||next!=null)return;if(!past.length)return again();s=past.pop();rec('z');s.ev=[];pend=-1;deadT=0;wheel.on=false;arm=0;fx=[];topY=999;tone(300,240,.08,'sine',.12)},again=()=>{if(RR().map)return;rec('r');go(room)};
function bar(){if(MAP){$('rooms').innerHTML=RR()?.map?'':`<button data-map=1>${TR('К карте')}</button>`;$('re').hidden=!!RR()?.map;return}$('rooms').innerHTML=ROOMS.map((r,i)=>`<button data-i="${i}" title="${TR(r.name)}" aria-label="${TR('Комната')} ${i+1}: ${TR(r.name)}" aria-current="${i==room}">${i+1}${done[r.name]?' ✓':''}</button>`).join('')}
$('rooms').onclick=e=>{const b=e.target.closest('button');if(b){if(b.dataset.map)toDoor(RR().name);else go(+b.dataset.i);cv.focus()}};
$('re').onclick=()=>{FREE?again():go(room);cv.focus()};if(FREE){$('un').hidden=$('lg').hidden=false;$('un').onclick=()=>{undo();cv.focus()};$('zo').onclick=()=>{cam.far=!cam.far;cv.focus()};
  $('lg').onclick=async()=>{const t='buzzoo, версия '+document.querySelector('#ver b').textContent+', кадров '+fps.toFixed(0)+'/с, холст '+cv.width+'×'+cv.height+', точек на пиксель '+devicePixelRatio+'\n'+ROOMS.filter(r=>logs[r.name]).map(r=>r.name+': '+logs[r.name]).join('\n'),b=$('lg');let ok=true;try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();ok=document.execCommand('copy');a.remove()}b.textContent=TR(ok?'Скопировано':'Не вышло');setTimeout(()=>b.textContent=TR('Скопировать запись'),1500);cv.focus()}}

// ---------- звук ----------
let ac,out,muted=false,beat=0,nextT=0;
function tone(f,f2,d,type,v,t0=0,wob=0){if(!ac||muted)return;const t=ac.currentTime+t0,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);
  if(wob){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=wob;lg.gain.value=f*.12;l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+d)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)}
const CALL=[()=>tone(82,62,.5,'triangle',.5),()=>tone(175,150,.42,'sine',.4),()=>tone(330,250,.35,'triangle',.22,0,18),()=>{for(let i=0;i<3;i++)tone(1050,1350,.07,'sine',.14,i*.08)}];
const ANS=[()=>tone(70,120,.35,'sawtooth',.12,.12),()=>tone(130,165,.4,'sine',.35,.12),()=>tone(210,140,.35,'sawtooth',.09,.12,25),()=>tone(800,1500,.12,'sine',.12,.12)];
// бегемот в круге на месте броненосца, но цвет, волна и голос у него свои
const D3=[COL[3],FR[3],CALL[3],ANS[3]],H3=['#e07fb4',1.4,()=>{for(let i=0;i<2;i++)tone(120,86,.16,'triangle',.45,i*.17)},()=>{for(let i=0;i<3;i++)tone(98-i*8,70,.13,'sawtooth',.13,.1+i*.13)}],voice3=()=>{[COL[3],FR[3],CALL[3],ANS[3]]=hipo()?H3:D3};
const SCALE=[196,233.1,261.6,293.7,349.2,392],TUNE=[0,-1,2,-1,3,-1,2,4,-1,1,-1,3,0,-1,-1,-1,0,-1,2,-1,4,-1,5,3,-1,2,-1,1,2,-1,-1,-1];
setInterval(()=>{if(!ac||muted||document.hidden)return;const n=ac.currentTime;if(nextT<n)nextT=n+.05;
  while(nextT<n+.25){const k=TUNE[beat%32];if(k>=0)tone(SCALE[k]*2,SCALE[k]*2,.35,'sine',.05,nextT-n);if(beat%8==0)tone(SCALE[(beat/8|0)%4==2?1:0]/2,SCALE[(beat/8|0)%4==2?1:0]/2,.9,'triangle',.07,nextT-n);beat++;nextT+=.22}},90);
const muLabel=()=>$('mu').textContent=TR(muted?'Звук выкл':'Звук вкл');muLabel();TR.changed=()=>{muLabel();bar();cv.focus()};
$('mu').onclick=()=>{muted=!muted;muLabel();$('mu').setAttribute('aria-pressed',muted);cv.focus()};
const SND={},SN={stomp:2,land:3,bonk:2,leaf:2,crate:2,door:2,note:1};
function loadSnd(){for(const n in SN)for(let i=0;i<SN[n];i++)fetch('sound/'+n+i+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>ac.decodeAudioData(b)).then(b=>(SND[n]=SND[n]||[]).push(b)).catch(()=>{})}
function play(n,v=.5,rate=1){const l=SND[n];if(!l||!ac)return false;if(muted)return true;const o=ac.createBufferSource(),g=ac.createGain();o.buffer=l[Math.random()*l.length|0];o.playbackRate.value=rate*(.94+Math.random()*.12);g.gain.value=v;o.connect(g).connect(out);o.start();return true}
let playing=false,mute2=false;
const hush=()=>{if(ac)document.hidden||mute2?ac.suspend():ac.resume()};document.addEventListener('visibilitychange',hush);addEventListener('pointerup',()=>{if(ac&&ac.state!='running')hush()}); // свернули игру: тишина
const begin=()=>{if(playing)return;$('start').hidden=true;playing=true;try{ac=new AudioContext();out=ac.createGain();out.gain.value=.7;out.connect(ac.destination);loadSnd()}catch(e){}cv.focus()};
$('start').onclick=begin;
$('all').onclick=()=>{known=FREE?[1,1,1,1]:[0,0,0,0];done={};learn={walk:0,wheel:0,air:0,slow:0};walked=0;notes={};G.notes=notes;G.known=known;go(0);cv.focus()};

// ---------- ввод ----------
// колесо: вверх, вправо, вниз, влево = 4 звука от низкого к высокому
const K={},wheel={on:false,sel:-1,src:'',x:0,y:0,t:0,code:''},wc={X:0,Y:0,k:1},coarse=matchMedia('(pointer:coarse)').matches;let pend=-1,pendT=0,arm=0,tap=0;
const DIRK={ArrowUp:2,KeyW:2,ArrowRight:1,KeyD:1,ArrowDown:0,KeyS:0,ArrowLeft:3,KeyA:3},POS=[2,1,0,3],HOLD=.16; // коала сверху, слон снизу: как в жизни
const say=k=>{tipK=k;tipT=2.6};
const open=(src,sel=-1,code='')=>{tipT=0;Object.assign(wheel,{on:true,sel,src,swipe:false,t:performance.now(),code})},call=n=>{if(!can(n)||demo)return;pend=n;pendT=.5;if(slowNow&&n==0){learn.slow=1;save()}},
  fire=()=>{if(wheel.on){wheel.on=false;if(can(wheel.sel)){call(wheel.sel);learn.wheel++;save()}else if(wheel.src=='key')say('none')}};
// Пробел: зажал, выбрал стрелкой, отпустил. Быстрое нажатие ничего не делает. Стрелки, нажатые при открытом колесе, чудика не двигают, пока их не отпустишь.
const skip={};
addEventListener('keydown',e=>{if(!playing||edit||G.pause||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const c=e.code;
  if(c=='Space'&&e.target.tagName=='BUTTON'&&e.target.id!='start')return;
  if(c=='Space'||c in DIRK)e.preventDefault();if(e.repeat)return;
  if(c in DIRK&&(arm||wheel.on&&wheel.src=='key')){skip[c]=true;if(!wheel.on){arm=0;open('key')}if(can(DIRK[c]))wheel.sel=DIRK[c];return}
  K[c]=true;if(c in DIRK&&POS[DIRK[c]]%2)tap=POS[DIRK[c]]==1?1:-1;
  if(MAP&&near&&!wheel.on&&(DIRK[c]==2||c=='Enter'))enter();
  if(c=='Space'){if(!wheel.on&&!demo)arm=clock||.001}
  else if(c=='Escape'||c=='Backspace'){if(wheel.on){wheel.on=false;e.preventDefault()}else if(MAP&&!RR().map&&c=='Escape')toDoor(RR().name)}
  else if(/^(Digit|Numpad)[1-4]$/.test(c)){const n=+c.slice(-1)-1;if(can(n)&&!demo){if(wheel.on)wheel.sel=n;else open('num',n,c)}}
  else if(c=='KeyR')again();else if(c=='KeyZ')undo();else if(c=='KeyV'&&wide())cam.far=!cam.far;else if(c=='KeyM')$('mu').click()});
addEventListener('keyup',e=>{const c=e.code;K[c]=skip[c]=false;
  if(c=='Space'){if(arm){arm=0;if(!wheel.on)say('hold')}else if(wheel.on&&wheel.src=='key')fire()}
  else if(wheel.on&&wheel.src=='num'&&wheel.code==c)fire()});
addEventListener('blur',()=>{for(const k in K)K[k]=false;wheel.on=false;arm=0});
const pt=(dx,dy,m)=>{wheel.sel=Math.hypot(dx,dy)<m?-1:Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy<0?2:0);if(!can(wheel.sel))wheel.sel=-1};
// Указатель: зажал, потянул, отпустил. Круг виден, только пока что-то зажато.
let sw=null,swT=0;const any=()=>[0,1,2,3].some(can),atDoor=(e,w,u,d)=>{if(!near)return false;const r=cv.getBoundingClientRect(),X=(e.clientX-r.left)/r.width*640,Y=(e.clientY-r.top)/r.height*360;return Math.abs(X-near[0])<w&&Y<near[1]+d&&Y>near[1]-u},
  swipe=()=>{const q=sw;sw=null;clearTimeout(swT);if(!playing||wheel.on||!any())return;open('ptr');wheel.x=q.x;wheel.y=q.y;wheel.swipe=true;pt(q.dx||0,q.dy||0,18)};
const down=(el,e)=>{if(!playing||edit||demo)return;if(el!=cv)return enter();
  // палец на экране: круг открывается только от зажатия, быстрый свайп зовёт без круга, короткое касание работает только у двери
  if(el==cv&&!wheel.on){if(e.pointerType!='mouse'){cv.setPointerCapture(e.pointerId);sw={x:e.clientX,y:e.clientY,id:e.pointerId};clearTimeout(swT);swT=setTimeout(()=>{if(sw)swipe()},220);return}if(atDoor(e,34,90,6))return enter()}if(wheel.on)return;
  el.setPointerCapture(e.pointerId);open('ptr');wheel.x=e.clientX;wheel.y=e.clientY;wheel.t=performance.now()};
const move=e=>{if(sw&&e.pointerId==sw.id){sw.dx=e.clientX-sw.x;sw.dy=e.clientY-sw.y}if(wheel.on&&wheel.src=='ptr')pt(e.clientX-wheel.x,e.clientY-wheel.y,18)};
const up=e=>{if(sw){const dx=e.clientX-sw.x,dy=e.clientY-sw.y;sw=null;clearTimeout(swT);if(Math.hypot(dx,dy)<24){if(atDoor(e,75,150,60))enter();return}
    pt(dx,dy,24);if(can(wheel.sel)){call(wheel.sel);learn.wheel++;save()}return}if(!wheel.on)return;if(wheel.src=='ptr'){
  if(wheel.swipe)fire();else if(wheel.sel<0&&performance.now()-wheel.t<350&&Math.hypot(e.clientX-wheel.x,e.clientY-wheel.y)<18){wheel.on=false;say(e.pointerType=='mouse'?'mouse':'finger')}else fire()}};
for(const el of [cv,$('ts')]){el.onpointerdown=e=>{if(el!=cv)e.preventDefault();down(el,e)};el.onpointermove=move;el.onpointerup=up;el.onpointercancel=()=>{wheel.on=false;sw=null;clearTimeout(swT)};el.oncontextmenu=e=>e.preventDefault()}
for(const [id,k] of [['tl','tL'],['tr','tR']]){const b=$(id);b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);K[k]=true;tap=k=='tR'?1:-1};b.onpointerup=b.onpointercancel=()=>{K[k]=false};b.oncontextmenu=e=>e.preventDefault()}
let padX=0,padLock=false;
function pad(){padX=0;const p=[...(navigator.getGamepads?.()||[])].find(Boolean);if(!p||!playing)return;
  if(Math.abs(p.axes[0])>.35)padX=Math.sign(p.axes[0]);if(p.buttons[14]?.pressed)padX=-1;if(p.buttons[15]?.pressed)padX=1;
  const a=p.axes[2]||0,b=p.axes[3]||0,far=Math.hypot(a,b)>.55;               // правый стик: отклонил, выбрал, отпустил
  if(p.buttons[1]?.pressed&&wheel.on&&wheel.src=='pad'){wheel.on=false;padLock=true}if(!far)padLock=false;if(padLock)return; // B: отмена
  if(far){if(!wheel.on)open('pad');if(wheel.src=='pad')pt(a,b,.5)}else if(wheel.src=='pad')fire()}

// ---------- рисование ----------
let Q=null;const SOLID=new Set(['#38324f','#1d2f35','#3b3550','#fff','#21153d']),keep=(f,...q)=>{const t=x.getTransform();Q.push(()=>{x.setTransform(t);f(...q)})};
const el=(X,Y,a,b,c,r=0)=>{if(Q&&SOLID.has(c))return keep(el,X,Y,a,b,c,r);x.fillStyle=c;x.beginPath();x.ellipse(X,Y,a,b,r,0,7);x.fill()};
const rr=(X,Y,w,h,r,c)=>{x.fillStyle=c;x.beginPath();x.roundRect(X,Y,w,h,r);x.fill()};
const ln=(p,w,c)=>{if(Q&&SOLID.has(c))return keep(ln,p,w,c);x.strokeStyle=c;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()};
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
  for(const c of R.solid)if(c[1]){x.fillStyle='#2f5661';x.fillRect(c[0]*T,c[1]*T,c[2]*T+.5,c[3]*T+.5)}
  for(const c of R.solid)if(!c[1]){const X=c[0]*T,W=c[2]*T,H=c[3]*T;x.fillStyle='#b9796a';x.fillRect(X,0,W,H);x.strokeStyle='#8c5449';x.lineWidth=1.6;x.beginPath(); // стена до потолка: кирпич
    for(let y=0;y<=H;y+=10){x.moveTo(X,y);x.lineTo(X+W,y);for(let q=y/10%2?0:10;q<=W;q+=20)if(y<H&&q>0&&q<W){x.moveTo(X+q,y);x.lineTo(X+q,y+10)}}x.stroke();x.lineWidth=2.5;x.strokeRect(X+1,-5,W-2,H+4)}
  const brick=(a,b)=>R.solid.some(c=>!c[1]&&a>=c[0]&&a<c[0]+c[2]&&b<c[3]);
  for(let b=0;b<18;b++)for(let a=0;a<32;a++)if(inS(a,b)&&!brick(a,b)){const h=(a*37+b*91)%17;if(h<4)rr(a*T+3+h,b*T+7+h,7,3,1.5,'#3b6673');
    if(b&&!inS(a,b-1)){x.fillStyle='#4fbf7d';x.fillRect(a*T-.3,b*T,T+.6,5);for(let i=0;i<3;i++)el(a*T+3+i*7,b*T+5,3.6,2.6+((h+i)%3)*.8,'#4fbf7d')}}}
// колючки: кусты с шипами, выше земли на ладонь
function thorns(R){for(const [a,b,n] of R.thorn||[])for(let i=0;i<n*2;i++){const X=a*T+5+i*10,Y=b*T,h=(i*37+a*13)%7,sw=calm?0:Math.sin(clock*1.6+i)*.7,k=i%2?1:-1;
    x.strokeStyle=i%3?'#7b2d52':'#5d2143';x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(X-7,Y+1);x.quadraticCurveTo(X-2+sw,Y-13-h,X+8,Y-3);x.stroke();
    for(const [u,v,q] of [[-5,-6,-1],[-1,-9-h*.6,-.2],[4,-7-h*.3,.8]]){x.fillStyle='#ffd9e4';x.beginPath();x.moveTo(X+u-1.7+sw,Y+v);x.lineTo(X+u+q*4+sw,Y+v-6.5);x.lineTo(X+u+1.7+sw,Y+v);x.fill()}
    if(h==3)el(X+k*2,Y-5,2.2,2.2,'#e0457a')}}
function burrows(R,inS){const wet=(a,b)=>(R.water||[]).some(c=>a>=c[0]&&a<c[0]+c[2]&&b>=c[1]),is=(a,b)=>a>=0&&a<32&&b>0&&b<17&&!inS(a,b)&&!wet(a,b)&&inS(a,b-1)&&inS(a,b+1);
  for(let b=1;b<17;b++)for(let a=0;a<32;a++)if(is(a,b)){const X=a*T,Y=b*T;x.fillStyle='#1b3138';x.fillRect(X-.3,Y-.3,T+.6,T+.6);
    for(const q of [-1,1])if(!is(a+q,b)&&!inS(a+q,b)){const E=q<0?X-.3:X+T+.3;x.fillStyle=R.solid.some(c=>!c[1]&&a>=c[0]&&a<c[0]+c[2]&&b-1<c[3])?'#8c5449':'#2f5661';x.beginPath();x.moveTo(E,Y-1);x.lineTo(E-q*11,Y-1);x.quadraticCurveTo(E-q*1,Y,E,Y+11);x.fill(); // скруглённый вход
      ln([[E-q*11,Y+.5],[E-q*4,Y+3],[E-q*.5,Y+11]],2,'#5f8b95')}}}
function giraffe(d,g){const a=g.a,q=d.dir,[hx,hy]=headOf(d,a),px=d.x,py=d.y,Y='#f7b92e',B='#b86a24',bob=Math.sin(clock*2)*.6;
  const cx=px-q*25;let ft=358;
  for(const c of RR().solid)if(cx>c[0]*T&&cx<(c[0]+c[2])*T&&c[1]*T>py+20)ft=Math.min(ft,c[1]*T);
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
  ln([[d.x+q*8,t+2],[d.x+q*30,t-3]],4,'#7a5a4a');ln([[d.x+q*4,t+8],[d.x+q*30,t-1],[d.x+q*54,t-13]],5.5,'#6b4a38');ln([[d.x+q*36,t-4],[d.x+q*48,t+3]],3.5,'#6b4a38');for(const [a,b,r] of [[60,-17,-.5],[50,-20,-1],[62,-8,.1],[53,6,.5]])el(d.x+q*a,t+b,9,4.6,'#58c487',q*r);}
function koala(d,k){const run=k.ph==4,y=k.y+(k.ph>3?-24:16-40*Math.max(0,(k.y-d.y+d.h)/d.h))+(run?6-Math.abs(Math.sin(clock*16))*5:0);
  const X=k.x+(k.ph>2?0:d.dir*3),c='#a7a3c7',dk='#847fa8';el(X,y+7,9,11,c);el(X,y+9,5,7,'#e6e3f5');for(const o of [-1,1]){el(X+o*9,y-9,6,6,dk);el(X+o*9,y-9,3.4,3.4,'#f3c9dc')}
  el(X,y-4,10,8.5,c);el(X,y-2,2.6,3.6,'#38324f');const bl=!k.ph&&clock%4<2.4;for(const o of [-1,1])bl?ln([[X+o*5-1.6,y-5],[X+o*5+1.6,y-5]],1.5,'#38324f'):eye(X+o*5,y-5,1.7);
  const r=k.ph?12:7;for(const o of [-1,1])ln([[X+o*7,y+3],[X+o*r,y+(k.ph?12:8)]],4.5,dk);}
function elephant(d,e){const c='#a3b9e0',k='#8aa3d1',X=d.x,Y=d.y-1,fe=d.fear||0,sh=fe&&!d.go&&!calm?Math.sin(clock*46)*1.3:0,up=e.t>.58?Math.min(1,(.7-e.t)*11)*15:0,b=e.t>.48&&e.t<.58?3:0;
  PAPER||el(X+4,Y+2,48,5,'#86c5b3');x.save();x.translate(sh,b);for(const o of [-22,14])rr(X+o,Y-28,12,28-b,4,k);rr(X-14,Y-28,13,28-b,4,c);
  el(X,Y-42,36,25,c);ln([[X-34,Y-46],[X-42,Y-28]],2.5,k);rr(X+20,Y-30-up,13,28,5,c);
  el(X+34,Y-54-up*.3,18,17,c);el(X+22,Y-52-up*.3,12,16,k,.15);
  ln(d.dip?[[X+48,Y-50],[X+57,Y-34],[X+56,Y-8],[X+57,Y+30]]:[[X+48,Y-50-up*.3],[X+56,Y-36-up*.6],[X+54,Y-20-up*1.3],[X+61,Y-16-up*1.8]],8,c);ln([[X+45,Y-42-up*.3],[X+53,Y-40-up*.3]],3.5,'#fff');if(fe){const E=()=>{const l=fe*(d.dir<0?-1:1);el(X+39,Y-59-up*.3,5,5.6,'#fff');el(X+39+l*2.4,Y-56.500-up*.3,2.3,2.6,'#2a2a2a')};Q?keep(E):E()}else eye(X+40,Y-58-up*.3,2.2);x.restore()} // мышь рядом: дрожит и косится на неё
// Чудик изо всех сил старается быть страшным. o: 0 молчит, 1 рычит; f: 1 хмурится, 0 глаза круглые от испуга
const PUR='#6d4bb3',PUD='#4d3288',YEL='#ffd23f';
function mug(X,Y,q,f,o,bl,z=1){if(Q)return keep(mug,X,Y,q,f,o,bl,z);x.save();x.translate(X,Y);x.scale(z,z);
  for(const a of [-1,1]){const E=a*5+q*.9;if(bl){ln([[E-3.2,.6],[E+3.2,.6]],1.7,PUD);continue}
    x.save();x.beginPath();x.ellipse(E,0,4.3,4.9,0,0,7);x.fillStyle=YEL;x.fill();x.clip();el(E+q*.8,.7,3.1,3.9,'#21153d');el(E+q*.8+1,-1,1,1.1,'#fff');
    if(f){x.fillStyle=PUR;x.beginPath();x.moveTo(E+a*7,-7);x.lineTo(E+a*7,-5);x.lineTo(E-a*6,-1.7);x.lineTo(E-a*6,-7);x.fill()}x.restore();if(f){x.strokeStyle=PUR;x.lineWidth=1.4;x.beginPath();x.ellipse(E,0,4.5,5.1,0,-2.6,-.55);x.stroke()}} // нахмуренное веко
  const M=q*1.3;if(o){x.beginPath();x.moveTo(M-3.8,6.2);x.quadraticCurveTo(M,5,M+3.8,6.2);x.quadraticCurveTo(M+3.4,11.8,M,11.8);x.quadraticCurveTo(M-3.4,11.8,M-3.8,6.2);x.fillStyle='#21153d';x.fill();x.fillStyle='#fff';for(const a of [-2.2,2.2]){x.beginPath();x.moveTo(M+a-1.1,6);x.lineTo(M+a,8.6);x.lineTo(M+a+1.1,6);x.fill()}}
  else{ln([[M-3,7.8],[M,7],[M+3,7.8]],1.4,PUD);x.fillStyle='#fff';for(const a of [-2,2]){x.beginPath();x.moveTo(M+a-1.1,7.9);x.lineTo(M+a,5);x.lineTo(M+a+1.1,7.9);x.fill()}} // клычки торчат снизу
  x.restore()}
function chud(b){const v=b.vx,up=b.ride>=0,w=Math.abs(v)>1&&b.gnd||up&&s.b[b.ride].roll,k=w?Math.sin(clock*16):0,st=b.gnd?1-sq*.25+(w||calm?0:Math.sin(clock*2.4)*.014):1+Math.min(.14,Math.abs(b.vy)/2200),q=b.dir,scared=b.held||b.fly||b.sl>60||!b.gnd&&!b.on&&b.vy>90,roar=mouth>0;
  x.save();x.translate(b.x,b.y);if(b.sl)x.rotate(-b.dir*.5);else if(b.fly)x.rotate(Math.sin(clock*9)*.25);x.scale(2-st,st);
  for(const [o,z] of [[-4,-k],[4,k]])rr(o-3.3+z*2,-4.5-Math.max(0,z)*2.5,6.6,4.5,2.2,PUD);x.translate(0,w?-Math.abs(k)*1.3:0);
  for(const o of [-1,1]){x.fillStyle=YEL;x.beginPath();x.moveTo(o*9.5,-26);x.quadraticCurveTo(o*11.8,-30,o*9.8,-35);x.quadraticCurveTo(o*5.5,-33.5,o*4,-30);x.fill()} // рожки
  x.fillStyle=PUR;x.beginPath();x.moveTo(-9,-6);x.bezierCurveTo(-10,-12,-11.5,-15,-11.5,-20);x.bezierCurveTo(-11.5,-35,11.5,-35,11.5,-20);x.bezierCurveTo(11.5,-15,10,-12,9,-6);x.bezierCurveTo(8,-1.8,-8,-1.8,-9,-6);x.fill();
  for(const o of [-1,1])ln(roar||scared?[[o*8.8,-10],[o*13,-16+Math.sin(clock*30)*.6]]:[[o*8.8,-11],[o*10.4,-6.500+(w?k*o*1.5:0)]],3.6,PUD); // рычит: лапы вверх
  mug(0,-19.5,q,!scared,roar||scared,!roar&&!scared&&clock%4.1<.12);x.restore()}
function dillo(b){const c='#d9825f',k='#a9543a',q=b.dir;x.save();x.translate(b.x,b.y);
  if(b.roll||b.fly||b.held||s.b[0].ride>=0&&s.b[s.b[0].ride].x==b.x){x.translate(0,-8);x.rotate(b.x*.13);el(0,0,8.5,8.5,c);for(const r of [6,3.3]){x.strokeStyle=k;x.lineWidth=1.6;x.beginPath();x.arc(0,0,r,0,4.6);x.stroke()}}
  else{for(const o of [-4,3])rr(o-1.5,-4,3.4,4,1,'#f0b79a');ln([[-q*8,-4],[-q*14,-2]],2.6,'#f0b79a');el(q*8,-5.5,5.5,3.8,'#f0b79a',q*.25);el(q*6,-10,2,3,'#f0b79a');eye(q*8,-6.5,1.3);
    x.fillStyle=c;x.beginPath();x.ellipse(0,-3,9.5,11,0,Math.PI,0);x.fill();for(const o of [-4,0,4])ln([[o,-12+Math.abs(o)*.4],[o,-4]],1.4,k)}x.restore()}
// топот: жираф приседает на ногах и гасит его, поэтому на его спине никого не подбрасывает
const dip=()=>calm?0:Math.max(0,...s.e.map(e=>e.t<=.58&&e.t>.24&&!e.up?Math.sin((.58-e.t)/.34*3.1416)*7:0)),onG=b=>!b||!b.on?false:b.on.g>=0?true:b.on.id?onG(s.b[+b.on.id.slice(1)]):false,
  rootG=b=>!b||!b.on?-1:b.on.g>=0?b.on.g:b.on.id?rootG(s.b[+b.on.id.slice(1)]):-1,SAG=[0,0,0],
  sag=i=>{const t=s.b.some(b=>b.k=='ele'&&rootG(b)==i)?7:0;return i<0?0:SAG[i]+=(t-SAG[i])*.06}, // слон тяжёлый: жираф проседает, но держит
  low7=(b,f)=>{const d=onG(b)?dip()+(SAG[rootG(b)]||0):0;if(!d)return f(b);x.save();x.translate(0,d);f(b);x.restore()};
// куда встанет бегемот: три клетки пунктиром, пока он идёт и пока выбираешь его в круге
function spotHip(){const c=s.b[0];s.b.forEach((b,i)=>{if(b.k!='hippo'||b.trip||b.cage)return;const pick=wheel.on&&wheel.sel==3&&!(c.on&&c.on.id=='b'+i),X=pick?ZOO.hipTo(c):b.tx;if(X==null||!pick&&b.stuck>.12)return;
  // проигрываем его дорогу заранее: уступ может не пустить
  const key=[room,X,pick?b.x|0:'',i].join();if(spotHip.k!=key){const a=clone(s);let n=0;for(;n<700&&!a.dead&&!a.win;n++){step(a,0,n||!pick?-1:3);if(n>12&&a.b[i].gnd&&(a.b[i].tx==null||a.b[i].stuck>.5))break}spotHip.k=key;spotHip.p=[a.b[i].x,a.b[i].y]}const [PX,Y]=spotHip.p;
  x.save();x.setLineDash([5,5]);x.lineDashOffset=-clock*14;x.lineWidth=2.4;x.strokeStyle='#a5648d';x.beginPath();x.roundRect(PX-29,Y-31,58,30,9);x.stroke();x.restore()})}
// пьёт: вода поднимается в хобот
const koalaAt=k=>koala(k.at>=0&&ZOO.treeOf(s,k.at)||{x:k.x,y:k.y,h:1,dir:1},k);
const tiltOf=b=>{const R=RR(),h=ZOO.hillAt(R,b.x,b.y),p=R.water?.[ZOO.pitAt(R,b.x)],base=h?(h[1]+h[3])*T:p?(p[1]-1)*T:0,f=X=>ZOO.surf(R,X,b.y)??base;return b.gnd&&!b.on&&(h||p&&Math.abs(f(b.x)-b.y)<4)?Math.atan2(f(b.x+24)-f(b.x-24),48)*.8:0}; // на склоне наклоняется
function eleBox(b,e){elephant({...b,dip:b.dr>0||ZOO.pond(s,b)>=0,tilt:tiltOf(b)},e);const q=b.dir<0?-1:1;if(b.dr>0){const X=b.x+q*57,Y=b.y-26,up=b.full;for(let i=0;i<4;i++){const u=(clock*2.6+i/4)%1,k=up?1-u:u;el(X+q*Math.sin(i*2+clock*9)*2,Y+k*46,3.2,4.4,'#4aa8dc')}}
  if(b.full&&!(b.dr>0)){const Y=b.y-84+(calm?0:Math.sin(clock*3)*1.5),X=b.x-q*4;for(const [z,c] of [[1.35,'#2a2a2a'],[1,'#4aa8dc']]){x.fillStyle=c;x.beginPath();x.moveTo(X,Y-9*z);x.quadraticCurveTo(X+8*z,Y+2,X+5.5*z,Y+5*z);x.quadraticCurveTo(X,Y+10*z,X-5.5*z,Y+5*z);x.quadraticCurveTo(X-8*z,Y+2,X,Y-9*z);x.fill()}}} // полный: над ним капля
function hippo(b){const c='#c98bb0',k='#a5648d',q=b.dir,go=b.trip||b.tx!=null,wait=go&&b.stuck>.5&&b.gnd,push=go&&b.stuck>.12&&b.gnd&&!wait,w=go&&!wait||Math.abs(b.x-(b.lx??b.x))>.1?Math.sin(clock*(push?20:12))*(push?4.5:3):0;b.lx=b.x;x.save();x.translate(b.x+(push?Math.sin(clock*20)*1.2:0),b.y);if(push)x.rotate(q*.05);if(wait)x.rotate(-q*.1);
  for(const o of [-18,-8,9,19])rr(o-4,-9-(o%2?w:0)*.4,8,9,3,k);rr(-29,-31,50*1.0,25,12,c);
  rr(q>0?6:-32,-36,26,24,10,c);rr(q>0?16:-36,-25,20,16,8,'#dba3c4');el(q*13,-37,3.4,3.8,c);el(q*20,-37,3.4,3.8,c);
  const E=()=>{el(q*18,-29,2.6,3,'#fff');el(q*18.6,-29,1.4,1.8,'#2a2a2a');el(q*30,-20,1.4,1.4,'#7a3f63');el(q*24,-20,1.4,1.4,'#7a3f63')};Q?keep(E):E();x.restore()}
// у бегемота есть цель: стрелка над ним, пока он идёт или ждёт у стены. Нет стрелки, значит, никуда не хочет
const aimHip=b=>{const d=b.trip||(b.tx!=null?Math.sign(b.tx-b.x):0);if(!d)return;const k=b.stuck>.12&&b.stuck<.5?Math.abs(Math.sin(clock*7))*5:0,X=b.x+d*(4+k),Y=b.y-50-(s.b[0].on&&s.b[0].on.id=='b'+s.b.indexOf(b)?32:0);
  for(const [w,c] of [[7,'#2a2a2a'],[3.4,'#e07fb4']]){ln([[X-d*9,Y],[X+d*8,Y]],w,c);ln([[X+d*2,Y-6],[X+d*8,Y],[X+d*2,Y+6]],w,c)}
  if(b.stuck>.12&&b.stuck<.5&&b.gnd&&Math.random()<.2)puff(b.x-d*24,b.y,PAPER?'#c9c7c0':'#fff',1,40)};
// вольер: серый, почти фон. Чудик его не замечает, а бегемот выйти не может
const fence=b=>{const g='#a9a69c',f='#f4f2ea';for(const o of [-9,-19]){ln([[b.x-38,b.y+o],[b.x+38,b.y+o]],4.4,g);ln([[b.x-38,b.y+o],[b.x+38,b.y+o]],2,f)}for(const o of [-36,-18,0,18,36]){rr(b.x+o-3.6,b.y-26,7.2,26,2.5,g);rr(b.x+o-2.2,b.y-24.6,4.4,24.6,1.6,f)}};
const WT=R=>({...R,water:ZOO.wat(s).filter(w=>!w[6])}),moats=R=>({...R,thorn:[...(R.thorn||[]),...(R.water||[]).filter(w=>w[6]).map(w=>[w[0],w[1]+w[3],w[2]])]}); // ров: колючки на дне // вода на нынешнем уровне
const sink=b=>{const w=ZOO.wat(s).find(w=>b.x>w[0]*T&&b.x<(w[0]+w[2])*T&&b.y>w[1]*T+4);if(!w)return;x.save();x.beginPath();x.rect(w[0]*T+2,w[1]*T-6,w[2]*T-4,99);x.clip();water(WT(RR()));x.restore()}; // в воде видна только спина
function mouse(b){const q=b.dir,r=b.run?Math.sin(clock*30)*1.5:0;x.save();x.translate(b.x,b.y);ln([[-q*7,-3],[-q*13,-5+r],[-q*17,-2-r]],1.8,'#d98aa0');el(0,-5,8.500,5.500,'#a7a3b5');el(q*7,-6,4.500,3.8,'#a7a3b5');el(q*3,-11,3.6,3.8,'#e8b3c2');
  const E=()=>{el(q*8,-7,1.2,1.4,'#2a2a2a');el(q*11.5,-5.5,1.3,1.1,'#d9536f')};Q?keep(E):E();x.restore()}
function crate(b){const X=b.x,Y=b.y;rr(X-10.5,Y-20.5,21,21,2.5,'#5a3418');rr(X-9,Y-19,18,18,1,'#e0a458');for(const o of [-13,-7])ln([[X-6,Y+o],[X+6,Y+o]],1.2,'#a86a2c');
  ln([[X-6.500,Y-4],[X+6.500,Y-16]],3.4,'#c98842');for(const q of [[X-9,Y-19,18,3.6],[X-9,Y-4.600,18,3.6],[X-9,Y-19,3.6,18],[X+5.4,Y-19,3.6,18]])rr(...q,.6,'#f3c37e');
  for(const a of [-7.2,7.2])for(const c of [-17.2,-2.800])el(X+a,Y+c,.9,.9,'#5a3418')}
function gate(R){if(!R.gate)return;const [gx,gy,h]=R.gate,X=gx*T,o=s.open?1:0;
  gate.k=(gate.k??0)+((o-(gate.k??0))*.2);const hh=h*T*(1-gate.k*.9);
  const Y=gy*T;rr(X-2,Y-4,T+4,7,2,INK);if(hh<8)return;x.save();x.beginPath();x.rect(X-2,Y,T+4,h*T);x.clip();const D=o?'#59c489':'#ffb52e',E=o?'#2f9563':'#b8700f';
  rr(X+1,Y+hh-h*T,T-2,h*T,2,D);for(let i=1;i<h*2;i++)ln([[X+3,Y+hh-i*10],[X+T-3,Y+hh-i*10]],1.6,E);x.strokeStyle=E;x.lineWidth=2;x.strokeRect(X+2,Y+hh-h*T+1,T-4,h*T-2);
  el(X+T/2,Y+hh-h*T*.5,5.5,5.5,E);el(X+T/2,Y+hh-h*T*.5-1,1.8,1.8,D);rr(X+T/2-1,Y+hh-h*T*.5-1,2,4.5,1,D);x.restore()} // дверь с замком
// провод от кнопки к двери: загорается, пока кнопка нажата
// Путь: по клеткам земли с наименьшим числом поворотов. Если сплошной земли нет, через столб и по воздуху к стене над дверью.
const ROUTES=new WeakMap();
function route(R){const key=R.plate+'|'+R.gate,old=ROUTES.get(R.solid);if(old&&old.key==key)return old;
  const [px,py]=R.plate,[a,b,h]=R.gate,S=(x,y)=>x>=0&&x<32&&y>=0&&y<18&&R.solid.some(c=>x>=c[0]&&x<c[0]+c[2]&&y>=c[1]&&y<c[1]+c[3]),D=[[1,0],[-1,0],[0,1],[0,-1]],mid=(x,y)=>[x*T+T/2,y*T+T/2];
  const sx=Math.max(0,Math.min(31,Math.floor(px/T))),sy=Math.round(py/T),best={},Q=[[{x:sx,y:sy,d:2,c:0,p:null}]],nodes=[];
  if(S(sx,sy))for(let c=0;c<Q.length;c++)for(const n of Q[c]||[]){const k=n.x+','+n.y+','+n.d;if(k in best)continue;best[k]=1;nodes.push(n);
    D.forEach(([u,v],d)=>{if(S(n.x+u,n.y+v)){const w=c+1+(d==n.d?0:4);(Q[w]=Q[w]||[]).push({x:n.x+u,y:n.y+v,d,c:w,p:n})}})}
  const back=n=>{const l=[];for(;n;n=n.p)l.unshift(mid(n.x,n.y));l[0][0]=px;if(l[1]&&l[1][0]==mid(sx,0)[0])l[1][0]=px;for(let i=2;i<l.length&&l[i][0]==mid(sx,0)[0]&&l[i-1][0]==px;i++)l[i][0]=px;return[[px,py],...l]};
  const X=a*T+T/2,end=nodes.find(n=>n.x==a&&(n.y==b+h||n.y==b-1));let r;
  if(end)r={ground:back(end).concat([[X,end.y==b-1?b*T-2:(b+h)*T+1]])};
  else{const top=nodes.filter(n=>!S(n.x,n.y-1)&&!S(n.x,n.y-2)&&n.y>3&&Math.abs(n.x-sx)>0).sort((p,q)=>Math.abs(p.x-a)-Math.abs(q.x-a)||p.y-q.y)[0],g=top?back(top):[[px,py]],bx=top?mid(top.x,0)[0]:px,by=top?top.y*T:py,ty=by-46; // верхушка столба
    let ey=b*T-3;if(S(a,b-1)){let t=b-1;while(S(a,t-1))t--;ey=Math.max(t*T+14,Math.min(b*T-14,ty+16))}
    const side=X>bx?-1:1,W=X+side*(T/2+4),air=[];for(let i=0;i<=16;i++){const u=i/16;air.push([bx+(W-bx)*u,ty+(ey-ty)*u+Math.sin(u*Math.PI)*Math.min(26,Math.abs(W-bx)*.1)])}
    r={ground:g.concat(top?[[bx,by]]:[]),pole:[bx,by,ty],air,hook:[W,ey,side],wall:[[W,ey],[X,ey],[X,b*T-2]]}}
  r.key=key;r.all=[...r.ground,...(r.air||[]),...(r.wall||[])];ROUTES.set(R.solid,r);return r}
function wire(R){const r=route(R),o=s.open,c=o?'#7df0a8':'#c98a1e',buried=p=>{ln(p,PAPER?5:7,PAPER?'#2a2a2a':'#16292f');ln(p,2.6,c)};buried(r.ground);
  if(r.pole){const [X,Y,t]=r.pole,[hx,hy,q]=r.hook;buried(r.wall);ln(r.air,4.5,INK);ln(r.air,2,c);
    rr(X-3.5,t+2,7,Y-t,1.5,'#7a5238');rr(X-3.5,t+2,2.5,Y-t,1,'#93684a');rr(X-13,t+7,26,4.5,1.5,'#7a5238');for(const u of [-9.5,0,9.5]){rr(X+u-2.5,t+(u?1:-5),5,7,2,'#dfeef0');rr(X+u-2.5,t+(u?3.5:-2.500),5,1.5,0,'#8fa7ad')}
    x.fillStyle=INK;x.beginPath();x.moveTo(X,Y-32);x.lineTo(X+10.5,Y-13);x.lineTo(X-10.5,Y-13);x.fill();x.fillStyle='#ffd23f';x.beginPath();x.moveTo(X,Y-28.500);x.lineTo(X+7.5,Y-15);x.lineTo(X-7.500,Y-15);x.fill();ln([[X+1.5,Y-24.500],[X-1.5,Y-20.500],[X+1.5,Y-20.500],[X-1,Y-16.500]],1.6,INK);
    rr(hx-3.5,hy-5,7,10,2,'#dfeef0');rr(hx-3.5,hy-1,7,2,0,'#8fa7ad')}
  if(o){const p=r.all,d=p.map((q,i)=>i?Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0),L=d.reduce((a,b)=>a+b,0),n=Math.max(3,Math.round(L/70));
    for(let i=0;i<n;i++){let u=(clock*170+i*L/n)%L,k=1;while(k<p.length-1&&u>d[k])u-=d[k++];const f=d[k]?u/d[k]:0;el(p[k-1][0]+(p[k][0]-p[k-1][0])*f,p[k-1][1]+(p[k][1]-p[k-1][1])*f,3.4,3.4,'#eafff1')}}}
let plate=R=>{if(!R.gate)return;const [X,Y]=R.plate,o=s.b.some(b=>b.gnd&&Math.abs(b.x-X)<14&&Math.abs(b.y-Y)<4);const h=o?3:10,C=s.open?'#59c489':'#ffb52e';rr(X-15,Y-3,30,5,2,INK);rr(X-13,Y-4,26,3,1.5,'#8fa7ad');
  x.fillStyle=INK;x.beginPath();x.ellipse(X,Y-4,11.5,h+1.5,0,Math.PI,0);x.fill();x.fillStyle=C;x.beginPath();x.ellipse(X,Y-4,10,h,0,Math.PI,0);x.fill();if(!o)el(X-3.5,Y-10,3,1.5,'#fff3cf',-.4);
  if(o&&!s.pr){s.pr=1;if(!demo&&!edit){learn.press=(learn.press||0)+1;save()}}
  if(!s.open&&!edit&&(learn.press||0)<3){const v=Y-34+(calm?0:Math.abs(Math.sin(clock*4))*-7),p=[[X-6,v],[X,v+7],[X+6,v]];for(const [w,c] of [[7,INK],[3.6,'#fff']]){ln([[X,v-11],[X,v+6]],w,c);ln(p,w,c)}} // стрелка: сюда надо надавить
};
function sign(R){const [X,Y]=R.exit;if(X<roomW()/2){x.save();x.translate(2*X,0);x.scale(-1,1);R={exit:[X,Y]}}ln([[X+16,Y],[X+16,Y-34]],3.5,'#7a5a4a');rr(X-2,Y-46,32,17,3,'#fff3d6');const u=Math.sin(clock*4)*1.5;ln([[X+5+u,Y-37.5],[X+21+u,Y-37.5]],3,'#ff5d8f');ln([[X+16+u,Y-42],[X+21+u,Y-37.5],[X+16+u,Y-33]],3,'#ff5d8f');if(X<320)x.restore()}
function face(n){ // мордочки: слон, жираф, коала, броненосец
  if(n==0){el(-10,-1,7,9,'#6484bf');el(10,-1,7,9,'#6484bf');el(0,-1,9.5,10,'#7f9fd6');ln([[0,3],[0,10],[3,13]],5,'#7f9fd6');eye(-4,-3,1.8);eye(4,-3,1.8)}
  if(n==1){ln([[-5,-7],[-6,-14]],2.2,'#b86a24');ln([[5,-7],[6,-14]],2.2,'#b86a24');el(-11,-5,5,2.6,'#f7b92e',.3);el(11,-5,5,2.6,'#f7b92e',-.3);rr(-7,-9,14,20,7,'#f7b92e');rr(-6.500,3,13,9,4.5,'#ffe0a0');eye(-4,-3,1.8);eye(4,-3,1.8);el(-2.500,8,.9,1.2,'#b86a24');el(2.5,8,.9,1.2,'#b86a24')}
  if(n==2){for(const q of [-1,1]){el(q*10,-6,6.5,6.5,'#8d83ab');el(q*10,-6,3.5,3.5,'#e9c9dc')}el(0,0,10.5,9.5,'#a79dc6');el(0,1,3,4.5,'#3b3550');eye(-5,-2,1.7);eye(5,-2,1.7)}
  if(n==3&&hipo()){el(-6,-11,3.2,3.6,'#c98bb0');el(6,-11,3.2,3.6,'#c98bb0');rr(-9,-11,18,18,8,'#c98bb0');rr(-12,0,24,13,6,'#dba3c4');el(-5,4,1.5,1.5,'#7a3f63');el(5,4,1.5,1.5,'#7a3f63');eye(-4,-5,1.8);eye(4,-5,1.8);return}
  if(n==3){x.save();x.translate(-1,8);x.scale(1.25,1.25);dilloRaw({x:0,y:0,dir:1});x.restore()}}
const dilloRaw=dillo;let hub=(X,Y)=>{for(const o of [-1,1]){x.fillStyle=YEL;x.beginPath();x.moveTo(X+o*13,Y-6);x.quadraticCurveTo(X+o*16.5,Y-13,X+o*14,Y-20);x.quadraticCurveTo(X+o*8,Y-17,X+o*5,Y-12);x.fill()}
  el(X,Y,15.5,15,PUR);mug(X,Y-3,0,1,wheel.sel>=0,0,1.15)}; // рот закрыт: отпустишь, и будет тишина
function drawWheel(){if(!wheel.on||wheel.src=='num'&&performance.now()-wheel.t<130)return;const c=s.b[0],k=Math.max(1,Math.min(1.5,560/cv.clientWidth)),m=84*k+3,X0=Math.max(m,Math.min(640-m,(c.x-cam.x)*cam.z)),Y0=(c.y-cam.y)*cam.z>175?m:360-m,X=0,Y=0;Object.assign(wc,{X:X0,Y:Y0,k}); // подальше от чудика, чтобы не закрывать действие
  x.fillStyle=PAPER?'#ebeae573':'#14323a38';x.fillRect(0,0,640,360);x.save();x.translate(X0,Y0);x.scale(k,k);
  for(let i=0;i<4;i++){if(!kinds(i).length)continue;const a=-Math.PI/2+POS[i]*Math.PI/2,on=wheel.sel==i,r=on?80:74,C=Math.cos(a),S=Math.sin(a);
    x.fillStyle=on?(PAPER?'#ffe596':'#fffaf0'):PAPER?'#fff':'#1d4a53';x.beginPath();x.arc(X,Y,r,a-.74,a+.74);x.arc(X,Y,20,a+.7,a-.7,true);x.fill();if(PAPER){x.closePath();x.strokeStyle='#2a2a2a';x.lineWidth=2;x.lineJoin='round';x.stroke()}
    if(!known[i]){el(X+C*48,Y+S*48,3,3,'#3d757e');continue}
    x.strokeStyle=COL[i];x.lineWidth=5;x.lineCap='butt';x.beginPath();x.arc(X,Y,r-(PAPER?4.5:2.5),a-.7,a+.7);x.stroke();
    x.save();x.translate(X+C*51,Y+S*51);const z=on?1.2+(calm?0:Math.sin(clock*8)*.06):1;x.scale(z,z);face(i);x.restore();
    if(!coarse){x.save();x.translate(X+C*28,Y+S*28);x.rotate(a);x.fillStyle=on||PAPER?INK:'#eafaf4';x.beginPath();x.moveTo(6,0);x.lineTo(-3,-6);x.lineTo(-3,6);x.fill();x.restore();
      x.fillStyle=on||PAPER?INK:'#a9d3cb';x.font='700 11px Rubik,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(i+1,X+Math.cos(a+.52)*62,Y+Math.sin(a+.52)*62);x.textBaseline='alphabetic'}}
  hub(X,Y);x.restore()}
// предпросмотр: что будет, если отпустить колесо прямо сейчас. Только первые три зова каждого зверя: дальше он решал бы загадки за игрока
const GH=PAPER?'#6b7078':'#fff';
function preview(){const n=wheel.on?wheel.sel:-1;if(FREE||n<0||!known[n]||!slowNow&&(learn['s'+n]||0)>=3)return;const R=RR(),a=clone(s),b=clone(s),N=n==2?170:n==0&&s.k.some(k=>k.ph)?130:78,path=s.b.map(()=>[]),kp=s.k.map(()=>[]),dif=s.b.map(()=>0),at=Math.min(N-1,((clock*1.1)%(N*DT+.5))/DT|0);
  b.cd=0;for(let i=0;i<N;i++){step(a,0,-1);step(b,0,i?-1:n);b.b.forEach((q,j)=>{path[j].push({...q});dif[j]=Math.max(dif[j],Math.hypot(q.x-a.b[j].x,q.y-a.b[j].y))});b.k.forEach((q,j)=>kp[j].push({...q}))}
  if(n==1)(R.gir||[]).forEach((d,i)=>{const g=s.g[i];if(g.to<0){const h=headOf(d,[0,Math.PI/4,Math.PI/2][(g.st+1)%3]);x.globalAlpha=.55;ln([[d.x,d.y+5],[h[0],h[1]+6]],11,COL[1]);el(h[0],h[1]+6,13,7,COL[1]);x.globalAlpha=1}});
  // топот стряхнёт коалу: стрелка к новому дереву
  if(n==0)b.k.forEach((k,i)=>{const o=trees(R)[k.at];if(!o||k.at==s.k[i].at)return;const X=s.k[i].x,q=Math.sign(o.x-X);x.globalAlpha=.9;for(let u=14;u<Math.abs(o.x-X)-14;u+=12)el(X+q*u,o.y-9,3,3,GH);
    x.strokeStyle=GH;x.lineWidth=2;x.beginPath();x.arc(o.x+o.dir*3,o.y-o.h+20,15,0,7);x.stroke();x.globalAlpha=1});
  const dot=(X,Y)=>{x.globalAlpha=.55;el(X,Y,3.6,3.6,INK);el(X,Y,2.4,2.4,'#fff');x.globalAlpha=1};
  if(n==2||n==0)kp.forEach((p,j)=>{if(n==0&&p[N-1].at==s.k[j].at)return;const k=p[at];x.globalAlpha=.34;koalaAt(k);x.globalAlpha=1});
  path.forEach((p,j)=>{if(dif[j]<5)return;for(let i=3;i<N;i+=N>78?8:5)if(!p[i].held||j)dot(p[i].x,p[i].y-p[i].h/2);const e=p[N-1],q=p[at];
    x.strokeStyle=GH;x.lineWidth=2;x.beginPath();const up=e.k=='chud'?6:0;x.roundRect(e.x-e.w/2-2,e.y-e.h-2-up,e.w+4,e.h+4+up,5);x.stroke();x.globalAlpha=.38;q.k=='crate'?crate(q):q.k=='dillo'?dillo(q):chud(q);x.globalAlpha=1})}
// ---------- обучение: один шаг за раз, картинками клавиш ----------
function lesson(){if(FREE||!playing||edit||demo||end||next!=null||s.dead||s.win)return null;const n=[1,0,2,3].find(can);
  if(!learn.walk)return'walk';if(slowNow)return wheel.on?wheel.sel==0?'slowFire':'slowPick':'slow';if(airOn)return'air';
  if(tipT>0&&!wheel.on)return tipK;
  if(learn.wheel<2&&n!=null)return!wheel.on?(s.g.some(g=>g.to>=0)||pend>=0?null:'hold0'):wheel.sel<0?'pick':'fire';
  return null}
const KEYW={space:104,L:30,R:30,U:30,D:30,call:104};
function key(k,X,Y,dn){const w=KEYW[k];rr(X,Y-13,w,30,7,PAPER?'#2a2a2a':'#7fb0a8');rr(X,Y-15+(dn?4:0),w,27,7,PAPER?'#2a2a2a':dn?'#ff5d8f':'#eafaf4');if(PAPER)rr(X+1.6,Y-13.4+(dn?4:0),w-3.2,23.8,5.5,dn?'#ffd23f':'#fff');const c=PAPER?'#2a2a2a':dn?'#2b0715':'#143a40',y=Y-1.500+(dn?4:0);
  if(w>40){x.fillStyle=c;x.textAlign='center';x.textBaseline='middle';x.font='800 14px Rubik,sans-serif';x.fillText(TR(k=='call'?'Позвать':'ПРОБЕЛ'),X+w/2,y+1)}
  else{x.save();x.translate(X+15,y);x.rotate({R:0,D:1.5708,L:3.1416,U:-1.5708}[k]);ln([[-6,0],[6,0]],3,c);ln([[2,-4.500],[6.500,0],[2,4.500]],3,c);x.restore()}}
function tip(p){p=TR.parts(p);x.font='500 17px Rubik,sans-serif';const W=q=>{x.font='500 17px Rubik,sans-serif';return Array.isArray(q)?KEYW[q[0]]:x.measureText(q).width},w=p.reduce((a,q)=>a+W(q),(p.length-1)*9)+32,Y=332;let X=320-w/2;if(PAPER){rr(X-2,Y-25,w+4,50,14,'#2a2a2a');rr(X,Y-23,w,46,12,'#fffdf6')}else rr(X,Y-23,w,46,14,'#143a40f2');X+=16;
  for(const q of p){const d=W(q);if(Array.isArray(q))key(q[0],X,Y,q[1]);else{x.font='500 17px Rubik,sans-serif';x.textAlign='left';x.textBaseline='middle';x.fillStyle=PAPER?'#2a2a2a':'#eafaf4';x.fillText(q,X,Y+1)}X+=d+9}x.textBaseline='alphabetic'}
function ruler(){if(!tall)return;const {x:X,y:Y,q,t}=tall;x.globalAlpha=Math.min(1,t*2);const br=(a,h,c)=>{for(const [w,k] of [[5.5,INK],[2.8,c]]){ln([[a-4,Y-1],[a+4,Y-1]],w,k);ln([[a,Y-1],[a,Y-h]],w,k);ln([[a-4,Y-h],[a+4,Y-h]],w,k)}};
  x.setLineDash([5,5]);ln([[X-q*26,Y-20],[X+q*52,Y-20]],2.4,'#ff3d6e');x.setLineDash([]);br(X-q*19,36,'#ff5d8f');br(X+q*30,20,'#ffd23f');x.globalAlpha=1}
function teach(){const l=lesson();if(!l)return;const c=s.b[0],n=[1,0,2,3].find(can),t=clock%2.2,dn=t>.5,A=['D','R','U','L'][n],key1=wheel.src=='key'&&!coarse;
  const walk=()=>{if(coarse)return;const q=clock%2<1;key('L',Math.max(3,c.x-54),c.y-16,q);key('R',c.x+24,c.y-16,!q)},sp=coarse?'D':'space';
  if(l=='walk'){walk();tip(coarse?['Ходи кнопками',['L',dn],['R',!dn]]:[['L',clock%2<1],['R',clock%2>=1],'ходить'])}
  if(l=='air'){walk();tip(['Время замерло. Нажми',['L',dn],'или',['R',dn],': полетишь туда'])}
  if(l=='hold0')tip(coarse?['Проведи по экрану',[A,dn]]:['Зажми',['space',dn||!!arm],'и не отпускай']);
  if(l=='hold')tip(['Слишком быстро. Зажми',['space',dn],'и держи']);
  if(l=='mouse')tip(['Зажми кнопку мыши и потяни к зверю']);
  if(l=='finger')tip(['Зажми и веди пальцем к зверю']);
  if(l=='none')tip(['Держи',['space',true],', выбери зверя стрелкой и только потом отпусти']);
  if(l=='tall')tip(['Чудик слишком высокий, не пролезет. Кто здесь пониже?']);
  if(l=='fall')tip(['Ничуть не больно! Падать можно с любой высоты']);
  if(l=='steer')tip(['Перелетел! В воздухе можно рулить: сразу нажми',['L',dn]]);
  if(l=='pick')tip(key1?['Держи',['space',true],'и нажми',[A,dn]]:['Выбери зверя']);
  if(l=='fire')tip(key1?['Так и будет. Теперь отпусти',['space',!dn]]:['Так и будет. Отпусти, чтобы позвать']);
  if(l=='slow')tip(['Время замерло. Подбрось броненосца:',[sp,dn]]);
  if(l=='slowPick')tip(key1?['Держи',['space',true],'и выбери слона',['D',dn]]:['Выбери слона']);
  if(l=='slowFire')tip(key1?['Призрак перелетел. Отпусти',['space',!dn]]:['Призрак перелетел. Отпускай'])}
// Карта: вольеры-двери, вывески, большие ворота
function mapArt(R){const P=(t,X,Y,z,c='#2a2a2a')=>{x.textAlign='center';x.font=`700 ${z}px Caveat,cursive`;x.fillStyle=c;x.fillText(t,X,Y)};
  const post=(X,Y,w,h)=>{rr(X-w/2-1.5,Y-h-1.5,w+3,h+3,3,'#2a2a2a');rr(X-w/2,Y-h,w,h,2,'#e0a458')};
  // вывеска участка
  const N=TR(R.name);x.font='700 34px Caveat,cursive';const W=x.measureText(N).width+(R.zoo==null?36:78),y0=54,tx=320;
  ln([[tx-W/2+16,0],[tx-W/2+16,y0-20]],2.4,'#2a2a2a');ln([[tx+W/2-16,0],[tx+W/2-16,y0-20]],2.4,'#2a2a2a');rr(tx-W/2-2.5,y0-22.5,W+5,45,9,'#2a2a2a');rr(tx-W/2,y0-20,W,40,7,'#fffdf6');P(N,tx+(R.zoo==null?0:18),y0+10,34);
  if(R.zoo!=null){x.save();x.translate(tx-W/2+28,y0+2);x.scale(.9,.9);face(R.zoo);x.restore()}
  for(const [X,Y,name,hard] of R.doors){const ok=done[name],nr=near&&near[2]==name;
    rr(X-23.5,Y-55.5,47,55.5,[20,20,0,0],'#2a2a2a');rr(X-21,Y-53,42,53,[18,18,0,0],hard?'#ffb3c1':'#ffe3a3');rr(X-14.5,Y-42,29,42,[13,13,0,0],'#2a2a2a');rr(X-12.5,Y-40,25,40,[11,11,0,0],ok?'#c9efe4':'#6f675a');
    if(!ok)for(const o of [-7,0,7])ln([[X+o,Y-38+Math.abs(o)*.5],[X+o,Y]],2.4,'#2a2a2a'); // решётка, пока не решено
    else{for(const [w,c] of [[8,'#2a2a2a'],[4,'#58c487']])ln([[X-6,Y-20],[X-1,Y-14],[X+8,Y-27]],w,c)}
    if(nr){const n=TR(name);x.font='700 24px Caveat,cursive';const w=x.measureText(n).width+50,Xc=Math.max(w/2+6,Math.min(634-w/2,X)),b=Math.sin(clock*4)*1.5;rr(Xc-w/2-2,Y-95+b,w+4,31,8,'#2a2a2a');rr(Xc-w/2,Y-93+b,w,27,6,'#ffd23f');P(n,Xc+13,Y-73+b,24);
      const a=Xc-w/2+17,q=Y-79+b;ln([[a,q+7],[a,q-6]],3,'#2a2a2a');ln([[a-5,q-1],[a,q-7],[a+5,q-1]],3,'#2a2a2a')}}
  // зверь ещё в вольере: сколько комнат решить, чтобы он вышел
  const f=Object.values(R.free||{})[0];if(f&&count(R)<R.need){const g=f[0],X=g.x??g[0],land=R.solid.filter(b=>X>=b[0]*T&&X<(b[0]+b[2])*T).reduce((m,b)=>Math.min(m,b[1]*T),999),Y=land;post(X,Y,5,34);rr(X-32.5,Y-72.5,65,43,7,'#2a2a2a');rr(X-30,Y-70,60,38,5,'#fffdf6');x.save();x.translate(X-13,Y-49);x.scale(.7,.7);face(R.zoo);x.restore();P(count(R)+'/'+R.need,X+13,Y-43,23)}
  if(R.gates){const o=total()>=R.gates,X=330,Y=280;for(const q of [-1,1]){rr(X+q*62-9,Y-152,18,152,4,'#2a2a2a');rr(X+q*62-6.5,Y-149.5,13,149.5,3,'#e0a458')}rr(X-78,Y-176,156,34,8,'#2a2a2a');rr(X-75.5,Y-173.5,151,29,6,'#ffd23f');P(total()+'/'+R.gates,X,Y-150,30);
    if(!o)for(let i=-4;i<=4;i++)ln([[X+i*12,Y-140],[X+i*12,Y]],4,'#2a2a2a')}}
// Камера: мир бывает больше экрана. cam.z=1 обычный вид, меньше: отдалили
const cam={x:0,y:0,z:1,far:false};let ZK=1;const roomW=()=>ZOO.RW(RR())*T,roomH=()=>ZOO.RH(RR())*T,wide=()=>roomW()>640||roomH()>360;
function aimCam(dt){const c=s.b[0],W=roomW(),H=roomH(),Z=cam.far?Math.min(640/W,360/H):1,k=dt==null?1:1-Math.exp(-dt*7),fit=(p,L,V)=>L<=V?(L-V)/2:Math.max(0,Math.min(L-V,p));
  cam.z+=(Z-cam.z)*k;if(Math.abs(Z-cam.z)<.004)cam.z=Z;const vw=640/cam.z,vh=360/cam.z,X=fit(c.x+c.dir*40-vw/2,W,vw),Y=fit(c.y-20-vh*.56,H,vh);cam.x+=(X-cam.x)*(dt==null?1:1-Math.exp(-dt*4.5));cam.y+=(Y-cam.y)*(dt==null?1:1-Math.exp(-dt*6));if(cam.z!=Z||Z<1||dt==null){cam.x=fit(cam.x,W,vw);cam.y=fit(cam.y,H,vh)}}
function draw(){const R=RR(),w=Math.round(cv.clientWidth*devicePixelRatio*res),h=w*9/16|0;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
  x.setTransform(w/640,0,0,w/640,0,0);sky();ZK=Math.round(cam.z*25)/25;x.save();x.scale(cam.z,cam.z);x.translate(-cam.x,-cam.y);{const t=x.getTransform();x.setTransform(t.a,0,0,t.d,Math.round(t.e),Math.round(t.f))} // камера по целым пикселям: земля и звери не дрожат друг относительно друга
  if(wide()){x.fillStyle='#fff';x.fillRect(-2000,roomH()-1,6000,3000);x.fillStyle='#dcd8cc';x.fillRect(-2000,-2000,2000,6000);x.fillRect(roomW(),-2000,2000,6000)}if(shake>0&&!calm)x.translate(Math.sin(clock*90)*shake*5,Math.cos(clock*70)*shake*6);
  trees(R).forEach(tree);if(!FREE)(R.ele||[]).forEach((d,i)=>elephant(s.e[i],s.e[i]));sign(R);
  gate(R);water(WT(R));ground(R);thorns(moats(R));if(R.gate)wire(R);plate(R);if(R.map)mapArt(R);const dp0=dip();(R.gir||[]).forEach((d,i)=>{const dp=dp0+sag(i);giraffe(dp>.2?{...d,y:d.y+dp}:d,s.g[i]);
    // стоит в воде: ноги уходят под воду. Островка нет, потому что там правда вода
    const cx=d.x-d.dir*25,w=(R.water||[]).find(w=>cx>w[0]*T&&cx<(w[0]+w[2])*T);if(w){const l=Math.max(w[0]*T+2,cx-40),r=Math.min((w[0]+w[2])*T-2,cx+40),t=Math.max(w[1]*T-8,d.y+30);x.save();x.beginPath();x.rect(l,t,r-l,roomH()-t);x.clip();water(WT(R));x.restore()}});
  for(const b of s.b.slice(1))low7(b,b=>{b.k=='crate'?crate(b):b.k=='hippo'?(hippo(b),sink(b),aimHip(b),b.cage&&fence(b)):b.k=='mouse'?mouse(b):b.k=='ele'?eleBox(b,s.e[s.b.filter(q=>q.k=='ele').indexOf(b)]):dillo(b)});if(hipo()&&!FREE)spotHip();if(!s.dead)low7(s.b[0],chud);s.k.forEach(k=>koalaAt(k));
  for(const f of fx){const u=f.t/f.d;x.globalAlpha=1-u;if(f.k=='w'){for(let i=0;i<2;i++){x.strokeStyle=f.c;x.lineWidth=3;x.beginPath();const n=60,r=(f.r||90)*(u*.9+i*.12);for(let j=0;j<=n;j++){const a=j/n*6.2832,q=r+Math.sin(a*f.f*4)*3;x.lineTo(f.x+Math.cos(a)*q,f.y+Math.sin(a)*q)}x.stroke()}}
    else if(f.k=='f'){const c=s.b[0],e=Math.max(0,u*1.6-.6),q=e*e*(3-2*e);x.globalAlpha=1;wave(f.x+(c.x-f.x)*q,f.y+(c.y-14-f.y)*q-Math.sin(q*3.14)*30,46-q*20,f.f,f.c,clock*10,10-q*4,4.5)}
    else if(f.k=='!'){const Y=f.y-Math.min(1,u*5)*12;for(const [w,c] of [[8,INK],[4.5,'#ffd23f']]){ln([[f.x,Y-13],[f.x,Y-3]],w,c);el(f.x,Y+5,w/2,w/2,c)}}else if(f.k=='n')wave(f.x,f.y-u*10,30,f.f,f.c,clock*10,7,3);else el(f.x+f.vx*f.t,f.y+f.vy*f.t+260*f.t*f.t,f.r,f.r,f.c)}x.globalAlpha=1;x.restore();ZK=1;
  if(end){x.fillStyle=PAPER?'#ebeae5e6':'#143a40d9';x.fillRect(0,0,640,360);x.fillStyle=PAPER?'#2a2a2a':'#eafaf4';x.textAlign='center';x.font='800 34px Rubik,sans-serif';x.fillText(TR('Сбежал! Продолжение следует'),320,150);x.font='500 16px Rubik,sans-serif';x.fillText(TR('Выбери любую комнату внизу, чтобы поискать другое решение'),320,182);for(let i=0;i<4;i++)wave(200+i*80,225,56,FR[i],COL[i],clock*4,9,4)}
  if(edit&&G.over)G.over(x);
  if(!wheel.on)ruler();drawWheel();preview();teach();drawToast();
  if(wipe>0&&!edit){const c=s.b[0];x.fillStyle=PAPER?'#2a2a2a':'#143a40';x.beginPath();x.rect(-20,-20,680,400);x.arc(c.x,c.y-13,Math.max(0,(1-wipe)*720),0,6.2832,true);x.fill('evenodd')}}

// ---------- проба: бумажный вид (?paper) ----------
if(PAPER){const I={},C={};for(const n of ['tile_top','tile','tile_brick','tile_water','tile_spikes','tile_crateSmall','tile_arrowRight','tile_treeTrunk','tile_bush','background_cloudA','background_cloudB','background_tree','background_treeLarge']){I[n]=new Image();I[n].src='art/kenney/'+n+'.png'}
  const D=(n,...a)=>{const i=I[n]||C[n];if(i&&(i.complete??true)&&(i.naturalWidth??1))x.drawImage(i,...a)};
  // карандашная штриховка: плитка S×S без швов, bg: насколько виден цвет между штрихами
  const hatch=(S,step,w,bg,v,c='#000')=>{const n=Math.round(S/step),h=document.createElement('canvas');h.width=h.height=S;const g=h.getContext('2d'),R=(i,k)=>{const q=Math.sin(i*127.1+k*311.7+v*74.7)*43758.5453;return q-Math.floor(q)};g.fillStyle=c;g.globalAlpha=bg;g.fillRect(0,0,S,S);g.strokeStyle=c;g.lineCap='round';
    for(let i=-n;i<=2*n;i++){const j=(i+n*3)%n,o=i*S/n+(R(j,1)-.5)*step*.35;g.globalAlpha=.8+.2*R(j,2);g.lineWidth=w*(.8+.4*R(j,3));g.beginPath();for(let t=-S;t<=2*S;t+=S/16){const y=o-t*1+Math.sin(t/S*6.2832+R(j,4)*6.3)*step*.16+S*0,z=y+S;t==-S?g.moveTo(t,z):g.lineTo(t,z)}g.stroke()}return h};
  const HUE={'#c4e6f5':'#4ba8d8','#ffc2cf':'#e8496f','#ffd9a0':'#cf8a35','#ffd23f':'#f5a800'},tint=(n,c)=>{const k=n+c;if(!C[k]&&I[n].complete&&I[n].naturalWidth){const v=C[k]=document.createElement('canvas'),i=I[n];v.width=i.width;v.height=i.height;const g=v.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='multiply';g.fillStyle='#fff';const p=g.createPattern(hatch(128,12.8,6,.14,1,HUE[c]),'repeat');g.fillStyle=p;g.fillRect(0,0,v.width,v.height);g.globalCompositeOperation='destination-in';g.drawImage(i,0,0)}return k};
  // наклейка: рисунок, белая кайма и чёрный контур вокруг, как у героев Kenney
  const A=document.createElement('canvas'),B=document.createElement('canvas'),a2=A.getContext('2d'),b2=B.getContext('2d'),RING=Array.from({length:14},(_,i)=>[Math.cos(i*.4488),Math.sin(i*.4488)]);
  // Готовая наклейка хранится у каждого зверя на своём маленьком холсте. Пересобираем 12 раз в секунду (рисованное и должно чуть подрагивать) или при смене позы, а в остальных кадрах только переносим
  let HP={},hpn=0,turnN=0,fresh=-1;const pose=o=>o&&typeof o=='object'?[o.dir,o.roll,o.gnd,o.fly,o.held,o.st,o.to,o.ph,o.dip,o.full,o.a&&Math.round(o.a*40),o.tilt&&Math.round(o.tilt*16),o.t>0,o.go>0,o.go<0].join():o;
  const sticker=(f,box,flip)=>{const own=new WeakMap,named=new Map;return(...q)=>{const m=x,k=cv.width/640*ZK,t=m.getTransform(),[l,u,r,d]=box(...q),e=Math.ceil(5*k),fx=l*t.a+t.e-e,fy=u*t.d+t.f-e,W=Math.ceil((r-l)*t.a+2*e),H=Math.ceil((d-u)*t.d+2*e);
    if(W<=2*e||H<=2*e||fx+W<0||fy+H<0||fx>cv.width||fy>cv.height)return; // за краем экрана
    const o=q.findLast(a=>a&&typeof a=='object'),M=o?own:named,id=o||q.join();let c=M.get(id);if(!c)M.set(id,c={c:document.createElement('canvas'),n:(turnN+=5)/12%1,t:-1,p:''});
    const tick=Math.floor(clock*(W*H>9e4*k*k/4?4:12)+c.n),p=W+'|'+H+'|'+k+'|'+q.map(pose).join('|');
    if(c.p!=p||c.t!=tick&&fresh!=clock){if(c.p==p)fresh=clock;c.t=tick;c.p=p; // плановых пересборок не больше одной за кадр, чтобы не было рывков
      const g=c.c.getContext('2d');if(c.c.width!=W||c.c.height!=H){c.c.width=W;c.c.height=H}else g.clearRect(0,0,W,H);if(A.width<W||A.height<H){A.width=B.width=Math.max(A.width,W);A.height=B.height=Math.max(A.height,H)}
      const X=Math.floor(fx),Y=Math.floor(fy);c.dx=X-fx;c.dy=Y-fy;const v=calm?0:Math.floor(clock*3+c.n*3)%3,hk=k+'|'+v+!!flip;if(!HP[hk]){if(++hpn>40){HP={};hpn=1}const h=hatch(Math.round(54*k),3.6*k,1.7*k,.13,v+(flip?5:0)),p=HP[hk]=a2.createPattern(h,'repeat');if(flip)p.setTransform(new DOMMatrix([-1,0,0,1,h.width,0]))}
      a2.setTransform(1,0,0,1,0,0);a2.globalAlpha=1;a2.globalCompositeOperation='source-over';a2.clearRect(0,0,A.width,A.height);a2.setTransform(t.a,t.b,t.c,t.d,t.e-X,t.f-Y);x=a2;const Q0=Q;Q=[];f(...q);const det=Q;Q=Q0;x=m;
      for(const [col,w] of [['#2a2a2a',2.7],['#fff',1.25]]){b2.globalCompositeOperation='source-over';b2.clearRect(0,0,W,H);RING.forEach(([u,z],i)=>{const s=col=='#fff'?w:w+Math.sin(i*2.3+v*2.1)*.3;b2.drawImage(A,0,0,W,H,u*s*k,z*s*k,W,H)});b2.globalCompositeOperation='source-in';b2.fillStyle=col;b2.fillRect(0,0,W,H);g.drawImage(B,0,0,W,H,0,0,W,H)}
      a2.setTransform(1,0,0,1,0,0);b2.globalCompositeOperation='source-over';b2.clearRect(0,0,W,H);b2.drawImage(A,0,0,W,H,0,0,W,H);a2.globalCompositeOperation='multiply';a2.globalAlpha=.55;a2.drawImage(B,0,0,W,H,0,0,W,H);a2.globalAlpha=1; // цвет гуще: между штрихами бумага
      a2.globalCompositeOperation='destination-in';a2.fillStyle=HP[hk];a2.fillRect(0,0,A.width,A.height);a2.globalCompositeOperation='source-over';x=a2;det.forEach(f=>f());x=m;g.drawImage(A,0,0,W,H,0,0,W,H)}
    m.save();m.setTransform(1,0,0,1,0,0);m.drawImage(c.c,Math.round(fx+c.dx),Math.round(fy+c.dy));m.restore()}};
  {const raw=elephant;elephant=(d,e)=>{if(!(d.dir<0)&&!d.tilt)return raw(d,e);x.save();if(d.tilt){x.translate(d.x,d.y);x.rotate(d.tilt);x.translate(-d.x,-d.y)}if(d.dir<0){x.translate(2*d.x,0);x.scale(-1,1)}raw(d,e);x.restore()}}hippo=sticker(hippo,b=>[b.x-42,b.y-46,b.x+42,b.y+4]);mouse=sticker(mouse,b=>[b.x-20,b.y-18,b.x+20,b.y+4]);
  giraffe=sticker(giraffe,(d,g)=>[d.x-(d.dir>0?72:130),d.y-L-20,d.x+(d.dir>0?130:72),d.y+82]);elephant=sticker(elephant,d=>d.tilt?[d.x-95,d.y-115,d.x+95,d.y+45]:d.dir<0?[d.x-70,d.y-102,d.x+50,d.y+(d.dip?36:4)]:[d.x-50,d.y-102,d.x+70,d.y+(d.dip?36:4)],1);koala=sticker(koala,(d,k)=>[k.x-24,k.y-55,k.x+24,k.y+42]);
  dillo=sticker(dillo,b=>[b.x-20,b.y-26,b.x+20,b.y+4]);chud=sticker(chud,b=>[b.x-26,b.y-50,b.x+26,b.y+16]);face=sticker(face,()=>[-19,-20,19,18]);hub=sticker(hub,(X,Y)=>[X-20,Y-22,X+20,Y+17]);plate=sticker(plate,R=>R.gate?[R.plate[0]-18,R.plate[1]-58,R.plate[0]+18,R.plate[1]+4]:[0,0,-20,-20]);gate=Object.assign(sticker(gate,R=>R.gate?[R.gate[0]*T-3,R.gate[1]*T-5,R.gate[0]*T+T+3,(R.gate[1]+R.gate[2])*T+1]:[0,0,-20,-20]),{k:0});
  sky=()=>{x.fillStyle='#ebeae5';x.fillRect(0,0,640,360);const px=wide()?cam.x*.25:0,py=wide()?cam.y*.25:0;x.save();x.translate(0,-py);
    for(const [X,Y,k,n] of [[120,34,1,'A'],[330,70,.75,'B'],[590,96,.85,'A']]){const u=((X+clock*3*k-px*.5)%780+780)%780-90;D('background_cloud'+n,u,Y-20,84*k,42*k)}
    x.globalAlpha=.5;for(const [X,h,n] of [[20,130,'tree'],[215,165,'treeLarge'],[330,125,'tree'],[470,160,'treeLarge'],[590,125,'tree']].slice(0,wide()?5:4))D('background_'+n,wide()?((X-px)%720+720)%720-80:X,350-h+(wide()?py:0),h/2,h);x.globalAlpha=1;x.restore()};
  tree=d=>{const q=d.dir,t=d.y-d.h,g=(X,Y,w)=>D('tile_bush',X-w/2,Y-w/2,w,w);
    x.save();x.translate(d.x,t+9);x.scale(q,1);x.rotate(1.19);D('tile_treeTrunk',46,4,36,118,-6,-56,12,56);x.restore();g(d.x+q*57,t-13,24);
    for(let y=d.y;y>t;y-=39){const h=Math.min(39,y-t);D('tile_treeTrunk',46,4,36,h*3,d.x-7,y-h,14,h+.3)}g(d.x-q*6,t-18,58)};
  water=R=>{for(const w of R.water||[]){const X=w[0]*T,Y=w[1]*T,W=w[2]*T,o=calm?0:clock*5%80;x.save();x.beginPath();x.rect(X,Y-8,W,w[3]*T+8);x.clip();x.fillStyle='#fff';x.fillRect(X,Y+7,W,w[3]*T);
    for(let i=-1;i*39.6-o<W+80;i++){x.save();x.translate(X+i*39.6-o,Y-4);if(i&1){x.translate(39.6,0);x.scale(-1,1)}D('tile_water',7,0,114,60,0,0,39.9,20);x.restore()}if(!WP){WP=x.createPattern(hatch(192,12,5.2,.13,2,'#3f9fd2'),'repeat');WP.setTransform(new DOMMatrix([-1,0,0,1,0,0]))}x.globalCompositeOperation='multiply';x.scale(1/3,1/3);x.fillStyle=WP;x.fillRect(X*3,(Y+3)*3,W*3,w[3]*60+30);x.restore()}};let WP=null;
  ground=R=>{const inS=(a,b)=>a<0||a>=ZOO.RW(R)||b<0||b>=ZOO.RH(R)||R.solid.some(c=>a>=c[0]&&a<c[0]+c[2]&&b>=c[1]&&b<c[1]+c[3]),br=(a,b)=>R.solid.some(c=>!c[1]&&a>=c[0]&&a<c[0]+c[2]&&b<c[3]);
    const wet=(a,b)=>(R.water||[]).some(c=>a>=c[0]&&a<c[0]+c[2]&&b>=c[1]);x.fillStyle='#cfcdc6';for(let b=1;b<ZOO.RH(R)-1;b++)for(let a=0;a<ZOO.RW(R);a++)if(!inS(a,b)&&!wet(a,b)&&inS(a,b-1)&&inS(a,b+1))x.fillRect(a*T,b*T,T+.3,T);
    x.fillStyle='#fff';for(const c of R.solid)x.fillRect(c[0]*T-.2,c[1]*T-.2,c[2]*T+.4,c[3]*T+.4);
    for(let b=0;b<ZOO.RH(R);b++)for(let a=0;a<ZOO.RW(R);a++)if(inS(a,b)&&br(a,b))D('tile_brick',7+57*(a&1),7+57*(b&1),57,57,a*T,b*T,T,T);
    for(let b=0;b<ZOO.RH(R);b++)for(let a=0;a<ZOO.RW(R);a++)if(inS(a,b)){const X=a*T,Y=b*T,u=8+56*(a&1),v=8+56*(b&1),n=[];
      if(!inS(a,b-1)){D('tile_top',u,0,56,24,X,Y-1.5,T+.6,9);n.push(0)}if(!inS(a,b+1)){D('tile',u,117,56,11,X,Y+T-2.3,T+.6,4);n.push(1)}
      if(!inS(a-1,b)){D('tile',0,v,8,56,X-1.6,Y,3,T+.6);n.push(2)}if(!inS(a+1,b)){D('tile',120,v,8,56,X+T-1.4,Y,3,T+.6);n.push(3)}
      for(const i of n)for(const j of n)if(i<2&&j>1)el(X+(j-2)*T,Y+i*T,.8,.8,'#2a2a2a')}};
  // ямы со склонами: вырезаем трапецию и обводим
  const dig=R=>{for(const w of R.water||[]){if(!w[5])continue;const a=w[0]*T,b=a+w[2]*T,t=(w[1]-1)*T,d=t+(w[3]+1)*T,s=w[5],P=[[a,t],[a+s,d],[b-s,d],[b,t]];
    x.save();x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(a,t-4);for(const q of P)x.lineTo(...q);x.lineTo(b,t-4);x.fill();x.restore();
    const L=(o,c,z)=>{x.strokeStyle=c;x.lineWidth=z;x.lineJoin=x.lineCap='round';x.beginPath();for(let i=0;i<3;i++){const [p,q]=[P[i],P[i+1]],n=Math.hypot(q[0]-p[0],q[1]-p[1]);for(let u=0;u<=n;u+=6){const k=Math.min(1,u/n),X=p[0]+(q[0]-p[0])*k,Y=p[1]+(q[1]-p[1])*k+o+Math.sin(X*.9)*.5;i||u?x.lineTo(X,Y):x.moveTo(X,Y)}}x.stroke()};
    L(5,PAPER?'#cfcdc6':'#8a6b4a',1.3);L(0,'#2a2a2a',1.9)}
    for(const h of R.hill||[]){const a=h[0]*T,b=a+h[2]*T,t=h[1]*T,d=t+h[3]*T,P=[[a,d],[a+h[4],t],[b-h[5],t],[b,d]];x.fillStyle='#fff';x.beginPath();for(const q of P)x.lineTo(...q);x.lineTo(b,d+9);x.lineTo(a,d+9);x.fill();
      const L=(o,c,z)=>{x.strokeStyle=c;x.lineWidth=z;x.lineJoin=x.lineCap='round';x.beginPath();for(let i=0;i<3;i++){const [p,q]=[P[i],P[i+1]],n=Math.hypot(q[0]-p[0],q[1]-p[1]);for(let u=0;u<=n;u+=6){const k=Math.min(1,u/n),X=p[0]+(q[0]-p[0])*k,Y=p[1]+(q[1]-p[1])*k+o+Math.sin(X*.9)*.5;i||u?x.lineTo(X,Y):x.moveTo(X,Y)}}x.stroke()};L(5,'#cfcdc6',1.3);L(0,'#2a2a2a',1.9)}};
  const land=ground,LC=document.createElement('canvas');let lk='';ground=R=>{const ok=['tile_top','tile','tile_brick'].every(n=>I[n].complete),k=cv.width+JSON.stringify([R.solid,R.water,R.hill,ok]);
    if(k!=lk){lk=k;LC.width=cv.width/640*ZOO.RW(R)*T;LC.height=cv.width/640*ZOO.RH(R)*T;const m=x;x=LC.getContext('2d');x.scale(cv.width/640,cv.width/640);land(R);dig(R);x=m}x.drawImage(LC,0,0,ZOO.RW(R)*T,ZOO.RH(R)*T)}; // земля не меняется: рисуем один раз
  thorns=R=>{const k=tint('tile_spikes','#ffc2cf');for(const [a,b,n] of R.thorn||[])for(let i=0;i<n;i++)D(k,2+63*(i&1),60,63,67,(a+i)*T-.5,b*T-19,T+1,20)};
  crate=b=>D(tint('tile_crateSmall','#ffd9a0'),20,40,88,88,b.x-11,b.y-21.4,22,22);
  sign=R=>{const [X,Y]=R.exit,k=tint('tile_arrowRight','#ffd23f');x.save();if(X<320){x.translate(2*X,0);x.scale(-1,1)}D(k,X-8,Y-42.5+(calm?0:Math.sin(clock*4)*.8),43,43);x.restore()}}

// ---------- события ----------
const puff=(X,Y,c,n,v=90)=>{for(let i=0;i<n;i++)fx.push({k:'p',x:X,y:Y,vx:(Math.random()-.5)*v*2,vy:-Math.random()*v,r:2+Math.random()*3,c,t:0,d:.6})};
let deadT=0;
function events(){const R=RR(),c=s.b[0];for(const e of s.ev){const n=e[1];
  if(e[0]=='call'){if(!demo){learn['s'+n]=(learn['s'+n]||0)+1;if(learn['s'+n]<4)save()}CALL[n]();mouth=.35;fx.push({k:'w',x:c.x,y:c.y-14,f:FR[n],c:known[n]?COL[n]:'#fff',t:0,d:.6,r:150})}
  if(e[0]=='skid'){puff(e[1],e[2],PAPER?'#c9c7c0':'#fff',6,60);play('bonk',.4)} // слон упёрся
  if(e[0]=='turn'){puff(e[1],e[2],PAPER?'#c9c7c0':'#fff',8,70);tone(330,300,.12,'sine',.2,0);tone(300,360,.12,'sine',.2,.1)} // жираф повернулся
  if(e[0]=='drink')for(let i=0;i<6;i++)tone(e[3]?260+i*50:560-i*50,e[3]?320+i*50:500-i*50,.1,'sine',.2,i*.13);
  if(e[0]=='ans'){ANS[n]();const d=spot(n,e[2]);fx.push({k:'n',x:d[0],y:Math.max(16,d[1]),f:FR[n],c:COL[n],t:0,d:1})}
  if(e[0]=='stomp'){shake=.8;tone(75,32,.35,'sine',.55);play('stomp',1,.8);for(const d of s.e)puff(d.x+27,d.y,'#fff',10)}
  if(e[0]=='slide')tone(700,260,.3,'sine',.14);if(e[0]=='whee'){tone(300,760,.25,'sine',.2);puff(n,e[2],'#fff',5)}
  if(e[0]=='grab')tone(300,420,.1,'triangle',.18);if(e[0]=='shake'){play('leaf',.7)||tone(700,240,.22,'triangle',.2);puff(e[1],e[2]+10,'#58c487',8,70)}if(e[0]=='throw')tone(320,900,.22,'sine',.2);
  if(e[0]=='land'){sq=1;play('land',.6)||tone(140,80,.1,'triangle',.25)}if(e[0]=='bonk')play('bonk',.45)||tone(180,110,.09,'square',.07);
  if(e[0]=='open'){tone(523,523,.12,'triangle',.2);tone(784,784,.2,'triangle',.2,.1)}if(e[0]=='shut')play('door',.5)||tone(400,260,.15,'triangle',.15);
  if(e[0]=='splash'){tone(500,120,.3,'sine',.3);puff(n,e[2],'#d9f6ff',16,130);if(s.dead){deadT=.7;drown=RR().name=='Через лужу'}}
  if(e[0]=='mount'){sq=1;tone(240,420,.1,'triangle',.2)}
  if(e[0]=='ouch'){tone(620,300,.16,'square',.09);tone(900,500,.1,'triangle',.12,.05);puff(n,e[2]-8,'#ffd23f',9,110);if(s.dead)deadT=.55}
  if(e[0]=='win'){rec('W');[523,659,784,1046].forEach((f,i)=>tone(f,f,.22,'triangle',.18,i*.09));if(room=='ed'){demo=null;setTimeout(()=>G.onWin&&G.onWin(),700);continue}
    if(RR().map){end=true;continue}done[RR().name]=1;save();if(MAP){const n=RR().name;setTimeout(()=>{if(s.win)toDoor(n)},500)}else if(room==ROOMS.length-1)end=true;else setTimeout(()=>{if(s.win)go(room+1)},500);bar()}}}
// журнал: записываем только то, что случилось на глазах у игрока
const note=k=>{if(FREE||notes[k]||demo||room=='ed')return;notes[k]=1;toast=3.2;save();$('jr').classList.add('new');if(play('note',.5))return;tone(1200,900,.05,'triangle',.08);tone(1000,1300,.07,'triangle',.08,.09)};
function watch(){const c=s.b[0],R=RR(),d=s.b.filter(b=>b.k=='dillo');
  if(c.on&&c.on.part=='neck')note('bridge');if(c.att&&c.att.part=='head')note('lift');if(s.b.some(b=>b.on&&b.on.part=='slope'&&b.sl>90))note('slide');
  if(s.b.some(b=>b.k=='crate'&&Math.abs(b.push)==150)&&s.k.some(k=>k.ph==4))note('push');
  if(d.some(b=>b.gnd&&!b.on&&hit(s,{...b,h:26},b.x,b.y)&&!hit(s,b,b.x,b.y)))note('hole');
  for(const e of s.ev){if(e[0]=='throw')note(c.fly&&c.vy<-150?'throw':'item');if(e[0]=='shake')note('fall');if(e[0]=='brake')note('water');if(e[0]=='bonk'&&d.length)note('turn')}
  if(c.ride>=0&&s.b[c.ride].roll)note('ride');if(R.thorn&&d.some(b=>b.gnd&&c.ride<0&&b.roll&&R.thorn.some(t=>b.x>t[0]*T&&b.x<(t[0]+t[2])*T)))note('armor');
  if(s.e.some(e=>e.t>0)){if(!c.gnd&&c.hc>.2)note('jump');if(d.some(b=>b.roll&&!b.gnd&&b.hc>.2))note('hop')}}
document.fonts?.load('700 21px Caveat','Записал').catch(()=>{});
function drawToast(){if(toast<=0)return;x.font='700 21px Caveat,cursive';const W=x.measureText(TR('Записал в журнал')).width+46,u=Math.min(1,toast*3,(3.2-toast)*4),X=640-(W+10)*u,Y=14;x.save();x.translate(X,Y);x.rotate(-.025);rr(0,0,W,38,3,'#fbf4df');ln([[8,31],[W-8,31]],1,'#b9cfe0');x.fillStyle='#3d4452';x.font='700 21px Caveat,cursive';x.textAlign='left';x.textBaseline='middle';x.fillText(TR('Записал в журнал'),34,19);ln([[11,27],[23,11]],4,'#e0a458');ln([[9.500,29.500],[11,27]],2,'#3d4452');x.textBaseline='alphabetic';x.restore()}
let last=0,acc=0,bumpT=0;
let was=null;const keepPos=()=>{was={s,l:[...s.b,...s.e,...s.k].map(o=>[o,{x:o.x,y:o.y}]).concat(s.g.map(g=>[g,{a:g.a,...(g.p!=null&&g.to>=0?{p:g.p}:{})}]))}};
// 2. если компьютер не успевает, рисуем чуть мельче, а не реже
let res=1,tn=0,tt=0,tp=0,slowN=0,fps=0;const tune=t=>{const d=t-tp;tp=t;if(d>0&&d<200){tn++;tt+=d}if(tn<60)return;fps=1000*tn/tt;tn=tt=0;if(document.hidden)return;if(fps<48&&res>.5){if(++slowN>1){res=Math.max(.5,res-.2);slowN=0}}else slowN=0};
function frame(t){requestAnimationFrame(frame);const dt=G.pause?0:Math.min(.05,(t-last)/1000||0);last=t;toast-=dt;clock+=dt;pad();
  mouth=Math.max(0,mouth-dt);shake=Math.max(0,shake-dt*3);sq=Math.max(0,sq-dt*6);
  for(const f of [...fx])if((f.t+=dt)>=f.d&&f.end)f.end();
  if(playing&&!edit&&next==null)social(dt);fx=fx.filter(f=>f.t<f.d);
  if(next!=null&&(wipe+=dt*(next==room?8:3.5))>=1){wipe=1;load(next);next=null;wdir=-1}else if(next==null)wipe=Math.max(0,wipe-dt*4);
  if(deadT>0&&(deadT-=dt)<=0){if(FREE)rec('X');
    if(room=='ed'||!safe||hit(s,s.b[0],safe[0],safe[1]))go(room);else{ // вылезает там, где последний раз твёрдо стоял; звери и ящики остаются на местах
    const c=s.b[0];Object.assign(c,{ride:-1,rc:0,x:safe[0],y:safe[1],vx:0,vy:0,aim:0,sl:0,fly:false,gnd:true,on:null,att:null});s.dead=false;pend=-1;airOn=false;topY=999;tap=0;for(const k of ['KeyA','KeyD','ArrowLeft','ArrowRight','tL','tR'])K[k]=false;
    puff(c.x,c.y-8,'#d9f6ff',12,90);tone(260,520,.18,'sine',.16);if(drown){drown=false;tipK='steer';tipT=6}}}
  if(playing&&!edit&&next==null){const c0=s.b[0],mvn=K.KeyD||K.ArrowRight||K.tR||K.KeyA||K.ArrowLeft||K.tL||padX||tap;
    if(arm&&clock-arm>HOLD){arm=0;if(playing&&!wheel.on)open('key')}tipT=Math.max(0,tipT-dt);if(tall&&((tall.t-=dt)<=0||Math.abs(s.b[0].x-tall.x)>14))tall=null;
    // первый раз, когда броненосца пора подбросить, время замирает и ждёт, пока игрок позовёт слона
    slowNow=!demo&&!learn.slow&&learn.wheel>1&&can(0)&&pend<0&&!s.e.some(e=>e.t>0)&&s.b.some(b=>{if(b.k!='dillo'||!b.roll||!b.gnd||b.on)return false;const w=hit(s,b,b.x+b.dir*36,b.y);return w&&!w.c&&w.t>b.y-24&&!hit(s,b,b.x+b.dir*22,b.y)&&s.e.some(e=>landAt(RR(),e.x,e.y)==b.land)});
    // первый взлёт: в воздухе время стоит, пока игрок не нажмёт стрелку
    if(!demo&&!learn.air&&learn.wheel>1&&!airOn&&!c0.gnd&&c0.hc>0&&c0.vy<0&&c0.air>.12&&!s.b.some(b=>b.roll)){airOn=true;airX=c0.x}
    if(airOn&&c0.gnd){airOn=false;if(Math.abs(c0.x-airX)>30){learn.air=1;save()}}
    if(!learn.walk&&mvn&&!wheel.on&&(walked+=dt)>.35){learn.walk=1;save()}
    acc+=dt*(slowNow||airOn&&!c0.aim&&!mvn||wheel.on?.3:airOn?.5:1); // при открытом колесе время замедляется, но идёт
    while(acc>=DT){acc-=DT;keepPos();if(demo){const a=demo[demo.f/6|0];if(a){step(s,a[0],demo.f%6?-1:a[1]);demo.f++;events()}else{step(s,0,-1);events()}continue}
      const mv=wheel.on&&wheel.src=='key'?0:Math.sign((K.KeyD||K.ArrowRight||K.tR?1:0)-(K.KeyA||K.ArrowLeft||K.tL?1:0)+padX)||(wheel.on?0:tap);tap=0;
      // зов не теряется, если зверь ещё занят: ждёт до полусекунды
      const busy=s.cd>0||pend==0&&s.e.some(e=>e.t>0)||pend==1&&s.g.some(g=>g.to>=0)||pend==2&&s.k.some(k=>k.ph);
      let c=-1;if(pend>=0&&(!busy||(pendT-=DT)<=0)){c=pend;pend=-1}if(FREE&&!s.dead&&!s.win){if(c>=0){past.push(ZOO.clone(s));if(past.length>80)past.shift();rec((c+1)+'@'+(s.b[0].x|0)+(s.b[0].gnd?'':'^'))}else if(mv!=lastMv&&lastMv)rec((lastMv>0?'>':'<')+(s.b[0].x|0));lastMv=mv}const bx=s.b[0].x;step(s,mv,c);events();watch();if(RR().map&&next==null){const c=s.b[0],R=RR();near=c.gnd?R.doors.find(d=>Math.abs(d[0]-c.x)<22&&Math.abs(d[1]-c.y)<4):null;const q=mv>0&&c.x>631?1:mv<0&&c.x<9?-1:0,N=ROOMS[room+q];if(q&&N?.map){const x=q>0?20:620,y=N.solid.filter(b=>x>=b[0]*T&&x<(b[0]+b[2])*T&&b[1]).reduce((m,b)=>Math.min(m,b[1]*T),999);at=[x,y];go(room+q)}}bumpT-=DT;const h=s.b[0];if(h.gnd&&!h.on&&h.ride<0&&!s.dead&&!(RR().thorn||[]).some(t=>h.x+14>t[0]*T&&h.x-14<(t[0]+t[2])*T&&Math.abs(h.y-t[1]*T)<4)&&hit(s,h,h.x-12,h.y+3)&&hit(s,h,h.x+12,h.y+3)&&!s.b.some(c=>c.k=='crate'&&Math.abs(c.x-h.x)<22&&Math.abs(c.y-18-h.y)<3))safe=[h.x,h.y];if(!h.gnd)topY=Math.min(topY,h.y);else{const d=h.y-topY;topY=999;if(d>70&&!h.on){sq=1.6;puff(h.x,h.y,'#fff',9,60);tone(210,120,.12,'triangle',.25);tone(330,520,.14,'sine',.14,.12);if(d>90&&!learn.fall){learn.fall=1;save();say('fall')}}} // высокое падение: пружинит, и всё
      
      if(mv&&h.gnd&&!h.on&&bumpT<=0&&Math.abs(h.x-bx)<.1){const S=RR().solid,a=Math.floor((h.x+mv*11)/T),b=Math.round(h.y/T)-1,q=(a,b)=>S.some(c=>a>=c[0]&&a<c[0]+c[2]&&b>=c[1]&&b<c[1]+c[3]);
        if(!q(a,b)&&q(a,b-1)){bumpT=.9;sq=1;tone(190,110,.1,'triangle',.2);puff(h.x+mv*9,h.y-25,'#ffd23f',6,45);tall={x:h.x,y:h.y,q:mv,t:2.4};if(!wheel.on)say('tall')}}}}
  $('ts').hidden=!RR()?.map;$('ts').style.visibility=near?'visible':'hidden'; // зовут свайпом или зажатием, кнопка нужна только у двери
  // физика идёт шагами по 1/60 с, экран обновляется как хочет (75, 120, 144 Гц): рисуем положение между двумя шагами, иначе всё дёргается
  const back=[],u=Math.min(1,acc/DT);if(was&&was.s==s)for(const [o,q] of was.l)for(const n in q){const d=o[n]-q[n];if(d&&Math.abs(d)<(n=='a'?.3:20)){back.push([o,n,o[n]]);o[n]=q[n]+d*u}}
  aimCam(dt);draw();for(const [o,n,z] of back)o[n]=z;tune(t)}
if($('ed')&&/[?&]edit/.test(location.search))$('ed').hidden=false; // редактор: только по адресу ?edit
if(FREE){known=[1,1,1,1];G.known=known;Object.assign(learn,{walk:1,wheel:9,air:1,slow:1,fall:1,press:9});$('jr').hidden=true;document.querySelectorAll('.keys,.tap').forEach(e=>e.hidden=true)}
load(BOX?0:MAP?(localStorage[STORE]?room:LAST+ROOMS.slice(LAST).findIndex(r=>r.map)):NEW?ROOMS.length-ZOO.DRAFTS.length:Math.min(room,ROOMS.length-1));requestAnimationFrame(frame);
window.__zoo={get s(){return s},load};
Object.assign(G,{hush(v){mute2=v;hush()},notes,known,saveNotes:save,pause:false,ready:()=>playing&&!edit,cv,go,load,begin,bar,play(list){load('ed');wipe=0;if(list){demo=list;demo.f=0}cv.focus()},setEdit(v){edit=v;wheel.on=false;if(v){next=null;deadT=0;load('ed')}}});
Object.defineProperty(G,'edit',{get:()=>edit});
window.GAME=G;
}
