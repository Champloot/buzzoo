// Спокойный решатель для новых правил: действие, потом ждём, пока всё замрёт. Без ловкости: чистая загадка.
// Поиск по числу зовов. Ходьба бесплатна, но мышь от неё бегает, поэтому положение мыши входит в состояние.
require('../core.js');const Z=ZOO,r=Math.round,SG=10;
const rest=s=>{const c=s.b[0];if(c.held||c.att||c.sl||c.slip||!c.gnd)return false;for(const g of s.g)if(g.to>=0)return false;for(const e of s.e)if(e.t>0)return false;
 for(let j=0;j<s.w.length;j++)if(s.w[j]!=s.wt[j])return false;
 for(const k of s.k)if(k.ph&&k.ph!=6&&k.ph!=8&&k.ph!=9)return false;for(let i=1;i<s.b.length;i++){const b=s.b[i];if(!b.gnd||b.held||b.att||b.sl||b.roll||Math.abs(b.vx)>1||b.esc||b.go&&b.k!='hippo')return false}return true};
const step=Z.step;
function settle(s,max=700){let q=0,x=s.b.map(b=>b.x),n=0;for(let f=0;f<max;f++){if(s.dead||s.win)return s;if(rest(s)){if(++q>4&&f>10)return s}else q=0;step(s,0,-1);
  if(f%40==39){let m=0;s.b.forEach((b,i)=>{m=Math.max(m,Math.abs(b.x-x[i])+Math.abs(b.y-(x.y?.[i]??1e9)));x[i]=b.x});(x.y=x.y||[]);s.b.forEach((b,i)=>x.y[i]=b.y);if(m<.5&&++n>2&&s.b[0].gnd)return s}}return s}
function act(s0,m,a,hold){const s=Z.clone(s0);const L=a==0?9:0;step(s,L?0:m,a);for(let f=1;f<hold+L&&!s.dead&&!s.win;f++)step(s,f<L?0:m,-1); // топот: стрелку жмут уже в воздухе
 // край: доходим до падения, чтобы не застревать на кромке
 if(m&&a<0&&s.b[0].gnd){const p=Z.clone(s);for(let i=0;i<3;i++)step(p,0,-1);if(!p.b[0].gnd)for(let i=0;i<4;i++)step(s,m,-1)}
 return settle(s)}
let CZ=1; // грубость: 2 для комнат с мышью, быстрее, но может пропустить решение
const key=s=>{let t='';for(const b of s.b)t+=(b.k=='mouse'?r(b.x/14/CZ):b.k=='chud'?r(b.x/8/(CZ>1?1.5:1)):r(b.x/10/CZ))+','+r(b.y/8)+(b.k=='chud'?'':b.k=='dillo'||b.k=='ele'?b.dir:'')+(b.full?'f':'')+(b.ride>=0?'v':'')+(b.k=='hippo'&&b.trip?'t'+b.trip:'')+'|';for(const g of s.g)t+=g.st+''+g.dir;for(const k of s.k)t+='k'+(k.ph?k.ph+','+r(k.x/12):k.at);return t+s.wt.join('')+(s.b[0].on&&s.b[0].on.id?s.b[0].dir:'')};
exports.key=key;
const NM='СЖКБ';
exports.solve=(room,o={})=>{CZ=o.z||+process.env.Z||1;const maxN=o.n||6000,maxC=o.c||30,ms=o.ms||6e4,t0=Date.now();Z.ROOMS.t=room;
 const N=[],id=new Map;const add=(s,c,p,m,a)=>{const k=s.win?'WIN':key(s);let i=id.get(k);if(i==null){i=N.length;id.set(k,i);N.push({s,win:s.win,c,p,m,a,x:s.b[0].x,y:s.b[0].y})}else if(c<N[i].c&&!N[i].done)Object.assign(N[i],{c,p,m,a,s,x:s.b[0].x,y:s.b[0].y});else return -1;return i};
 let s=Z.make('t');for(let i=0;i<30;i++)step(s,0,-1);settle(s);add(s,0,-1);const L=[[0]];const calls=[];
 if(room.ele?.length)calls.push([0,0],[0,1],[0,-1]);if(room.gir?.length)calls.push([1,0]);if(room.koa?.length)calls.push([2,0]);if(room.dillo?.length||room.hip?.some(h=>!h[3]))calls.push([3,0]);
 const ban=o.ban||(()=>false);let n=0,win=-1,full=true;
 out:for(let c=0;c<L.length&&win<0;c++){const q=L[c]||[];if(c>maxC){full=false;break}for(let h=q.length?0:0;q.length;){const i=q.pop(),e=N[i];if(e.done||e.c<c)continue;e.done=true;if(e.win){win=i;break out}
   if(++n>maxN||Date.now()-t0>ms){full=false;break out}
   for(const m of [1,-1]){const t=act(e.s,m,-1,SG);if(t.dead||ban(t,e.s))continue;const j=add(t,c,i,m,-1);if(j>=0&&j!=i)q.push(j)}
   for(const [a,m] of calls){const t=act(e.s,m,a,m?22:1);if(t.dead||ban(t,e.s))continue;const j=add(t,c+1,i,m,a);if(j>=0&&j!=i)(L[c+1]=L[c+1]||[]).push(j)}
   if(!o.keep)e.s=null}}
 const path=[];for(let i=win;i>=0;i=N[i].p)path.unshift(i);
 return{ok:win>=0,full,n,c:win>=0?N[win].c:-1,ms:Date.now()-t0,acts:path.slice(1).map(i=>[N[i].m,N[i].a]),show:path.filter(i=>N[i].a>=0).map(i=>NM[N[i].a]+'@'+r(N[N[i].p].x)+(N[N[i].p].y<275?','+r(N[N[i].p].y):'')+(N[i].m>0?'→':N[i].m<0?'←':'')).join(' ')}};
// убрать зверя: если комната всё равно проходится, он лишний
exports.need=(room,o)=>['ele','gir','koa','dillo','hip','mouse'].flatMap(k=>(room[k]||[]).map((_,i)=>{const R={...room,[k]:room[k].filter((_,j)=>j!=i)};if(k=='koa')R.tree=[...(room.tree||[]),room.koa[i]];const q=exports.solve(R,o);return k+(room[k].length>1?i:'')+':'+(q.ok?'ЛИШНИЙ('+q.c+')':q.full?'нужен':'?')}));
exports.act=act;exports.settle=settle;
if(require.main==module){const a=process.argv.slice(2),L=a[0]&&isNaN(a[0])?require(require('path').resolve(a[0])):Z.BOX;L.forEach((R,i)=>{if(a[1]&&!a[1].split(',').includes(String(i+1))||R.exit[0]<0)return;const q=exports.solve(R,{ms:+a[2]||6e4,n:1e6});console.log(i+1,R.name,q.ok?'зовов '+q.c:'НЕТ',q.full?'':'(не всё)','сост.',q.n,q.ms+'мс',q.show)})}
