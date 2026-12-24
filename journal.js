// Журнал зоопарка: карандашные записи о том, что игрок уже видел сам. Записи добавляет view.js (GAME.notes).
(()=>{const G=GAME,$=i=>document.getElementById(i),dlg=$('book');
const INKC='#3d4452',RED='#c8452f';
// ---------- карандаш: каждая линия чуть дрожит и проведена дважды ----------
let x,seed=1;const rnd=()=>(seed=seed*48271%2147483647)/2147483647-.5;
function ln(p,c=INKC,w=1.5){for(let k=0;k<2;k++){x.strokeStyle=c;x.globalAlpha=k?.45:.85;x.lineWidth=w*(k?.8:1);x.beginPath();p.forEach(([a,b],i)=>{if(!i){x.moveTo(a+rnd(),b+rnd());return}
  const [u,v]=p[i-1],n=Math.max(1,Math.hypot(a-u,b-v)/14|0);for(let j=1;j<=n;j++)x.lineTo(u+(a-u)*j/n+rnd()*1.3,v+(b-v)*j/n+rnd()*1.3)});x.stroke()}x.globalAlpha=1}
const arc=(X,Y,a,b=a,f=0,t=6.5,c,w)=>{const p=[];for(let i=0;i<=16;i++){const q=f+(t-f)*i/16;p.push([X+Math.cos(q)*a,Y+Math.sin(q)*b])}ln(p,c,w)};
const hatch=(X,Y,w,h,s=5)=>{x.save();x.beginPath();x.ellipse(X,Y,w,h,0,0,7);x.clip();for(let q=-w-h;q<w+h;q+=s)ln([[X+q,Y+h],[X+q+h,Y-h]],'#8a90a0',.9);x.restore()};
const dot=(X,Y,r=1.5)=>{x.fillStyle=INKC;x.beginPath();x.arc(X,Y,r,0,7);x.fill()};
const arrow=(p,dash)=>{if(dash)x.setLineDash([6,5]);ln(p,RED,1.9);x.setLineDash([]);const [a,b]=p.at(-1),[u,v]=p.at(-2),q=Math.atan2(b-v,a-u);for(const o of [2.6,-2.6])ln([[a,b],[a+Math.cos(q+o)*8,b+Math.sin(q+o)*8]],RED,1.9)};
const curve=(a,b,h,n=12)=>Array.from({length:n+1},(_,i)=>{const u=i/n;return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.sin(u*Math.PI)*h]});
const ground=(a,b,y=104)=>{ln([[a,y],[b,y]]);for(let q=a+6;q<b-4;q+=13)ln([[q,y+2],[q-5,y+8]],'#8a90a0',.9)};
const water=(a,b,y=108)=>{for(const o of [0,6])ln(Array.from({length:9},(_,i)=>[a+(b-a)*i/8,y+o+(i%2?-2.5:1)]),'#5b86a8',1.2)};
const chud=(X,Y)=>{ln([[X-6,Y-3],[X-7,Y-10],[X-8.5,Y-17],[X-7,Y-24],[X,Y-27],[X+7,Y-24],[X+8.5,Y-17],[X+7,Y-10],[X+6,Y-3],[X-6,Y-3]]);for(const o of [-1,1]){ln([[X+o*7,Y-23],[X+o*8.5,Y-31],[X+o*3,Y-26]]);arc(X+o*3.8,Y-16,2.7,3);dot(X+o*3.6,Y-15.5,1.3);ln([[X+o*7,Y-20],[X+o*1.2,Y-17]],INKC,1.7);ln([[X+o*2.8,Y-9],[X+o*1.8,Y-11.500],[X+o*.8,Y-9]],INKC,1);ln([[X+o*4,Y-3],[X+o*4,Y]])}ln([[X-3,Y-9],[X+3,Y-9]],INKC,1)};
const gir=(X,Y,a,q)=>{const c=Math.cos(a),s=Math.sin(a),L=52,hx=X+q*L*c,hy=Y-L*s;ln([[X,Y],[X-q*34,Y],[X-q*36,Y+14],[X+q*2,Y+15],[X,Y]]);for(const o of [2,10,25,33])ln([[X-q*o,Y+15],[X-q*o,Y+32]]);
  ln([[X-q*4*s,Y-1],[hx-q*4*s,hy+3]]);ln([[X+q*4*s,Y+8*c],[hx+q*4*s,hy+8*c]]);ln([[hx-9,hy],[hx+9,hy],[hx+q*11,hy+7],[hx-q*7,hy+8],[hx-9,hy]]);dot(hx+q*3,hy+4,1.2);for(const u of [.3,.55,.8])arc(X+q*L*u*c,Y-L*u*s+3*c,2.2);for(const o of [9,20,28])arc(X-q*o,Y+7,3,2.4);ln([[X-q*35,Y+2],[X-q*40,Y+11]])};
const koala=(X,Y)=>{arc(X-8,Y-7,4.5);arc(X+8,Y-7,4.5);arc(X,Y,8.5,7.5);hatch(X,Y+11,5,6);arc(X,Y+12,5.5,6.5);arc(X,Y+1,1.8,3);dot(X-4,Y-1.5,1.2);dot(X+4,Y-1.5,1.2)};
const tree=(X,Y,h,q)=>{ln([[X-3,Y],[X-2,Y-h]]);ln([[X+3,Y],[X+2,Y-h]]);for(const [a,b,r] of [[-13,2,11],[13,2,11],[0,-8,14]])arc(X+a,Y-h-6+b,r,r*.8);if(q){ln([[X,Y-h+4],[X+q*24,Y-h-1]],INKC,2.4);arc(X+q*28,Y-h-2,5,2.6)}};
const ele=(X,Y)=>{hatch(X-2,Y-26,19,13,6);arc(X-2,Y-26,23,16);arc(X+23,Y-33,11,11);arc(X+16,Y-32,6,9);dot(X+27,Y-35);ln([[X+32,Y-30],[X+37,Y-20],[X+35,Y-10],[X+40,Y-8]],INKC,2.2);for(const o of [-18,-8,6,15])ln([[X+o,Y-14],[X+o,Y]],INKC,2.4)};
const dil=(X,Y,q=1,roll)=>{if(roll){arc(X,Y-9,9);arc(X,Y-9,5,5,.5,5)}else{arc(X,Y-3,12,12,Math.PI,6.283);ln([[X-12,Y-3],[X+q*12,Y-3]]);ln([[X+q*10,Y-7],[X+q*18,Y-5],[X+q*11,Y-2]]);for(const o of [-6,-1,4])ln([[X+o-1,Y-3],[X+o,Y-13]],'#8a90a0',1);ln([[X-5,Y-3],[X-5,Y]]);ln([[X+5,Y-3],[X+5,Y]])}};
const thorn=(a,b)=>{for(let q=a;q<b;q+=12){ln([[q,104],[q+5,92],[q+12,103]]);ln([[q+3,95],[q-1,89]],INKC,1.1);ln([[q+8,96],[q+11,89]],INKC,1.1)}};
const box=(X,Y)=>{ln([[X-9,Y],[X-9,Y-18],[X+9,Y-18],[X+9,Y],[X-9,Y]]);ln([[X-8,Y-1],[X+8,Y-17]]);ln([[X-9,Y-14],[X+9,Y-14]],'#8a90a0',1)};
const star=(X,Y)=>{for(let i=0;i<6;i++)ln([[X+Math.cos(i*1.05)*4,Y+Math.sin(i*1.05)*4],[X+Math.cos(i*1.05)*10,Y+Math.sin(i*1.05)*10]],RED,1.5)};
// ---------- записи: зверь → [ключ, подпись, рисунок 200×124] ----------
const PAGES=[
 ['Жираф',1,()=>{x.translate(-30,-28);x.scale(1.9,1.9);gir(52,60,1,1)},[
  ['bridge','Когда шея лежит, по ней можно ходить',()=>{ground(2,52,72);gir(138,72,0,-1);chud(98,72);water(56,102);water(150,198)}],
  ['lift','Голова плоская. Встань на неё, и она тебя поднимет',()=>{gir(80,84,1.57,1);chud(80,32);arrow([[118,80],[118,30]]);ground(136,196,34)}],
  ['slide','Наклонил шею, и получилась горка',()=>{gir(84,76,.785,-1);chud(62,48);arrow([[74,46],[98,64],[124,66],[158,88]]);ground(156,198,100);water(20,150,116)}]]],
 ['Коала',2,()=>{x.translate(-70,-14);x.scale(3,3);koala(56,22)},[
  ['throw','Хватает того, кто у дерева, и бросает туда, куда смотрит ветка',()=>{ground(2,96);tree(52,104,62,1);koala(52,52);arrow(curve([62,40],[156,66],22),1);chud(168,72);ground(140,198,74)}],
  ['item','Ящики и других зверей тоже',()=>{ground(2,96);tree(52,104,62,1);koala(52,52);arrow(curve([62,40],[150,66],22),1);box(168,72);dil(26,104);ground(140,198,74)}],
  ['fall','Пока она невысоко, топот её стряхивает. Бежит на другое дерево',()=>{ground(2,198);tree(44,104,60,0);tree(160,104,60,0);star(44,84);koala(100,88);arrow([[62,98],[82,98]]);arrow([[116,98],[142,98]])}],
  ['push','На бегу толкает ящик',()=>{ground(2,198);koala(74,88);box(98,104);arrow([[116,94],[158,94]]);ln([[50,84],[60,84]]);ln([[46,92],[58,92]])}]]],
 ['Слон',0,()=>{x.translate(-10,-60);x.scale(1.8,1.8);ele(50,94)},[
  ['jump','Топнет, и все на этой земле подскочат',()=>{ground(2,198);ele(56,104);star(98,104);chud(146,70);arrow([[166,100],[166,62]])}],
  ['hop','Если броненосец катится, от топота он перелетит',()=>{ground(2,198);ele(38,104);ln([[122,104],[122,86],[140,86],[140,104]]);dil(92,104,1,1);arrow(curve([102,88],[172,92],34),1);dil(180,104,1,1)}]]],
 ['Броненосец',3,()=>{x.translate(-90,-190);x.scale(3.3,3.3);dil(54,86,1)},[
  ['turn','Катится до стены и разворачивается',()=>{ground(2,198);ln([[172,104],[172,40],[194,40],[194,104]]);arrow([[60,82],[150,82]]);arrow([[150,68],[84,68]]);dil(158,104,-1);star(172,90)}],
  ['hole','Пролезет там, где я не пройду',()=>{ground(2,198);ln([[104,40],[104,82],[196,82]]);ln([[104,40],[196,40]]);for(const y of [54,68])ln([[104,y],[196,y]],'#8a90a0',1);chud(84,104);dil(140,104,1);arrow([[158,96],[188,96]])}],
  ['water','Воды боится: тормозит на краю',()=>{ground(2,112,84);dil(98,84,1);water(116,198);arrow([[40,74],[76,74]]);ln([[122,60],[122,72]],RED,2.4);dot(122,78,1.8)}],
  ['armor','Он в панцире: колючки ему нипочём',()=>{ground(2,198);thorn(60,190);dil(112,102,1,1);arrow([[130,82],[172,82]]);chud(26,104);ln([[44,60],[44,74]],RED,2.6);dot(44,80,2)}],
  ['ride','На нём можно ехать!',()=>{ground(2,198);thorn(20,190);dil(86,102,1,1);chud(86,85);arrow([[112,66],[164,66]]);ln([[58,62],[68,62]]);ln([[52,72],[66,72]])}]]]];
// норы и вода для броненосца сейчас ни в одной комнате не встречаются: таких записей не показываем
for(const p of PAGES)p[3]=p[3].filter(q=>!['hole','water'].includes(q[0]));
function draw(cv,f,s){seed=s;const d=Math.min(2,devicePixelRatio||1)*1.5;cv.width=200*d;cv.height=124*d;x=cv.getContext('2d');x.scale(d,d);x.lineCap=x.lineJoin='round';f()}
function render(){const n=G.notes,b=$('pages');b.textContent='';let got=0,all=0;
  PAGES.forEach(([name,i,face,list],p)=>{const met=G.known[i],S=document.createElement('section'),h=document.createElement('h2');h.textContent=TR(met?name:'Кто-то ещё…');S.append(h);
    if(met){const c=document.createElement('canvas');c.className='face';c.setAttribute('aria-hidden','true');draw(c,face,p*97+5);S.append(c)}
    const L=document.createElement('div');list.forEach(([k,t,f],q)=>{all++;const g=document.createElement('figure');if(n[k]){got++;const c=document.createElement('canvas');c.setAttribute('aria-hidden','true');draw(c,f,p*100+q*13+7);const l=document.createElement('figcaption');l.textContent=TR(t);g.append(c,l);if(n[k]==1)g.className='fresh'}
      else{g.className='no';g.textContent='?';g.setAttribute('aria-label',TR('Ещё не видел'))}L.append(g)});S.append(L);b.append(S)});
  $('count').textContent=got+TR(' из ')+all;for(const k in n)n[k]=2;G.saveNotes()}
G.book=()=>{if(dlg.open)return dlg.close();render();G.pause=true;dlg.showModal();$('jr').classList.remove('new');$('pages').scrollTop=0};
dlg.addEventListener('close',()=>{G.pause=false;G.cv.focus()});dlg.addEventListener('click',e=>{if(e.target==dlg)dlg.close()});
$('jr').onclick=G.book;$('shut').onclick=()=>dlg.close();
addEventListener('keydown',e=>{if(e.code=='KeyJ'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!/INPUT|TEXTAREA/.test(e.target.tagName)&&(dlg.open||G.ready())){e.preventDefault();G.book()}});
})();
