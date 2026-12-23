// Браузер и GitHub Pages держат старые файлы до 10 минут. Поэтому страница сама спрашивает у сервера номер версии.
(()=>{const btn=document.getElementById('upd');
const go=v=>location.replace(location.pathname+(location.search.match(/[?&](new|edit)/)?.[0].replace('&','?').concat('&v=')||'?v=')+v+'&t='+Date.now());
async function check(){let v;try{const r=await fetch('version.txt?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;v=parseInt(await r.text(),10)}catch(e){return}
  if(!(v>window.BUZZOO))return;
  let tried=0;try{tried=+sessionStorage.buzzooTried||0;sessionStorage.buzzooTried=v}catch(e){tried=v}
  if(!document.getElementById('start').hidden&&tried!=v)return go(v); // ещё не играет: обновляем сразу, один раз
  btn.hidden=false;btn.onclick=()=>go(v)}
check();setInterval(check,60000);addEventListener('focus',check)})();
