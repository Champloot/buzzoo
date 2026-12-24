// Архив для itch.io: node tools/itch.js → dist/buzzoo-itch.zip (без самообновления и номера версии)
const fs=require('fs'),path=require('path'),{execSync}=require('child_process'),d=path.join(__dirname,'..'),o=path.join(d,'dist','web');
fs.rmSync(path.join(d,'dist'),{recursive:true,force:true});fs.mkdirSync(o,{recursive:true});
for(const f of ['core.js','lang.js','view.js','journal.js','solver.js','editor.js','art','sound','font'])fs.cpSync(path.join(d,f),path.join(o,f),{recursive:true});
let h=fs.readFileSync(path.join(d,'index.html'),'utf8');
h=h.replace(/<meta name="claude:search"[^>]*>\n/,'').replace(/<p id="ver">.*<\/p>\n/,'').replace(/<script src="update\.js[^>]*><\/script>/,'');
if(/update\.js|id="ver"|https?:\/\//.test(h))throw Error('в странице осталось лишнее');
fs.writeFileSync(path.join(o,'index.html'),h);
execSync('zip -qr ../buzzoo-itch.zip .',{cwd:o});console.log('dist/buzzoo-itch.zip',(fs.statSync(path.join(d,'dist','buzzoo-itch.zip')).size/1024|0)+' КБ');
