// Архив для Яндекс Игр: node tools/yandex.js → dist/buzzoo-yandex.zip
const fs=require('fs'),path=require('path'),{execSync}=require('child_process'),d=path.join(__dirname,'..'),o=path.join(d,'dist','yandex'),z=path.join(d,'dist','buzzoo-yandex.zip');
fs.rmSync(o,{recursive:true,force:true});fs.rmSync(z,{force:true});fs.mkdirSync(o,{recursive:true});
for(const f of ['core.js','lang.js','view.js','journal.js','art','sound','font'])fs.cpSync(path.join(d,f),path.join(o,f),{recursive:true});
for(const f of ['app.js','app.css'])fs.cpSync(path.join(d,'yandex',f),path.join(o,f));
let h=fs.readFileSync(path.join(d,'index.html'),'utf8');const r=(a,b)=>{if(!h.match(a))throw Error('не нашёл '+a);h=h.replace(a,b)};
r(/<meta name="claude:search"[^>]*>\n/,'');r(/<p id="ver">.*<\/p>\n/,'');r(/<button id="ed" hidden>[^<]*<\/button>/,'');
r(/<script src="editor\.js[^>]*><\/script><script src="update\.js[^>]*><\/script>/,'<script src="app.js"></script>');
r('</style>','</style><link rel="stylesheet" href="app.css"><script src="/sdk.js"></script>');r(/<body[^>]*>/,'<body class="app">');
if(/https?:\/\//.test(h))throw Error('абсолютный адрес в странице');fs.writeFileSync(path.join(o,'index.html'),h);
for(const f of fs.readdirSync(o,{recursive:true}))if(/[^\w./\\-]/.test(f))throw Error('плохое имя '+f);
execSync('zip -qr '+z+' .',{cwd:o});console.log('dist/buzzoo-yandex.zip',(fs.statSync(z).size/1024|0)+' КБ');
