require('../core.js');const Z=ZOO,B=(s,k)=>s.b.find(b=>b.k==k);const mk=i=>{Z.ROOMS.t=typeof i=='number'?Z.BOX[i]:i;return Z.make('t')};
const st=s=>s.b.map(b=>b.k[0]+(b.x|0)+','+(b.y|0)+(b.on?'^'+(b.on.id||b.on.part):'')+(b.fly?'~':'')).join(' ')+(s.dead?' МЁРТВ':'')+(s.win?' ФЛАГ':'');
const run=(s,m,c,f,max=400)=>{let n=0;for(;n<max&&!s.dead&&!s.win&&!f(s,n);n++)Z.step(s,m,n?-1:c);return s};const say=(t,s)=>console.log(t.padEnd(26),st(s));
{const s=mk({...Z.BOX[0],mouse:[[600,200,1]]});s.g[0].st=1;run(s,0,3,(s,n)=>n>60);say('броненосец бежит вверх',s);for(let i=0;i<6;i++){run(s,0,-1,(s,n)=>n>12);say('',s)}}
{const s=mk(2);B(s,'mouse').x=30;s.b[0].x=120;run(s,-1,-1,(s,n)=>n>70);say('загнал в угол',s);run(s,-1,-1,(s,n)=>n>30);say('',s);run(s,-1,-1,(s,n)=>n>60);say('',s)}
{const s=mk(3);s.b[0].x=300;s.b[0].y=150;B(s,'hippo').x=430;B(s,'mouse').x=600;B(s,'mouse').y=200;let c=0,was=false;run(s,0,3,s=>{s.b[0].x=280;s.b[0].y=100;const h=B(s,'hippo'),n=!!(h.on&&h.on.part=='climb');if(n&&!was)c++;was=n;return false},900);say('бегемот на шею, попыток '+c,s)}
for(const back of [1]){const s=mk(4);say('Переправа',s);run(s,1,-1,s=>s.b[0].x>207);say('у края',s);run(s,0,3,(s,n)=>n>10&&B(s,'hippo').tx==null);say('бегемот',s);if(B(s,'mouse').x<s.b[0].x){run(s,-1,-1,s=>B(s,'mouse').x>s.b[0].x+30,900);say('обошёл мышь',s)}
 run(s,1,-1,s=>B(s,'ele').x>455||s.b[0].x>420);say('гоню',s);run(s,0,-1,(s,n)=>n>30);say('постоял',s);
 run(s,-1,-1,s=>s.b[0].x<=245);run(s,1,-1,(s,n)=>n>1);run(s,0,-1,(s,n)=>n>20);say('снова на бегемоте',s);
 run(s,0,3,(s,n)=>n>10&&(B(s,'hippo').x>400||!B(s,'hippo').trip));run(s,0,3,(s,n)=>n>40);say('приехал',s);
 run(s,1,0,(s,n)=>n>20&&s.b[0].gnd,120);say('прыжок 1',s);run(s,0,-1,(s,n)=>n>60);say('',s);run(s,1,0,(s,n)=>n>20&&s.b[0].gnd,120);say('прыжок 2',s);run(s,1,-1,()=>false,200);say('дальше',s)}
