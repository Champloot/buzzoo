// Buzzoo на клетках, вид сверху. Один твой ход, потом отвечают звери. Никакого времени и случайности.
// Карта: # ограда, ~ вода, . земля, F флаг, @ чудик, m мышь, E слон, жираф > v < ^ (куда лежит шея, 2 клетки)
(root=>{
const D=[[1,0],[0,1],[-1,0],[0,-1]],NECK=2,G='>v<^';
const parse=r=>{const m=r.map,h=m.length,w=m[0].length,R={...r,w,h,t:[],flag:-1},s={p:-1,m:[],e:[],g:[]};
  m.forEach((l,y)=>[...l].forEach((c,x)=>{const i=y*w+x;R.t[i]=c=='#'?1:c=='~'||c=='M'?2:0;if(c=='F')R.flag=i;if(c=='@')s.p=i;if(c=='m')s.m.push(i);if(c=='E')s.e.push(i);if(G.includes(c))s.g.push({i,d:G.indexOf(c)})}));
  return{R,s}};
const clone=s=>({p:s.p,m:[...s.m],e:[...s.e],g:s.g.map(g=>({...g}))});
const go=(R,i,d,n=1)=>{const x=i%R.w+D[d][0]*n,y=(i/R.w|0)+D[d][1]*n;return x<0||y<0||x>=R.w||y>=R.h?-1:y*R.w+x};
const neck=(R,g,d=g.d)=>{const a=[];for(let n=1;n<=NECK;n++)a.push(go(R,g.i,d,n));return a};
const onNeck=(R,s,i)=>s.g.some(g=>neck(R,g).includes(i));
const busy=(s,i)=>s.p==i||s.m.includes(i)||s.e.includes(i)||s.g.some(g=>g.i==i);
// мелкие (чудик и мышь) ходят и по шее, даже над водой. Слона шея не держит: для него это преграда
const small=(R,s,i)=>i>=0&&R.t[i]!=1&&!busy(s,i)&&(R.t[i]!=2||onNeck(R,s,i));
const large=(R,s,i)=>i>=0&&!R.t[i]&&!busy(s,i)&&!onNeck(R,s,i);
// шея поворачивается на четверть круга (w=1 по часовой, 3 против) и везёт тех, кто на ней стоит
function turn(R,s,gi,w,ev){const g=s.g[gi],A=neck(R,g),nd=(g.d+w)%4,B=neck(R,g,nd),P=A.includes(s.p)?-1:s.p,M=s.m.filter(m=>!A.includes(m));
  if(B.some((c,n)=>c<0||R.t[c]==1||s.e.includes(c)||s.g.some(q=>q.i==c||q!=g&&neck(R,q).includes(c))||(A[n]==s.p||s.m.includes(A[n]))&&(P==c||M.includes(c))))return false;
  ev.push({k:'g',i:gi,from:g.d,to:nd,w});g.d=nd;const q=A.indexOf(s.p);if(q>=0){ev.push({k:'p',from:s.p,to:B[q],ride:gi,w});s.p=B[q]}
  s.m=s.m.map((m,i)=>{const q=A.indexOf(m);if(q<0)return m;ev.push({k:'m',i,from:m,to:B[q],ride:gi,w});return B[q]});return true}
// звери отвечают: мышь отступает от чудика на клетку, слон бежит от мыши, пока не упрётся. Каждый не больше раза за ход
function react(R,s,ev){const dm=new Set,de=new Set;for(let k=0;k<12;k++){let ch=false;
  s.m.forEach((m,i)=>{if(dm.has(i))return;for(let d=0;d<4;d++)if(go(R,s.p,d)==m){const t=go(R,m,d);if(small(R,s,t)){s.m[i]=t;dm.add(i);ch=true;ev.push({k:'m',i,from:m,to:t})}break}});
  s.e.forEach((e,i)=>{if(de.has(i))return;const f=[];for(let d=0;d<4;d++)if(s.m.includes(go(R,e,(d+2)%4)))f.push(d);const v=f.filter(d=>!f.includes((d+2)%4));if(v.length!=1)return;
    let t=e;while(large(R,s,go(R,t,v[0])))t=go(R,t,v[0]);if(t!=e){s.e[i]=t;de.add(i);ch=true;ev.push({k:'e',i,from:e,to:t,d:v[0]})}
    // врезался в шею сбоку: толкает её туда, куда бежал
    const c=go(R,t,v[0]),gi=s.g.findIndex(g=>neck(R,g).includes(c)&&(g.d-v[0])%2);if(gi>=0&&!GRID.CALM&&turn(R,s,gi,(v[0]-s.g[gi].d+4)%4,ev)){de.add(i);ch=true}});
  if(!ch)break}}
const scared=(R,s,i)=>[0,1,2,3].some(d=>s.m.includes(go(R,s.e[i],d)));
// ход: 0..3 шаг, 4 зов слона, 5 зов жирафа, 6 постоять. Возвращает новое состояние или null, если ничего не изменилось
function move(R,s0,a){const s=clone(s0),ev=[];
  if(a<4){const t=go(R,s.p,a);if(!small(R,s,t))return null;ev.push({k:'p',from:s.p,to:t,d:a});s.p=t}
  else if(a==4){if(!s.e.length)return null; // топот: соседей подбрасывает прочь от слона через клетку. Через ограду не перелететь
    ev.push({k:'stomp'});const fly=[];for(const e of s.e)for(let d=0;d<4;d++){const n=go(R,e,d);if(n<0)continue;const who=s.p==n?['p',0]:s.m.includes(n)?['m',s.m.indexOf(n)]:0;if(who&&!fly.some(f=>f.k==who[0]&&f.i==who[1]))fly.push({k:who[0],i:who[1],n,d})}
    for(const f of fly){const a=go(R,f.n,f.d),b=go(R,f.n,f.d,2);let t=-1;if(a>=0&&R.t[a]!=1){if(small(R,s,b))t=b;else if(small(R,s,a))t=a}if(t<0)continue;if(f.k=='p')s.p=t;else s.m[f.i]=t;ev.push({k:f.k,i:f.i,from:f.n,to:t,fly:1})}}
  else if(a==5){if(!s.g.length)return null;s.g.forEach((g,gi)=>{if(!turn(R,s,gi,1,ev))ev.push({k:'no',i:gi})})}
  // 6: постоять, пока звери живут своей жизнью
  if(s.p!=R.flag)react(R,s,ev);s.ev=ev;return s}
const key=s=>s.p+'|'+[...s.m].sort((a,b)=>a-b)+'|'+[...s.e].sort((a,b)=>a-b)+'|'+s.g.map(g=>g.d).join('');
// полный перебор: цена 1 за каждое событие (зов, шаг мыши, бег слона), простая ходьба бесплатна
function solve(room,max=2e5){const{R,s}=parse(room),L=[[s]],P=new Map([[key(s),{c:0}]]),done=new Set;let n=0;
  for(let c=0;c<L.length;c++){const q=L[c]||[];for(let h=0;h<q.length;h++){const s=q[h],k=key(s);if(done.has(k))continue;done.add(k);
    if(s.p==R.flag){const path=[];let x=k;while(P.get(x).p!=null){path.unshift(P.get(x).a);x=P.get(x).p}return{ok:true,c,n,path}}
    if(++n>max)return{ok:false,full:false,n};
    for(let a=0;a<7;a++){const t=move(R,s,a);if(!t)continue;const w=a>3||t.ev.length>1?1:0,j=key(t),o=P.get(j);if(o&&o.c<=c+w)continue;P.set(j,{c:c+w,p:k,a});(L[c+w]=L[c+w]||[]).push(t)}}}
  return{ok:false,full:true,n}}
root.GRID={D,NECK,parse,clone,move,neck,onNeck,scared,solve,key,go};
})(typeof window=='undefined'?globalThis:window);
// Комнаты: каждый зверь нужен, проверено полным перебором (tools/grid-check.js)
(typeof window=='undefined'?globalThis:window).GRID.ROOMS=[
{name:'Подкинь',map:['#######','#..~..#','#E.~.F#','#..~..#','#@.~..#','#######']},
{name:'Пугай',map:['########','#..~..F#','#@..~..#','#.Em.~.#','#....~.#','########']},
{name:'Карусель',map:['#########','#...~~..#','#...~~..#','#@..<~.F#','#...~~..#','#...~~..#','#########']},
{name:'Маятник',map:['########','#....~.#','#mE.m~.#','#.@..~F#','########']},
{name:'Подвинься',map:['########','#@...~~#','#..v~~F#','#....~~#','#mE..~~#','########']},
{name:'Два слона',map:['##########','#.E...~..#','#..m..~.F#','#@.E..~..#','#.....~..#','##########']},
{name:'На пути',map:['#########','#.....~.#','#.....~F#','#mE.m.~.#','#.....~.#','#.@...~.#','#########']},
{name:'Вертушка',map:['#########','#...~...#','#@m..~.F#','#.>..~..#','#...E.~.#','#...m~..#','#....~..#','#########']},
{name:'Две мыши',map:['#########','#....~..#','#m.m.~..#','#@.....##','#..E..~F#','#.....~.#','#########']},
{name:'Не спеши',map:['########','#..m~~F#','#..E>~~#','#...~~.#','#@.m~~.#','########']},
{name:'Ходики',map:['##########','#@.....~.#','#m.Em..~.#','#E...m.~F#','##########']},
{name:'Сбить ритм',map:['#########','##....~F#','#.mE.m~.#','#@...~..#','#....~..#','#########']},
{name:'Без зова',map:['#########','#.....~.#','#..E..~##','#...m~<.#','#.....~.#','#.....~F#','#..@..~.#','#########']}];
