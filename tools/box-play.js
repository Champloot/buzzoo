require('../core.js');const Z=ZOO,B=(s,k)=>s.b.find(b=>b.k==k);const mk=i=>{Z.ROOMS.t=typeof i=='string'?Z.BOX.find(r=>r.name==i):i;return Z.make('t')};
const wait2=(s,n)=>run(s,0,-1,(s,i)=>i>=n);const st=s=>s.b.map(b=>b.k[0]+(b.x|0)+','+(b.y|0)+(b.on?'^'+(b.on.id||b.on.part):'')+(b.fly?'~':'')).join(' ')+(s.dead?' МЁРТВ':'')+(s.win?' ФЛАГ':'');
const run=(s,m,c,f,max=400)=>{let n=0;for(;n<max&&!s.dead&&!s.win&&!f(s,n);n++)Z.step(s,m,n?-1:c);return s};const say=(t,s)=>console.log(t.padEnd(26),st(s));
{const s=mk({...Z.BOX.find(r=>r.name=='Абсурд'),mouse:[[600,200,1]]});s.g[0].st=1;run(s,0,3,(s,n)=>n>60);say('броненосец бежит вверх',s);for(let i=0;i<6;i++){run(s,0,-1,(s,n)=>n>12);say('',s)}}
for(const back of [1]){const s=mk('Переправа');say('Переправа',s);run(s,1,-1,s=>s.b[0].x>207);say('у края',s);run(s,0,3,(s,n)=>n>10&&(B(s,'hippo').tx==null||B(s,'hippo').stuck>.3));say('бегемот',s);if(B(s,'mouse').x<s.b[0].x){run(s,-1,-1,s=>B(s,'mouse').x>s.b[0].x+30,900);say('обошёл мышь',s)}
 run(s,1,-1,s=>B(s,'ele').x>455||s.b[0].x>420);say('гоню',s);run(s,0,-1,(s,n)=>n>30);say('постоял',s);
 run(s,-1,-1,s=>s.b[0].x<=245);run(s,1,-1,(s,n)=>n>1);run(s,0,-1,(s,n)=>n>20);say('снова на бегемоте',s);
 run(s,0,3,(s,n)=>n>10&&(B(s,'hippo').x>400||(!B(s,'hippo').trip||B(s,'hippo').stuck>.3)));run(s,0,3,(s,n)=>n>40);say('приехал',s);
 run(s,1,0,(s,n)=>n>20&&s.b[0].gnd,120);say('прыжок 1',s);run(s,0,-1,(s,n)=>n>60);say('',s);run(s,1,0,(s,n)=>n>20&&s.b[0].gnd,120);say('прыжок 2',s);run(s,1,-1,()=>false,200);say('дальше',s)}

if(0)for(const X of [175,190,205]){const s=mk('Островок'),e=B(s,'ele'),M=B(s,'mouse'),H=B(s,'hippo');console.log('Островок, мышь довожу до',X);
 run(s,1,-1,s=>s.b[0].x>M.x+20,900);run(s,-1,-1,s=>M.x<X,900);wait2(s,40);say('мышь у слона',s);
 run(s,1,-1,(s,n)=>n>1);run(s,0,3,(s,n)=>n>10&&(H.tx==null||H.stuck>.3),900);say('бегемот сзади',s);
 run(s,-1,-1,s=>e.x>125,400);wait2(s,120);say('слон у бегемота',s);
 run(s,s.b[0].x>126?-1:1,-1,s=>Math.abs(s.b[0].x-124)<3,300);run(s,-1,0,(s,n)=>n>25&&s.b[0].gnd,150);wait2(s,30);say('на уступе',s);
 run(s,s.b[0].x>66?-1:1,-1,s=>Math.abs(s.b[0].x-67)<3,60);run(s,1,-1,(s,n)=>n>0);run(s,0,3,(s,n)=>n>10&&(H.tx==null||H.stuck>.3),900);say('зову к уступу',s);run(s,1,-1,s=>s.b[0].x>H.x-4,90);wait2(s,20);say('на нём',s);
 run(s,0,3,(s,n)=>n>10&&(!H.trip||H.x>e.x-66),600);if(H.trip)run(s,0,3,(s,n)=>n>25);say('подъехал',s);
 run(s,1,0,(s,n)=>n>25&&s.b[0].gnd,120);wait2(s,40);say('на слона?',s);run(s,s.b[0].x<232?1:-1,-1,s=>Math.abs(s.b[0].x-Math.min(232,e.x+38))<3,80);wait2(s,3);run(s,1,0,(s,n)=>n>25&&s.b[0].gnd,120);say('прыжок',s);run(s,1,-1,()=>false,80);say('конец',s)}
for(const X of [170,190,210,230]){const s=mk('Островок'),e=B(s,'ele'),M=B(s,'mouse'),H=B(s,'hippo');run(s,1,-1,s=>s.b[0].x>X,900);run(s,0,3,(s,n)=>n>10&&(H.tx==null||H.stuck>.3),900);run(s,1,-1,s=>s.b[0].x>M.x+20,900);run(s,-1,-1,s=>e.x>125,900);wait2(s,200);say('бегемот первым, '+X,s)}

for(const stop of [60,110]){const s=mk('Мышь'),e=B(s,'ele'),M=B(s,'mouse'),H=B(s,'hippo');console.log('Мышь, гоню до',stop);run(s,1,-1,s=>M.x<s.b[0].x-10,900);say('развернул мышь',s);run(s,-1,-1,s=>s.b[0].x<stop||e.go>0&&e.x>60,900);wait2(s,300);say('слон у вольера',s);
 run(s,1,-1,s=>s.b[0].x>440,400);wait2(s,60);say('подошёл',s);run(s,0,0,(s,n)=>n>25&&s.b[0].gnd,150);wait2(s,30);say('на бегемоте',s);run(s,-1,-1,s=>s.b[0].x<424,60);wait2(s,5);run(s,-1,0,(s,n)=>n>25&&s.b[0].gnd,150);wait2(s,30);say('на слоне',s);
 run(s,s.b[0].x<e.x+42?1:-1,-1,s=>Math.abs(s.b[0].x-(e.x+42))<3,90);wait2(s,3);run(s,1,0,(s,n)=>n>25&&s.b[0].gnd,150);say('прыжок',s);run(s,1,-1,()=>false,150);say('конец',s)}