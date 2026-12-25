require('../core.js');const Z=ZOO,B=(s,k)=>s.b.find(b=>b.k==k);
const R={
A:{name:'Сначала слон',box:1,chud:[226,280],solid:[[0,14,12,4],[17,14,7,4],[24,9,8,9]],water:[[12,15,5,3]],mouse:[[165,280,-1]],ele:[{x:90,y:280}],koa:[{x:212,y:280,h:120,dir:1}],exit:[600,180]},
B:{name:'Вдвоём',box:1,chud:[30,240],solid:[[0,12,4,6],[4,14,14,4],[18,11,6,7],[24,7,8,11]],hip:[[130,280,1]],ele:[{x:240,y:280}],exit:[600,140]},
C:{name:'Большой переезд',box:1,chud:[60,280],solid:[[0,14,12,4],[17,14,8,4],[25,11,4,7],[29,7,3,11]],water:[[12,15,5,3]],hip:[[290,310,1]],ele:[{x:206,y:280}],koa:[{x:212,y:280,h:120,dir:1}],exit:[606,140]}};
module.exports=R;
const st=s=>s.b.map(b=>b.k[0]+(b.x|0)+','+(b.y|0)+(b.on?'^'+(b.on.id||b.on.part):'')+(b.fly?'~':'')).join(' ')+(s.dead?' МЁРТВ':'')+(s.win?' ФЛАГ':'');
const mk=r=>{Z.ROOMS.t=r;return Z.make('t')},run=(s,m,c,f,max=500)=>{let n=0;for(;n<max&&!s.dead&&!s.win&&!f(s,n);n++)Z.step(s,m,n?-1:c);return s},say=(t,s)=>console.log(' ',t.padEnd(22),st(s)),wait=(s,n)=>run(s,0,-1,(s,i)=>i>=n);
if(require.main==module){
 for(const k of ['A','C']){const s=mk(R[k]);console.log(R[k].name);if(k=='A'){run(s,-1,-1,s=>B(s,'mouse').x>s.b[0].x+20&&s.b[0].x<120,900);wait(s,60);run(s,1,-1,s=>B(s,'ele').x>200,600);wait(s,30)}
  run(s,0,2,(s,n)=>n>200);say('бросок слона',s);
  if(k=='A'){run(s,s.b[0].x<212?1:-1,-1,s=>Math.abs(s.b[0].x-212)<2);run(s,0,2,(s,n)=>n>200);say('бросок себя',s);run(s,1,-1,s=>s.b[0].x>424,120);say('по спине',s);run(s,1,0,(s,n)=>n>25&&s.b[0].gnd);say('топот',s);run(s,1,-1,()=>false,150);say('конец',s)}
  else{run(s,s.b[0].x<205?1:-1,-1,s=>Math.abs(s.b[0].x-205)<2);run(s,1,-1,(s,n)=>n>2);run(s,0,3,(s,n)=>n>10&&(B(s,'hippo').tx==null||B(s,'hippo').stuck>.3));say('бегемот',s);run(s,1,-1,s=>s.b[0].x>B(s,'hippo').x);wait(s,10);say('на нём',s);run(s,0,3,(s,n)=>n>20&&(!B(s,'hippo').trip||B(s,'hippo').stuck>.3));say('доехал',s);
   run(s,0,0,(s,n)=>n>90);say('вместе вверх',s);run(s,0,-1,(s,n)=>(!B(s,'hippo').trip||B(s,'hippo').stuck>.3));wait(s,30);say('у второй стены',s);run(s,1,0,(s,n)=>n>25&&s.b[0].gnd);say('прыжок',s);run(s,1,-1,()=>false,150);say('конец',s)}}
 {const s=mk(R.B);console.log(R.B.name);run(s,0,3,(s,n)=>n>10&&(B(s,'hippo').tx==null||B(s,'hippo').stuck>.3));say('бегемот',s);run(s,1,-1,s=>s.b[0].x>B(s,'hippo').x-4);wait(s,20);say('на нём',s);run(s,0,3,(s,n)=>n>20&&(!B(s,'hippo').trip||B(s,'hippo').stuck>.3));say('доехал',s);
  run(s,0,0,(s,n)=>n>90);say('прыжок вместе',s);run(s,0,-1,(s,n)=>n>10&&(!B(s,'hippo').trip||B(s,'hippo').stuck>.3));say('дальше',s);wait(s,20);run(s,1,0,(s,n)=>n>25&&s.b[0].gnd);say('прыжок сам',s);run(s,1,-1,()=>false,150);say('конец',s)}}
