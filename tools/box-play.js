require('../core.js');const Z=ZOO,B=(s,k)=>s.b.find(b=>b.k==k);const mk=i=>{Z.ROOMS.t=typeof i=='string'?Z.BOX.find(r=>r.name==i):i;return Z.make('t')};
const wait2=(s,n)=>run(s,0,-1,(s,i)=>i>=n);const st=s=>s.b.map(b=>b.k[0]+(b.x|0)+','+(b.y|0)+(b.on?'^'+(b.on.id||b.on.part):'')+(b.fly?'~':'')).join(' ')+(s.dead?' МЁРТВ':'')+(s.win?' ФЛАГ':'');
const run=(s,m,c,f,max=400)=>{let n=0;for(;n<max&&!s.dead&&!s.win&&!f(s,n);n++)Z.step(s,m,n?-1:c);return s};const say=(t,s)=>console.log(t.padEnd(26),st(s));
{const s=mk({...Z.BOX.find(r=>r.name=='Абсурд'),mouse:[[600,200,1]]});s.g[0].st=1;run(s,0,3,(s,n)=>n>60);say('броненосец бежит вверх',s);for(let i=0;i<6;i++){run(s,0,-1,(s,n)=>n>12);say('',s)}}
{const s=mk('Мышь');B(s,"mouse").x=30;s.b[0].x=120;run(s,-1,-1,(s,n)=>n>70);say('загнал в угол',s);run(s,-1,-1,(s,n)=>n>30);say('',s);run(s,-1,-1,(s,n)=>n>60);say('',s)}
{const s=mk('Все вместе');s.b[0].x=300;s.b[0].y=150;B(s,'hippo').x=430;B(s,'mouse').x=600;B(s,'mouse').y=200;let c=0,was=false;run(s,0,3,s=>{s.b[0].x=280;s.b[0].y=100;const h=B(s,'hippo'),n=!!(h.on&&h.on.part=='climb');if(n&&!was)c++;was=n;return false},900);say('бегемот на шею, попыток '+c,s)}
for(const back of [1]){const s=mk('Переправа');say('Переправа',s);run(s,1,-1,s=>s.b[0].x>207);say('у края',s);run(s,0,3,(s,n)=>n>10&&B(s,'hippo').tx==null);say('бегемот',s);if(B(s,'mouse').x<s.b[0].x){run(s,-1,-1,s=>B(s,'mouse').x>s.b[0].x+30,900);say('обошёл мышь',s)}
 run(s,1,-1,s=>B(s,'ele').x>455||s.b[0].x>420);say('гоню',s);run(s,0,-1,(s,n)=>n>30);say('постоял',s);
 run(s,-1,-1,s=>s.b[0].x<=245);run(s,1,-1,(s,n)=>n>1);run(s,0,-1,(s,n)=>n>20);say('снова на бегемоте',s);
 run(s,0,3,(s,n)=>n>10&&(B(s,'hippo').x>400||!B(s,'hippo').trip));run(s,0,3,(s,n)=>n>40);say('приехал',s);
 run(s,1,0,(s,n)=>n>20&&s.b[0].gnd,120);say('прыжок 1',s);run(s,0,-1,(s,n)=>n>60);say('',s);run(s,1,0,(s,n)=>n>20&&s.b[0].gnd,120);say('прыжок 2',s);run(s,1,-1,()=>false,200);say('дальше',s)}

{const s=mk('Мышь');run(s,1,-1,s=>B(s,'mouse').x<s.b[0].x-10,900);run(s,0,-1,(s,n)=>n>60);let best=null;for(let x=380;x<=478&&!best;x+=4)for(const m1 of [-1,0,1])for(const m2 of [-1,0,1]){const q=Z.clone(s);run(q,x>q.b[0].x?1:-1,-1,s=>Math.abs(s.b[0].x-x)<2,300);for(const m of [m1,m2,1]){run(q,m,0,(s,n)=>n>20&&s.b[0].gnd,120);run(q,0,-1,(s,n)=>n>50)}run(q,1,-1,()=>false,150);if(q.win){best=[x,m1,m2];break}}console.log('Мышь: решение',best)}
for(const X of [175,190,205]){const s=mk('Островок'),e=B(s,'ele'),M=B(s,'mouse'),H=B(s,'hippo');console.log('Островок, мышь довожу до',X);
 run(s,1,-1,s=>s.b[0].x>M.x+20,900);run(s,-1,-1,s=>M.x<X,900);wait2(s,40);say('мышь у слона',s);
 run(s,1,-1,(s,n)=>n>1);run(s,0,3,(s,n)=>n>10&&H.tx==null,900);say('бегемот сзади',s);
 run(s,-1,-1,s=>e.x>125,400);wait2(s,120);say('слон у бегемота',s);
 run(s,s.b[0].x>126?-1:1,-1,s=>Math.abs(s.b[0].x-124)<3,300);run(s,-1,0,(s,n)=>n>25&&s.b[0].gnd,150);wait2(s,30);say('на уступе',s);
 run(s,s.b[0].x>66?-1:1,-1,s=>Math.abs(s.b[0].x-67)<3,60);run(s,1,-1,(s,n)=>n>0);run(s,0,3,(s,n)=>n>10&&H.tx==null,900);say('зову к уступу',s);run(s,1,-1,s=>s.b[0].x>H.x-4,90);wait2(s,20);say('на нём',s);
 run(s,0,3,(s,n)=>n>10&&(!H.trip||H.x>e.x-66),600);if(H.trip)run(s,0,3,(s,n)=>n>25);say('подъехал',s);
 run(s,1,0,(s,n)=>n>25&&s.b[0].gnd,120);wait2(s,40);say('на слона?',s);run(s,s.b[0].x<232?1:-1,-1,s=>Math.abs(s.b[0].x-Math.min(232,e.x+38))<3,80);wait2(s,3);run(s,1,0,(s,n)=>n>25&&s.b[0].gnd,120);say('прыжок',s);run(s,1,-1,()=>false,80);say('конец',s)}
