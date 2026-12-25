require('../core.js');const Z=ZOO;exports.bad=r=>{const o=[],S=(x,y)=>r.solid.some(c=>x>c[0]*20&&x<(c[0]+c[2])*20&&y>c[1]*20&&y<(c[1]+c[3])*20);
 for(const e of r.ele||[])for(const [a,n] of [[50,'хобот'],[-42,'хвост']])if(S(e.x+a,e.y-25)||e.x+a<0||e.x+a>640)o.push('слон '+e.x+' '+n+' в стене');
 for(const g of r.gir||[]){const t=[4,10,20,30,42,47].map(k=>{const x=g.x-g.dir*k;return S(x,g.y+10)?'в':(r.solid.filter(c=>x>c[0]*20&&x<(c[0]+c[2])*20&&c[1]*20>g.y).map(c=>c[1])[0]||'~')});if(new Set(t).size>1)o.push('жираф '+g.x+','+g.y+' ноги '+t.join(''))}return o};
if(require.main==module)for(const r of [...Z.ROOMS,...Z.DRAFTS,...Z.MAP.map(m=>({...m,...m.free}))]){const b=exports.bad(r);if(b.length)console.log(r.name,b.join('; '))}
