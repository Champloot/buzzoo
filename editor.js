{
// Редактор. Комната: grid (18 строк по 32 символа: # земля, ~ вода, . пусто) и ents (звери и предметы, координаты в пикселях поля).
const G=GAME,{ROOMS,headOf}=ZOO,$=i=>document.getElementById(i),T=20,W=32,H=18,KEY='zoo_rooms1';
const NAMES={chud:'Чудик',exit:'Выход',gir:'Жираф',koa:'Коала',tree:'Дерево',ele:'Слон',dillo:'Броненосец',crate:'Ящик',plate:'Кнопка',gate:'Ворота'},TR=e=>e.k=='koa'||e.k=='tree',ONE=['chud','exit','plate','gate'],SND=['слон','жираф','коала','броненосец'];
const blank=()=>({name:'Новая комната',grid:Array.from({length:H},(_,y)=>(y>14?'#':'.').repeat(W)),ents:[{k:'chud',x:50,y:300},{k:'exit',x:600,y:300}]});
let list=[],cur=0,tool='sel',sel=-1,undo=[],redo=[],drag=null,hov=null,sol=null,wk=null,on=false;
try{const d=JSON.parse(localStorage[KEY]||'null');if(d&&d.list.length){list=d.list;cur=Math.min(d.cur,list.length-1)}}catch(e){}
if(!list.length)list=[blank()];
const R=()=>list[cur],store=()=>{try{localStorage[KEY]=JSON.stringify({list,cur})}catch(e){say('Браузер не даёт сохранять. Скопируй код комнаты, чтобы не потерять.')}};
const say=t=>{$('msg').textContent=t};

// сетка -> прямоугольники для ядра
function rects(ch,water){const g=R().grid.map(r=>[...r].map(c=>c==ch)),o=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(g[y][x]){let w=1,h=1;while(x+w<W&&g[y][x+w])w++;
    while(y+h<H&&g[y+h].slice(x,x+w).every(Boolean))h++;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++)g[y+j][x+i]=false;
    if(water&&y&&R().grid[y-1].slice(x,x+w).includes(ch)){const t=o.find(q=>q[0]<=x&&q[0]+q[2]>=x+w&&q[1]+q[3]==y);o.push(t?[x,t[1],w,h+t[3]]:[x,y,w,h])}else o.push([x,y,w,h])}
  return o}
function build(){const r=R(),of=k=>r.ents.filter(e=>e.k==k),p=of('plate')[0],g=of('gate')[0],c=of('chud')[0],x=of('exit')[0];
  return{name:r.name,wake:r.wake===0?0:1,chud:[c.x,c.y],exit:[x.x,x.y],solid:rects('#'),water:rects('~',true),gir:of('gir').map(e=>({x:e.x,y:e.y,dir:e.dir,st:e.st})),...Object.fromEntries(['koa','tree'].map(k=>[k,of(k).map(e=>({x:e.x,y:e.y,h:e.h,dir:e.dir}))])),
    ele:of('ele').map(e=>({x:e.x,y:e.y})),dillo:of('dillo').map(e=>[e.x,e.y,e.dir]),crate:of('crate').map(e=>[e.x,e.y]),...(g?{gate:[Math.floor(g.x/T),Math.round(g.y/T)-g.h,g.h],plate:p?[p.x,p.y]:[-99,-99]}:{})}}
function fromGame(i){const q=ROOMS[i],g=Array.from({length:H},()=>Array(W).fill('.')),fill=(l,c)=>(l||[]).forEach(([x,y,w,h])=>{for(let j=y;j<y+h&&j<H;j++)for(let k=x;k<x+w&&k<W;k++)g[j][k]=c});
  fill(q.water,'~');fill(q.solid,'#');const e=[{k:'chud',x:q.chud[0],y:q.chud[1]},{k:'exit',x:q.exit[0],y:q.exit[1]}];
  for(const k of ['gir','koa','tree','ele'])(q[k]||[]).forEach(d=>e.push({k,...d}));(q.dillo||[]).forEach(d=>e.push({k:'dillo',x:d[0],y:d[1],dir:d[2]}));(q.crate||[]).forEach(d=>e.push({k:'crate',x:d[0],y:d[1]}));
  if(q.gate)e.push({k:'plate',x:q.plate[0],y:q.plate[1]},{k:'gate',x:q.gate[0]*T+10,y:(q.gate[1]+q.gate[2])*T,h:q.gate[2]});
  return{name:q.name+' (копия)',wake:q.wake?1:0,grid:g.map(r=>r.join('')),ents:e}}
// проверка чужого кода: только известные поля и числа в пределах поля
function clean(d){if(!d||!Array.isArray(d.grid)||d.grid.length!=H||!Array.isArray(d.ents)||d.ents.length>60)throw 0;const num=(v,a,b,z)=>Number.isFinite(+v)?Math.max(a,Math.min(b,+v)):z;
  const o={name:String(d.name||'Без названия').slice(0,40),wake:d.wake===0?0:1,grid:d.grid.map(r=>{r=String(r).replace(/[^#~.]/g,'.');return(r+'.'.repeat(W)).slice(0,W)}),
    ents:d.ents.filter(e=>e&&Object.hasOwn(NAMES,e.k)).map(e=>({k:e.k,x:num(e.x,0,640,50),y:num(e.y,0,360,300),dir:+e.dir<0?-1:1,st:Math.round(num(e.st,0,2,2)),h:Math.round(num(e.h,1,TR(e)?300:18,TR(e)?120:3))}))};
  for(const k of ONE){const a=o.ents.filter(e=>e.k==k);if(a.length>1)o.ents=o.ents.filter(e=>e.k!=k||e==a[0])}
  for(const k of ['chud','exit'])if(!o.ents.some(e=>e.k==k))o.ents.push({...blank().ents.find(e=>e.k==k)});return o}

const snap=()=>{undo.push(JSON.stringify(R()));if(undo.length>100)undo.shift();redo=[]};
function changed(){sol=null;stop();ROOMS.ed=build();if(G.edit)G.load('ed');store();ui()}
function swap(a,b){if(!a.length)return;b.push(JSON.stringify(R()));list[cur]=JSON.parse(a.pop());sel=-1;changed()}
const box=e=>({chud:[-9,-28,9,0],exit:[-6,-48,32,0],gir:e.dir>0?[-52,-4,8,40]:[-8,-4,52,40],koa:[-15,-e.h-20,15,0],tree:[-15,-e.h-20,15,0],ele:[-42,-72,60,0],dillo:[-13,-16,13,0],crate:[-10,-19,10,0],plate:[-12,-9,12,2],gate:[-10,-e.h*T,10,0]})[e.k];
function at(x,y){let b=-1,A=1e9;R().ents.forEach((e,i)=>{const q=box(e),a=(q[2]-q[0])*(q[3]-q[1]);if(x>=e.x+q[0]&&x<=e.x+q[2]&&y>=e.y+q[1]&&y<=e.y+q[3]&&a<A){A=a;b=i}});return b}
const pos=e=>{const r=G.cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*640,(e.clientY-r.top)/r.height*360]};
const cell=(x,y)=>[Math.max(0,Math.min(W-1,Math.floor(x/T))),Math.max(0,Math.min(H-1,Math.floor(y/T)))];
function put(e,x,y){e.x=e.k=='gate'?cell(x,y)[0]*T+10:Math.max(10,Math.min(630,Math.round(x/10)*10));e.y=e.k=='gir'?Math.max(20,Math.min(340,Math.round(y/10)*10)):Math.max(20,Math.min(360,Math.round(y/T)*T))}
G.cv.addEventListener('pointerdown',ev=>{if(!G.edit||ev.button)return;const [x,y]=pos(ev);G.cv.setPointerCapture(ev.pointerId);
  if(tool=='sel'){sel=at(x,y);if(sel>=0){const e=R().ents[sel];drag={t:'mv',dx:e.x-x,dy:e.y-y,moved:false}}ui()}
  else if('#~.'.includes(tool)){const c=cell(x,y);drag={t:'rect',a:c,b:c}}
  else{snap();let i=ONE.includes(tool)?R().ents.findIndex(e=>e.k==tool):-1;if(i<0){R().ents.push({k:tool,dir:1,st:2,h:TR({k:tool})?120:3});i=R().ents.length-1}
    const e=R().ents[i];put(e,x,tool=='gir'?y:(cell(x,y)[1]+1)*T);sel=i;tool='sel';drag={t:'mv',dx:e.x-x,dy:e.y-y,moved:true};changed()}});
G.cv.addEventListener('pointermove',ev=>{if(!G.edit)return;const [x,y]=pos(ev);hov=cell(x,y);if(!drag)return;
  if(drag.t=='rect')drag.b=hov;else{const e=R().ents[sel],o={...e};put(o,x+drag.dx,y+drag.dy);if(o.x!=e.x||o.y!=e.y){if(!drag.moved){snap();drag.moved=true}Object.assign(e,o);ROOMS.ed=build();G.load('ed')}}});
const span=()=>[Math.min(drag.a[0],drag.b[0]),Math.min(drag.a[1],drag.b[1]),Math.max(drag.a[0],drag.b[0]),Math.max(drag.a[1],drag.b[1])];
G.cv.addEventListener('pointerup',()=>{if(!drag)return;const d=drag;if(d.t=='rect'){const [a,b,c,e]=span();snap();R().grid=R().grid.map((r,y)=>y<b||y>e?r:r.slice(0,a)+tool.repeat(c-a+1)+r.slice(c+1));
    if(tool=='.')R().ents=R().ents.filter(q=>q.k=='chud'||q.k=='exit'||!(q.x>=a*T&&q.x<=(c+1)*T&&q.y>b*T&&q.y<=(e+1)*T));sel=-1;drag=null;changed()}
  else{drag=null;if(d.moved)changed()}});
G.cv.addEventListener('pointercancel',()=>{drag=null});
G.over=x=>{x.strokeStyle='#14323a22';x.lineWidth=.6;x.beginPath();for(let i=1;i<W;i++){x.moveTo(i*T,0);x.lineTo(i*T,360)}for(let i=1;i<H;i++){x.moveTo(0,i*T);x.lineTo(640,i*T)}x.stroke();
  const pl=R().ents.find(e=>e.k=='plate');if(pl&&!R().ents.some(e=>e.k=='gate')){x.fillStyle='#ffd23f';x.fillRect(pl.x-10,pl.y-5,20,6)}
  if(drag&&drag.t=='rect'){const [a,b,c,e]=span();x.fillStyle={'#':'#2f5661bb','~':'#3aa6c9bb','.':'#ff5d8f66'}[tool];x.fillRect(a*T,b*T,(c-a+1)*T,(e-b+1)*T)}
  else if(hov&&tool!='sel'){x.strokeStyle='#ff5d8f';x.lineWidth=2;x.strokeRect(hov[0]*T,hov[1]*T,T,T)}
  if(sel>=0&&R().ents[sel]){const e=R().ents[sel],q=box(e);x.strokeStyle='#ff5d8f';x.lineWidth=2;x.setLineDash([5,4]);x.strokeRect(e.x+q[0]-2,e.y+q[1]-2,q[2]-q[0]+4,q[3]-q[1]+4);x.setLineDash([]);
    if(e.k=='gir'){x.globalAlpha=.4;x.strokeStyle='#b86a24';x.setLineDash([3,4]);for(const a of [0,Math.PI/4,Math.PI/2]){const h=headOf(e,a);x.beginPath();x.moveTo(e.x,e.y);x.lineTo(...h);x.stroke()}x.setLineDash([]);x.globalAlpha=1}}};

// ---------- панель ----------
const P=$('panel'),b=(id,t,c='')=>`<button id="${id}" class="${c}">${t}</button>`;
P.innerHTML=`<div id="tools">${[['sel','Выбрать'],['#','Земля'],['~','Вода'],['.','Ластик'],...Object.entries(NAMES)].map(([k,t])=>`<button data-t="${k}">${t}</button>`).join('')}</div>
<div id="props"><span id="who"></span>${b('flip','Развернуть')}${b('pose','Поза')}${b('up','Выше')}${b('dn','Ниже')}${b('del','Удалить')}</div>
<div>${b('play','Играть','go')}${b('chk','Проверить')}${b('show','Показать решение')}${b('un','Отменить')}${b('rd','Вернуть')}</div>
<div><select id="pick" aria-label="Мои комнаты"></select><input id="nm" maxlength="40" aria-label="Название комнаты">${b('new','Новая')}<select id="cp" aria-label="Взять комнату из игры"><option value="">Взять из игры…</option>${ROOMS.map((r,i)=>`<option value="${i}">${i+1}. ${r.name}</option>`).join('')}</select>${b('rm','Удалить комнату')}${b('code','Код комнаты')}</div>
<div id="cbox" hidden><textarea id="ctx" aria-label="Код комнаты" spellcheck="false"></textarea>${b('ccopy','Скопировать')}${b('cload','Загрузить из кода')}</div><div id="msg" role="status"></div>`;
function ui(){const e=R().ents[sel];for(const q of P.querySelectorAll('[data-t]'))q.setAttribute('aria-pressed',q.dataset.t==tool);
  for(const i of ['flip','pose','up','dn','del'])$(i).hidden=true;$('who').textContent='Ничего не выбрано';if(e){$('who').textContent=NAMES[e.k]+':';$('flip').hidden=!['gir','koa','tree','dillo'].includes(e.k);$('pose').hidden=e.k!='gir';$('up').hidden=$('dn').hidden=!['koa','tree','gate'].includes(e.k);$('del').hidden=['chud','exit'].includes(e.k)}
  $('un').disabled=!undo.length;$('rd').disabled=!redo.length;$('show').disabled=!sol;
  $('pick').replaceChildren(...list.map((r,i)=>new Option((i+1)+'. '+r.name,i,false,i==cur)));if(document.activeElement!=$('nm'))$('nm').value=R().name}
const act=(id,f)=>{$(id).onclick=()=>{const e=R().ents[sel];if(e){snap();f(e);changed()}}};
act('flip',e=>e.dir=-e.dir);act('pose',e=>e.st=(e.st+1)%3);act('up',e=>TR(e)?e.h=Math.min(300,e.h+20):e.h=Math.min(18,e.h+1));act('dn',e=>TR(e)?e.h=Math.max(40,e.h-20):e.h=Math.max(1,e.h-1));
const del=()=>{const e=R().ents[sel];if(e&&e.k!='chud'&&e.k!='exit'){snap();R().ents.splice(sel,1);sel=-1;changed()}};$('del').onclick=del;
$('tools').onclick=e=>{const q=e.target.closest('[data-t]');if(q){tool=q.dataset.t;sel=-1;ui();say(tool=='sel'?'Нажми на зверя или предмет, чтобы выбрать, и тащи, чтобы передвинуть.':'#~.'.includes(tool)?'Тяни по полю, чтобы залить прямоугольник.':tool=='gir'?'Нажми туда, где должна быть спина жирафа. Ноги сами дойдут до низа.':'Нажми на клетку, где это поставить.')}};
$('un').onclick=()=>swap(undo,redo);$('rd').onclick=()=>swap(redo,undo);
const open=i=>{cur=i;sel=-1;undo=[];redo=[];changed()},add=r=>{list.push(r);open(list.length-1)};
$('pick').onchange=e=>open(+e.target.value);$('new').onclick=()=>add(blank());$('cp').onchange=e=>{if(e.target.value!=='')add(fromGame(+e.target.value));e.target.value=''};
$('nm').oninput=e=>{R().name=e.target.value||'Без названия';store();$('pick').options[cur].text=(cur+1)+'. '+R().name};
let sure=0;$('rm').onclick=()=>{if(Date.now()-sure>3000){sure=Date.now();say('Нажми «Удалить комнату» ещё раз, чтобы удалить «'+R().name+'». Вернуть её будет нельзя.');return}sure=0;list.splice(cur,1);if(!list.length)list=[blank()];open(Math.min(cur,list.length-1));say('Комната удалена.')};
$('code').onclick=()=>{$('cbox').hidden=!$('cbox').hidden;$('ctx').value=JSON.stringify(R())};
$('ccopy').onclick=()=>{$('ctx').value=JSON.stringify(R());$('ctx').select();navigator.clipboard.writeText($('ctx').value).then(()=>say('Код скопирован.'),()=>say('Код выделен, скопируй его через Ctrl+C.'))};
$('cload').onclick=()=>{try{add(clean(JSON.parse($('ctx').value)));$('cbox').hidden=true;say('Комната загружена.')}catch(e){say('Это не похоже на код комнаты. Проверь, что он скопирован целиком.')}};

function toEdit(m){if(!on)return;document.body.classList.add('ed');P.hidden=false;ROOMS.ed=build();G.setEdit(true);$('play').textContent='Играть';if(m)say(m)}
function run(l){G.setEdit(false);G.play(l);$('play').textContent='Вернуться к правке'}
$('play').onclick=()=>G.edit?run():toEdit('');
$('show').onclick=()=>{if(sol)run(sol.acts.map(a=>[...a]))};
G.onWin=()=>{if(on)toEdit('Комната пройдена.')};
$('ed').onclick=()=>{on=!on;G.begin();$('ed').textContent=on?'Выйти из редактора':'Редактор';if(on){toEdit('Тяни по полю, чтобы рисовать землю и воду. Комнаты сохраняются в этом браузере.');ui()}else{stop();document.body.classList.remove('ed');P.hidden=true;G.setEdit(false);G.load(0);G.cv.focus()}};
function stop(){if(wk){wk.terminate();wk=null;$('chk').textContent='Проверить'}}
const word=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
$('chk').onclick=()=>{if(wk){stop();say('Проверка остановлена.');return}
  if(R().ents.some(e=>e.k=='gate')&&!R().ents.some(e=>e.k=='plate')){say('У ворот нет кнопки, они никогда не откроются.');return}
  const no=()=>{stop();say('Проверка здесь не запустилась. Играть в комнату всё равно можно.')};
  try{wk=new Worker('solver.js?v='+(window.BUZZOO||0))}catch(e){return no()}$('chk').textContent='Остановить';say('Ищу решение…');wk.onerror=no;
  wk.onmessage=e=>{const q=e.data;if(q.n){say('Ищу решение… просмотрено '+Math.round(q.n/1000)+' тыс. положений');return}stop();const r=q.r;
    if(r.ok){sol=r;ui();const n=r.calls.length;say(`Проходима: ${n} ${word(n,'зов','зова','зовов')}${r.best?', меньше не нашлось':', возможно, есть и короче'}. ${n?'Порядок: '+r.calls.map(c=>SND[c]).join(', ')+'.':'Звери не нужны, можно просто дойти.'}`)}
    else say(r.sure?'Решения нет: перебраны все положения, выхода не достичь.':'Решение не нашлось за отведённый перебор. Комната либо непроходима, либо слишком сложная для проверки.')};
  wk.postMessage(build())};
addEventListener('keydown',e=>{if(!G.edit||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const z=e.code=='KeyZ'&&(e.ctrlKey||e.metaKey);if(z){e.preventDefault();e.shiftKey?swap(redo,undo):swap(undo,redo)}else if(e.code=='Delete'||e.code=='Backspace'){e.preventDefault();del()}else if(e.code=='KeyF')$('flip').hidden||$('flip').click()});
window.__ed={fromGame,build,use(r){list=[r];cur=0},get list(){return list}};
}
