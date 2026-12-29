// Перед коммитом: node tools/version.js. Номер версии = номер будущего коммита.
const fs=require('fs'),path=require('path'),d=path.join(__dirname,'..');
const v=+require('child_process').execSync('git rev-list --count HEAD',{cwd:d})+1,f=path.join(d,'index.html');
fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/\?v=\d+/g,'?v='+v).replace(/BUZZOO=\d+/,'BUZZOO='+v).replace(/Версия <b>\d+/,'Версия <b>'+v));
const gr=path.join(d,'grid.html');fs.writeFileSync(gr,fs.readFileSync(gr,'utf8').replace(/\?v=\d+/g,'?v='+v).replace(/BUZZOO=\d+/,'BUZZOO='+v));
fs.writeFileSync(path.join(d,'version.txt'),v+'\n');console.log('версия',v);
