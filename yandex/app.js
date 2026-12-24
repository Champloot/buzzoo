// Обвязка для Яндекс Игр: меню вместо длинной страницы, язык и готовность через SDK
(()=>{const $=i=>document.getElementById(i),mk=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},G=window.GAME;
const h=mk('h2'),x=mk('button'),m=mk('button',{id:'mb'}),keys=document.querySelector('p.keys'),tap=document.querySelector('p.tap');
const d=mk('dialog',{id:'menu'},mk('header',{},h,x),$('rooms'),mk('div',{className:'row'},$('mu'),$('lang'),$('all')),keys,tap);
const main=document.querySelector('main'),old=[...main.querySelectorAll('nav')].find(n=>!n.classList.contains('touch'));
main.append(mk('nav',{className:'bar'},m,$('jr'),$('re')));old.remove();document.body.append(d);
const label=()=>{h.textContent=TR('Комнаты');x.textContent=TR('Закрыть');m.textContent=TR('Меню')},was=TR.changed;TR.changed=()=>{was?.();label()};label();
const shut=()=>d.close();m.onclick=()=>{G.pause=true;d.showModal()};x.onclick=shut;d.addEventListener('close',()=>{G.pause=false;$('c').focus()});
d.addEventListener('click',e=>{if(e.target==d||e.target.closest('#rooms button,#all'))shut()});
addEventListener('contextmenu',e=>e.preventDefault());
const loaded=new Promise(r=>document.readyState=='complete'?r():addEventListener('load',r,{once:true}));
if(window.YaGames)YaGames.init().then(async y=>{TR.set(y.environment.i18n.lang);
  let p0=false;y.on?.('game_api_pause',()=>{p0=G.pause;G.pause=true;G.hush(true)});y.on?.('game_api_resume',()=>{G.pause=p0;G.hush(false)});
  await loaded;await document.fonts?.ready;y.features.LoadingAPI?.ready()}).catch(console.error)})();
