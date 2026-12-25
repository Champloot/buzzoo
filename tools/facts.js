// Генератор слоями: ровная дорога до флага, потом слой за слоем. Слой принимается, только если старое решение перестало работать, а новое есть и оно «хитрее»
const C=require('./calm.js'),Z=ZOO,fs=require('fs');const [,,seed,sec,mode]=process.argv;let S=+seed*7919+13;const R=()=>(S=(S*48271)%2147483647)/2147483647,I=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[I(0,a.length-1)];
const cp=o=>JSON.parse(JSON.stringify(o));
// d = {seg:[[ширина, верх, вода?]], a:[{k,seg или x, ...}], flip}
const G=(x,y,dir,st)=>({k:'gir',x,y,dir,st}),K=(x,h,dir)=>({k:'koa',x,h,dir}),Tr=(x,h,dir)=>({k:'tree',x,h,dir}),E=x=>({k:'ele',x,dir:1}),B=x=>({k:'crate',x,dir:1});
const SEEDS=[{seg:[[10,13,0],[6,16,1],[16,13,0]],a:[E(60),K(120,60,1),G(205,260,1,0),Tr(400,120,1)],sx:160,ex:600},
 {seg:[[12,13,0],[7,16,1],[7,13,0],[6,9,0]],a:[K(150,120,1),B(80),E(410)],sx:40,ex:600},
 {seg:[[12,13,0],[5,16,1],[15,13,0]],a:[K(150,120,1),G(330,260,1,1)],sx:40,ex:600},
 {seg:[[8,13,0],[5,16,1],[19,13,0]],a:[K(300,120,-1),B(420),E(520)],sx:360,ex:30}];
let sn=+seed;const start=()=>JSON.parse(JSON.stringify(SEEDS[sn++%4]));
function build(d){const r={name:'t',solid:[],water:[]};let x=0;const top=[];for(const [w,t,wet] of d.seg){if(wet)r.water.push([x,t,w,18-t]);else r.solid.push([x,t,w,18-t]);for(let i=0;i<w;i++)top.push(wet?null:t*20);x+=w}if(x!=32)return;for(const c of d.roof||[])r.solid.push([c[0],0,c[1],c[2]]);
 const T=q=>top[Math.max(0,Math.min(31,Math.floor(q/20)))],flat=(q,w)=>{const y=T(q);return y!=null&&T(q-w)==y&&T(q+w)==y?y:null};const inS=(x,y)=>x<0||x>640||y<0||r.solid.some(c=>x>c[0]*20&&x<(c[0]+c[2])*20&&y>c[1]*20&&y<(c[1]+c[3])*20);
 let y=flat(d.sx,12);if(y==null)return;r.chud=[d.sx,y];y=flat(d.ex,12);if(y==null)return;r.exit=[d.ex,y];
 const occ=[[d.ex,22]];for(const o of d.a){const g=(arr,q,w)=>{if(occ.some(([a,b])=>Math.abs(a-q)<b+w))return false;occ.push([q,w]);return true};
  if(o.k=='gir'){let y=o.y;if(T(o.x)!=null){y=flat(o.x,8);if(y==null)return}else if(!y)return;const D=o.dir;if(!g(0,o.x-D*20,24))return;for(const [px,py] of [[o.x-D*46,y-8],[o.x-D*20,y-8],[o.x,y-60],[o.x,y-96],[o.x+D*68,y-75],[o.x+D*35,y-38],[o.x+D*50,y-6],[o.x+D*96,y-6]])if(inS(px,py))return;(r.gir=r.gir||[]).push({x:o.x,y,dir:D,st:o.st})}
  if(o.k=='koa'||o.k=='tree'){const y=flat(o.x,10);if(y==null||!g(0,o.x,14))return;if(inS(o.x,y-o.h-10)||y-o.h<24)return;(r[o.k]=r[o.k]||[]).push({x:o.x,y,h:o.h,dir:o.dir})}
  if(o.k=='ele'){const y=flat(o.x,24);if(y==null||!g(0,o.x,26)||inS(o.x,y-40))return;(r.ele=r.ele||[]).push({x:o.x,y})}
  if(o.k=='crate'){const y=flat(o.x,9);if(y==null||!g(0,o.x,11))return;(r.crate=r.crate||[]).push([o.x,y])}}
 if(r.gir?.length==2&&Math.abs(r.gir[0].x-r.gir[1].x)<115)return;for(const g of r.gir||[]){if(g.x<45||g.x>595)return;for(const e of r.ele||[])if(Math.abs(e.x-(g.x-g.dir*20))<62)return}for(const k of [...r.koa||[],...r.tree||[]])if(k.x<32||k.x>608)return;for(const e of r.ele||[])if(e.x<45||e.x>560)return;if(d.seg.some(q=>q[0]<2)||d.sx<20||d.sx>620)return;
 if(require('./audit.js').bad(r).length)return; // слон в стене, жираф одной ногой мимо воды
 if(!r.water.length)delete r.water;return r}
const cnt=(d,k)=>d.a.filter(o=>o.k==k).length;
function mut(d0){const d=cp(d0),n=I(1,3);const name=[];for(let q=0;q<n;q++){const m=R();
 if(m<.18&&d.seg.length<7){const i=I(0,d.seg.length-1),s=d.seg[i];if(s[0]<6)continue;const w=I(2,Math.min(9,s[0]-3)),l=I(2,s[0]-w);const nt=R()<.45?[w,I(15,17),1]:[w,I(8,15),0];const rest=s[0]-w-l;d.seg.splice(i,1,...[[l,...s.slice(1)],nt,...(rest?[[rest,...s.slice(1)]]:[])]);name.push(nt[2]?'вода':'уступ')}
 else if(m<.36){const i=I(0,d.seg.length-1),s=d.seg[i];if(R()<.5&&!s[2])s[1]=Math.max(7,Math.min(16,s[1]+pick([-2,-1,1,2])));else if(d.seg.length>1){const j=i?i-1:1,t=d.seg[j],v=pick([-2,-1,1,2]);if(s[0]+v<2||t[0]-v<2)continue;s[0]+=v;t[0]-=v}name.push('рельеф')}
 else if(m<.62){const a=[];if(cnt(d,'gir')<2)a.push('gir','gir','gir');if(cnt(d,'koa')<1)a.push('koa','koa');if(cnt(d,'koa')&&cnt(d,'tree')<2)a.push('tree');if(cnt(d,'ele')<1)a.push('ele','ele');if(cnt(d,'crate')<1)a.push('crate','crate');if(!a.length||d.a.length>5)continue;const k=pick(a),o={k,x:I(12,628),dir:R()<.5?1:-1};if(k=='gir'){o.st=I(0,2);o.y=I(8,15)*20}if(k=='koa'||k=='tree')o.h=I(3,8)*20;d.a.push(o);name.push({gir:'жираф',koa:'коала',tree:'дерево',ele:'слон',crate:'ящик'}[k])}
 else if(m<.9&&d.a.length){const o=pick(d.a),z=R();if(z<.5)o.x+=I(-30,30);else if(z<.65)o.x=I(12,628);else if(z<.8)o.dir=-o.dir;else if(o.k=='gir'){if(R()<.6)o.st=I(0,2);else o.y=I(8,15)*20}else if(o.h)o.h=I(3,8)*20;name.push('зверь сдвинут')}
 else if(m<.93&&d.a.length>2){d.a.splice(I(0,d.a.length-1),1);name.push('убран')}
 else if(m<.97){d.sx=I(14,626);name.push('старт')}
 else{d.ex=pick([30,600,600,I(40,600)]);name.push('выход')}}
 return[d,name]}
// новая цель: в комнате есть взаимодействие, без которого никак, а сама она маленькая и короткая
const want=+mode||(1|2|8|16|32|64|512),bits=e=>{let n=0;while(e){n+=e&1;e>>=1}return n};
function need(q,ee){let f=0;for(let b=1;b<1024;b<<=1)if(ee&want&b){C.ban=b;const z=C.judge(q,900,8);if(!z.ok&&z.full)f|=b}C.ban=0;return f}
const val=(j,q)=>{const have=j.ee&want;j.force=have&&j.dec>=2?need(q,have):0;return bits(have)*1+Math.min(bits(j.force),2)*4+Math.min(j.hit,150)/15-Math.abs(j.dec-4)*.5-Math.min(j.dead,1)};
const end=Date.now()+sec*1000;let runs=0,ev=0;
while(Date.now()<end){runs++;let d=start(),r=build(d)||{solid:[]},v=-9,log=[],J=null,bad=0;const lim=Date.now()+Math.min(45000,end-Date.now());
 while(Date.now()<lim&&bad<350){const [e,nm]=mut(d);if(!nm.length)continue;const q=build(e);if(!q)continue;if(q.solid.length>9)continue;ev++;const j=C.judge(q,900,9);if(!j.ok||!j.full){bad++;continue}
  let w=val(j,q)-e.a.length*.45-e.seg.length*.15;if(w>v||w>v-.5&&R()<.04){if(w>v+.3){log.push(nm.join('+')+': '+j.calls.map(a=>'СЖКБ'[a]).join(''));bad=0}d=e;v=w;J=j;J.vv=w+e.a.length*.45+e.seg.length*.15;r=q}else bad++}
 if(!J||!J.force||J.dec<2)continue;
 // лишнее убираем: каждый зверь должен быть нужен
 let g=true;while(g){g=false;for(let i=0;i<d.a.length;i++){const e=cp(d);e.a.splice(i,1);const q=build(e);if(!q)continue;const j=C.judge(q,900,9);if(j.ok&&j.full&&(j.vv=val(j,q))>=J.vv-1.2){d=e;J=j;r=q;g=true;break}}}
 // запас: решается и при сдвиге старта на пару пикселей
 let okk=true;for(const q of [-5,-2,3,6]){const j=C.judge({...r,chud:[r.chud[0]+q,r.chud[1]]},900,9);if(!j.ok||j.dec<J.dec-1)okk=false}if(!okk)continue;
 fs.appendFileSync('eur2.txt',JSON.stringify({v:+J.vv.toFixed(2),f:J.force,fn:C.EV.filter((_,i)=>J.force>>i&1),dec:J.dec,back:J.back,far:J.far,dead:+J.dead.toFixed(2),hit:J.hit,luck:+J.luck.toFixed(2),n:J.n,show:J.show,room:r,log})+'\n')}
console.error('запусков',runs,'оценено',ev)
