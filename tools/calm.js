// Спокойный решатель: действие, потом ждём, пока всё замрёт. Ловкость и темп не нужны, остаётся чистая загадка.
// Даёт полный граф «положений», по нему и меряется сложность.
require('../core.js');const Z=ZOO,r=Math.round;
const rest=s=>{const c=s.b[0];if(c.held||c.att||c.sl||c.slip||!c.gnd)return false;for(const g of s.g)if(g.to>=0)return false;for(const e of s.e)if(e.t>0)return false;
 for(const k of s.k)if(k.ph&&k.ph!=6&&k.ph!=8)return false;for(let i=1;i<s.b.length;i++){const b=s.b[i];if(!b.gnd||b.held||b.att||b.sl||b.roll||Math.abs(b.vx)>1)return false}return true};
const EV=['шея остановила полёт','горка поймала в полёте','ящик на голове жирафа','коала бросила ящик','ящик утонул и вернулся','коала на жирафе','коала бросила коалу','ящик съехал по шее','ящик на спине или шее','коала пробежала по жирафу'];exports.EV=EV;exports.ban=0;
const pre=s=>{const c=s.b[0];return[c.fly,c.vx,s.b.map(b=>b.x)]};
function seen(s,p){const c=s.b[0],R=Z.ROOMS.t;let e=0;if(p[0]&&p[1]&&!c.vx&&!c.gnd&&(R.gir||[]).some((d,i)=>s.g[i].st==2&&s.g[i].to<0&&Math.abs(c.x-d.x)<15&&c.y>d.y-100&&c.y-26<d.y))e|=1;if(p[0]&&c.on&&c.on.part=='slope')e|=2;
 s.b.forEach((b,i)=>{if(b.k!='crate')return;if(b.att&&b.att.part=='head')e|=4;if(b.held)e|=8;if(b.x==b.sx&&Math.abs(p[2][i]-b.sx)>30)e|=16;if(b.on&&b.on.part=='slope')e|=128;else if(b.on)e|=256});for(const k of s.k){if(k.ph==6)e|=32;if(k.held>=100)e|=64;if(k.ph==4&&(R.gir||[]).some((d,i)=>{const u=d.dir*(k.x-d.x);return s.g[i].st==0&&u>8&&u<100&&Math.abs(k.y-d.y)<4}))e|=512}return e}
function step(s,m,a){const p=pre(s);Z.step(s,m,a);const e=seen(s,p);s.ee|=e;if(e&exports.ban)s.dead=true}
function act(s0,m,a,hold,rv){const s=Z.clone(s0);s.fell=0;s.ee=0;step(s,m,a);let f=1;for(;f<hold;f++)step(s,m,-1);
 if(m&&s.b[0].gnd){const p=Z.clone(s);step(p,0,-1);if(!p.b[0].gnd)for(let i=0;i<3;i++)step(s,m,-1)}let q=0;for(;f<500;f++){if(s.dead||s.win)return s;if(rest(s)){if(++q>2)return s}else q=0;if(!s.b[0].gnd&&s.b[0].vy>0)s.fell=(s.fell|0)+1;step(s,rv&&s.fell>=rv&&s.fell<rv+3&&!s.b[0].gnd?-m:0,-1)}return s}
const key=s=>{let t='';for(const b of s.b)t+=r(b.x/8)+','+r(b.y/6)+(b.k=='dillo'?b.dir:'')+(b.ride>=0?'v':'')+'|';for(const g of s.g)t+=g.st;for(const k of s.k)t+='k'+(k.ph?k.ph+','+r(k.x/12):k.at);return t};
exports.graph=(room,maxN=2500,maxC=9)=>{Z.ROOMS.t=room;const N=[],id=new Map;const add=(s,c,p,m,a)=>{const k=s.win?'WIN':key(s);let i=id.get(k);if(i==null){i=N.length;id.set(k,i);N.push({s:s.win?null:s,win:s.win,c,p,m,a,ee:s.ee|0,x:s.b[0].x,y:s.b[0].y,w:[],o:[]})}else if(c<N[i].c&&!N[i].done){Object.assign(N[i],{c,p,m,a,ee:s.ee|0,s:s.win?null:s})}return i};
 let s=Z.make('t');for(let i=0;i<30;i++)Z.step(s,0,-1);add(s,0,-1);const L=[[0]];let win=-1,full=true;const calls=[];if(room.ele?.length)calls.push([0,0],[0,1],[0,-1]);if(room.gir?.length)calls.push([1,0]);if(room.koa?.length)calls.push([2,0]);if(room.dillo?.length)calls.push([3,0]);
 let n=0;for(let c=0;c<L.length;c++){const q=L[c]||[];if(c>maxC){full=false;break}for(let h=0;h<q.length;h++){const i=q[h],o=N[i];if(o.done||o.c<c)continue;o.done=true;if(o.win){if(win<0)win=i;continue}if(++n>maxN){full=false;break}
  for(const m of [1,-1]){const t0=act(o.s,m,-1,8);const v=[t0];if(t0.fell>6||t0.dead)v.push(act(o.s,m,-1,8,4),act(o.s,m,-1,8,14));for(const t of v){if(t.dead)continue;const j=add(t,c,i,m,-1);if(j!=i){o.w.push(j);if(!N[j].done)q.push(j)}}}
  for(const [a,m] of calls){const t=act(o.s,m,a,m?14:1);if(t.dead)continue;const j=add(t,c+1,i,m,a);if(j!=i){o.o.push([a,j]);if(!N[j].done)(L[c+1]=L[c+1]||[]).push(j)}}o.s=null}
  if(!full)break}
 return{N,win,full,n}};
// Сжимаем в «места»: куда можно прийти пешком туда и обратно. Решение = переходы между местами
exports.judge=(room,maxN,maxC)=>{const g=exports.graph(room,maxN,maxC),{N,win}=g;if(win<0)return{ok:false,n:g.n,full:g.full};
 const path=[];for(let i=win;i>=0;i=N[i].p)path.unshift(i);const calls=path.filter(i=>N[i].a>=0).map(i=>N[i].a);
 // возвраты: сколько раз решение уводит от выхода больше чем на 50 пикселей
 const ex=room.exit[0],D=i=>Math.abs(N[i].x-ex);const dec=[];path.filter(i=>N[i].a>=0).forEach(i=>{const x=N[N[i].p].x,l=dec[dec.length-1];if(l&&l[0]==N[i].a&&Math.abs(l[1]-x)<24)l[1]=x;else dec.push([N[i].a,x])});let back=0,far=0,min=1e9,peak=0,down=true;for(const i of path){const d=D(i);if(down){if(d<min)min=d;else if(d>min+50){back++;far+=0;down=false;peak=d}}else{if(d>peak)peak=d;else if(d<peak-50){far+=peak-min;down=true;min=d}}}
 // тупики: доля положений, откуда уже не выиграть
 const rev=N.map(()=>[]);N.forEach((o,i)=>{for(const j of o.w)rev[j].push(i);for(const [,j] of o.o)rev[j].push(i)});const can=new Uint8Array(N.length);can[win]=1;const q=[win];while(q.length){for(const j of rev[q.pop()])if(!can[j]){can[j]=1;q.push(j)}}
 const ok=N.filter((o,i)=>o.done&&can[i]).length,all=N.filter(o=>o.done).length;
 // «нетерпеливый игрок»: идёт к выходу до упора, там зовёт кого попало; иногда отходит в сторону. Доля побед за 14 зовов
 let S=7;const R=()=>(S=(S*48271)%2147483647)/2147483647;let wins=0;const T=150;for(let t=0;t<T;t++){let i=0,c=0,st=0;while(c<14&&st++<400){if(N[i].win){wins++;break}if(!can[i]){break}
   const dir=R()<.7?-1:1,len=R()<.6?60:1+R()*12|0;for(let k=0;k<len;k++){const w=N[i].w.filter(j=>(D(j)-D(i))*dir>0);if(!w.length)break;i=w[0];if(N[i].win)break}if(N[i].win)continue;const o=N[i].o;c++;if(o.length)i=o[R()*o.length|0][1]}}
 let hit=0;{const cl=new Map,reach=i=>{let a=cl.get(i);if(a)return a;const S=new Set([i]),q=[i];while(q.length)for(const j of N[q.pop()].w)if(!S.has(j)){S.add(j);q.push(j)}a=[...S];cl.set(i,a);return a};const T2=60;for(let t=0;t<T2;t++){let i=0,c=0;while(c<300){const a=reach(i);if(a.some(j=>N[j].win))break;i=a[R()*a.length|0];const o=N[i].o;c++;if(!can[i])i=0;else if(o.length)i=o[R()*o.length|0][1]}hit+=c}hit=r(hit/T2)}
 return{ok:true,hit,ee:path.reduce((e,i)=>e|N[i].ee,0),full:g.full,n:g.n,calls,dec:dec.length,back,far:r(far),dead:1-ok/all,luck:wins/T,kinds:new Set(calls).size,sw:calls.filter((c,i)=>i&&c!=calls[i-1]).length,
  show:path.filter(i=>N[i].a>=0).map(i=>'СЖКБ'[N[i].a]+'@'+r(N[N[i].p].x)+','+r(N[N[i].p].y)+(N[i].m>0?'→':N[i].m<0?'←':'')).join(' ')}};
if(require.main==module)for(const R of [...Z.ROOMS]){if(R.dillo)continue;const t=Date.now(),j=exports.judge(R,4000);console.log(R.name,'|',j.ok?j.show:'нет','| назад',j.back,j.far,'тупики',(j.dead||0).toFixed(2),'наугад',j.luck,'| мест',j.n,j.full?'':'(не всё)',Date.now()-t,'мс')}
