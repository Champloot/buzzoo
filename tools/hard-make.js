// Находит решения комнат игры и записывает их в tools/hard-plays.json, чтобы потом быстро проверять (hard-check.js)
const S=require('./solve.js'),fs=require('fs'),P=__dirname+'/hard-plays.json';let o={};try{o=JSON.parse(fs.readFileSync(P))}catch(e){}
const only=process.argv.slice(2);for(const R of ZOO.HARD){if(only.length?!only.includes(R.name):o[R.name])continue;const q=S.solve(R,{ms:240000,n:1e6,z:R.name=='Размен'?1:R.mouse?2:1});console.log(R.name,q.ok?q.c:'нет',q.n);if(q.ok)o[R.name]=q.acts.map(a=>a.join(',')).join(' ')}
fs.writeFileSync(P,JSON.stringify(o,null,1));
