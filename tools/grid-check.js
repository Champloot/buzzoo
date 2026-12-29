// Полный перебор комнат на клетках: проходится ли, сколько событий, нужен ли каждый зверь
require('../grid-core.js');GRID.ROOMS.forEach((r,i)=>{const q=GRID.solve(r),bad=[];r.map.forEach((l,y)=>[...l].forEach((c,x)=>{if('mE>v<^'.includes(c)){const m=r.map.map((k,j)=>j==y?k.slice(0,x)+'.'+k.slice(x+1):k);if(GRID.solve({map:m}).ok)bad.push(c)}}));
console.log(i+1,r.name,q.ok?'событий '+q.c+', ходов '+q.path.length+', '+q.path.map(a=>'→↓←↑СЖ'[a]).join(''):'НЕ ПРОХОДИТСЯ','всего положений '+q.n,bad.length?'лишние: '+bad.join():'')});
