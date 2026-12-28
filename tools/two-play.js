// Ямы со склонами: загнал слона к воде, выпил, перешёл, повернулся, вылил
require('../core.js');const Z=ZOO;const B=(s,k)=>s.b.find(b=>b.k==k);let s,e,c,m;const show=t=>console.log('  '+t.padEnd(26),s.b.map(b=>b.k[0]+(b.x|0)+','+(b.y|0)).join(' '),'слон',e.dir>0?'→':'←',e.full?'полный':'пустой',e.fear&&!e.go?'дрожит':e.go?'бежит':'','вода',s.w.map(v=>v.toFixed(1)).join('/'),Z.pond(s,e)>=0?'ХОБОТ В ЯМЕ':'',s.dead?'УМЕР':'',s.win?'ФЛАГ':'');
const go=n=>{console.log(n);Z.ROOMS.t=Z.BOX.find(r=>r.name==n);s=Z.make('t');e=B(s,'ele');c=s.b[0];m=B(s,'mouse');w(30);show('старт')},w=(n,mv=0,k=-1)=>{for(let i=0;i<n&&!s.dead&&!s.win;i++)Z.step(s,mv,i?-1:k)},till=(mv,f,max=700)=>{for(let i=0;i<max&&!f()&&!s.dead&&!s.win;i++)Z.step(s,mv,-1)};
go('Яма');w(60,0,0);show('зов сразу: топот');till(1,()=>e.x>240);w(20);show('загнал к воде');w(100,0,0);show('зов: пьёт');w(150);show('перешёл');
{const q=Z.clone(s);const S=[s,e,c,m];s=q;e=B(s,'ele');c=s.b[0];m=B(s,'mouse');w(60,0,0);show('вылил за собой');[s,e,c,m]=S}
till(1,()=>c.x>526,900);show('у стены');for(let k=0;k<5&&!s.win;k++){w(3);w(45,1,0);show('зов '+k);w(150,1)}show('конец');
go('Два озера');till(-1,()=>e.x<250);w(40);show('загнал влево');w(100,0,0);w(150);show('перешёл');w(60,0,0);show('вылил за собой');
