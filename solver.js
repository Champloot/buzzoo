// Солвер: ищет прохождение с наименьшим числом зовов. Работает в Worker и в node.
if(typeof importScripts=='function')importScripts('core.js'+location.search);else if(typeof require=='function')require('./core.js');
{
const Z=globalThis.ZOO,N=6,r=Math.round;
const key=s=>{let t=s.open?(s.hold>.25?'O':'o'):'';
  for(const b of s.b)t+=r(b.x/7)+','+r(b.y/7)+','+r(b.vy/45)+','+(b.fly?Math.sign(b.vx):0)+(b.roll?'r':'')+r(b.sl/40)+(b.k=='dillo'?b.dir:'')+(b.held?'h':'')+(b.gnd?'':b.aim)+(b.ride>=0?'v'+(b.rf?1:0):'')+(b.att?'a':'')+'|';
  for(const g of s.g)t+=g.st+','+g.to+','+r(g.p*9)+'|';for(const k of s.k)t+=k.at+","+r(k.x/10)+","+(k.ph>4?r(k.y/10)+","+r(k.vy/60)+",":"")+k.ph+','+r(k.t*20)+'|';for(const e of s.e)t+=r(Math.max(0,e.t)*20)+'|';
  let a=2166136261,b=5381;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}return(a>>>0)*2097152+((b>>>0)&2097151)};
function search(start,mvs,calls,goal,limit,tick,K=1){ // K>1: решения реже, зато хватает на длинные комнаты
  const Q=[],best=new Map;let n=0;const push=(c,o)=>{const k=key(o.s),p=best.get(k);if(p!=null&&p<=c)return;best.set(k,c);(Q[c]=Q[c]||[]).push(o)};
  push(0,{s:start,p:null,m:0,a:-1});
  for(let c=0;c<Q.length;c++){const q=Q[c]||[];
    for(let j=0;j<q.length;j++){const o=q[j];if(goal(o.s)){const acts=[],end=o.s;for(let v=o;v.p;v=v.p){for(let i=1;i<K;i++)acts.unshift([v.m,-1]);acts.unshift([v.m,v.a])}return{acts,end}}
      if(++n>limit)return{limit:true};if(n%4000==0)tick(4000);
      for(const m of mvs)for(const a of calls){if(a>=0&&o.s.cd>0)continue;const s=Z.clone(o.s);for(let f=0;f<N*K;f++)Z.step(s,m,f?-1:a);if(!s.dead)push(c+1+(a>=0?Math.round(15/K):0),{s,p:o,m,a})}
      o.s=null}
    Q[c]=null}
  return{none:true}}
globalThis.solveRoom=(room,tick=()=>{})=>{Z.ROOMS.ed=room;const has=k=>(room[k]||[]).length>0,calls=[-1];['ele','gir','koa','dillo'].forEach((k,i)=>has(k)&&calls.push(i));
  const all=[0,1,-1],win=s=>s.win,open=s=>s.open,done=(l)=>({ok:true,acts:l,calls:l.filter(a=>a[1]>=0).map(a=>a[1]),time:l.length*N/60});
  let q=search(Z.make('ed'),all,calls,win,120000,tick);if(q.acts)return{...done(q.acts),best:true};if(q.none)return{ok:false,sure:true};
  q=search(Z.make('ed'),all,calls,win,170000,tick,5);if(q.acts)return{...done(q.acts),best:false};
  if(room.gate)for(const [mv,lim] of [[[0],80000],[all,250000]]){const a=search(Z.make('ed'),mv,calls,open,lim,tick);if(!a.acts)continue; // сначала открыть ворота, потом дойти
    const b=search(a.end,all,calls,win,150000,tick);if(b.acts)return{...done([...a.acts,...b.acts]),best:false}}
  q=search(Z.make('ed'),all,calls,win,450000,tick);if(q.acts)return{...done(q.acts),best:true};return{ok:false,sure:!!q.none}};
if(typeof importScripts=='function')onmessage=e=>{let n=0;postMessage({r:solveRoom(e.data,d=>postMessage({n:n+=d}))})};
}
