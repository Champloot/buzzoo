require('../core.js');const Z=ZOO,B=(s,k)=>s.b.find(b=>b.k==k);let S=5;const R=()=>(S=(S*48271)%2147483647)/2147483647;
const ins=(s,b)=>{const u=Z.surf(Z.ROOMS.t,b.x);return u!=null?b.y>u+3:Z.ROOMS.t.solid.some(c=>b.x+b.w/2-1>c[0]*20&&b.x-b.w/2+1<(c[0]+c[2])*20&&b.y-1>c[1]*20&&b.y-b.h+1<(c[1]+c[3])*20)};
const f=b=>[b.k,b.x.toFixed(0),b.y.toFixed(0),'vy'+(b.vy|0),b.on?(b.on.id||b.on.part):'-',b.held?'h':'',b.fly?'fly':''].join();
for(const r of Z.HARD){Z.ROOMS.t=r;const seen={};const end=Date.now()+9000;let n=0;while(Date.now()<end){n++;const s=Z.make('t');
 if(r.name=='Островок'&&R()<.8){B(s,'ele').x=150+R()*300;B(s,'hippo').x=110+R()*400;s.b[0].x=B(s,'ele').x-20+R()*40;s.b[0].y=205;if(ins(s,s.b[0]))continue}
 let m=0,prev='';for(let i=0;i<900&&!s.dead&&!s.win;i++){if(i%12==0)m=[-1,0,1][R()*3|0];const c=i%20==0&&R()<.5?[0,3,2,1][R()*4|0]:-1;const was=s.b.map(f);Z.step(s,m,c);let hit=false;s.b.forEach((b,j)=>{if(ins(s,b)&&!b.held){const k=b.k;if(!seen[k]){seen[k]=1;console.log(r.name,'ВНУТРИ:',was[j],'→',f(b),'| m',m,'зов',c,'|',s.b.map(f).join(' '))}hit=true}});if(hit)break}}console.log(r.name,'прогонов',n)}
// уступ в «Бегемоте»
Z.ROOMS.t=Z.BOX[0];const s=Z.make('t');s.b[0].x=541;s.b[0].y=220;B(s,'hippo').x=551;B(s,'hippo').y=220;for(let i=0;i<30;i++)Z.step(s,0,-1);for(let i=0;i<70;i++)Z.step(s,1,i?-1:0);console.log('топот на уступе',s.b.map(f).join(' '),s.win)
