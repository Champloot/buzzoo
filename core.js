// Ядро: физика и животные. Без отрисовки, чтобы его мог гонять и солвер.
(function(root){
const T=20,DT=1/60,G=900,WALK=95,HOP=325,DHOP=440,L=100,BACK=50,ROLL=120;
const ANG=[0,Math.PI/4,Math.PI/2];           // шея: 0 мостик, 1 трамплин, 2 вверх
// solid: [x,y,w,h] в тайлах; y у существ это верх пола в пикселях
const ROOMS=[
{name:'Через лужу',chud:[40,120],solid:[[0,6,9,12],[9,11,2,7],[13,15,19,3]],water:[[11,16,2,2]],exit:[600,300]},
 {name:'Мостик и лифт',chud:[50,280],solid:[[0,14,9,4],[15,9,17,2],[17,11,15,7]],water:[[9,17,8,1]],gir:[{x:288,y:280,dir:-1,st:2}],exit:[600,180]},
 {name:'Съезд',chud:[100,260],solid:[[0,13,13,5],[23,15,9,3]],water:[[13,16,10,2]],gir:[{x:356,y:260,dir:-1,st:0}],exit:[600,300]},
 {name:'Бросок',chud:[40,300],solid:[[0,15,9,3],[17,10,15,8]],water:[[9,16,8,2]],gir:[{x:250,y:200,dir:1,st:1}],koa:[{x:150,y:300,h:120,dir:1}],exit:[600,200]},
 {name:'Ступенька',chud:[60,300],solid:[[0,15,20,3],[20,12,12,6]],ele:[{x:200,y:300}],crate:[[391,300]],exit:[600,240]},
 {name:'Подсадка',chud:[50,300],solid:[[0,15,10,3],[19,13,13,5]],water:[[10,17,9,1]],gir:[{x:320,y:260,dir:-1,st:1}],ele:[{x:110,y:300}],exit:[600,260]},
 {name:'Пересадка',chud:[25,260],solid:[[0,13,3,5],[14,11,18,7]],water:[[3,16,11,2]],gir:[{x:111,y:260,dir:1,st:0},{x:232,y:220,dir:-1,st:1}],exit:[600,220]},
 {name:'Другое дерево',chud:[40,300],solid:[[0,15,24,3],[24,10,8,8]],koa:[{x:120,y:300,h:60,dir:-1}],tree:[{x:250,y:300,h:140,dir:-1},{x:370,y:300,h:140,dir:1}],ele:[{x:172,y:300}],exit:[600,200]},
 {name:'Туда и обратно',chud:[250,300],solid:[[0,10,5,8],[5,15,19,3],[24,10,8,8],[27,0,1,7]],koa:[{x:430,y:300,h:140,dir:1}],tree:[{x:200,y:300,h:140,dir:-1}],ele:[{x:315,y:300}],crate:[[360,300]],plate:[48,200],gate:[27,7,3],exit:[600,200]},
 {name:'Навстречу',chud:[25,260],solid:[[0,13,3,5],[6,13,2,5],[11,12,2,6],[20,14,12,4]],water:[[3,16,3,2],[8,16,3,2],[13,16,7,2]],gir:[{x:266,y:240,dir:-1,st:1},{x:111,y:260,dir:1,st:1}],exit:[600,280]},
 {name:'Верхом',chud:[60,260],solid:[[0,13,8,5],[8,15,18,3],[26,14,6,4]],thorn:[[8,15,18]],dillo:[[190,300,1]],exit:[600,280]},
 {name:'С горки',chud:[100,260],solid:[[0,13,13,5],[23,14,1,1],[13,15,16,3],[29,14,3,4]],thorn:[[13,15,10],[24,15,5]],gir:[{x:366,y:260,dir:-1,st:0}],dillo:[[570,300,-1]],exit:[600,280]},
 {name:'Следом',chud:[70,300],solid:[[0,15,8,3],[8,13,1,5],[9,15,17,3],[26,14,6,4]],thorn:[[9,15,17]],koa:[{x:18,y:300,h:120,dir:1}],dillo:[[120,300,-1]],exit:[600,280]},
 {name:'Через камень',chud:[115,260],solid:[[0,13,8,5],[8,15,18,3],[17,14,1,1],[26,14,6,4]],thorn:[[8,15,9],[18,15,8]],ele:[{x:56,y:260}],dillo:[[190,300,1]],exit:[600,280]}
];
const DRAFTS=[
 {name:'Догоняй',chud:[130,260],solid:[[0,13,11,5],[11,17,4,1],[15,13,8,5],[23,9,9,9]],water:[[11,16,4,1]],thorn:[[15,13,2]],gir:[{x:272,y:260,dir:1,st:1}],koa:[{x:203,y:260,h:60,dir:1}],tree:[{x:391,y:260,h:60,dir:1}],ele:[{x:60,y:260}],exit:[600,180]},
 {name:'Спорщики',chud:[90,260],solid:[[0,13,7,5],[7,17,4,1],[11,13,14,5],[25,9,7,9]],water:[[7,16,4,1]],thorn:[[11,13,2]],gir:[{x:192,y:260,dir:1,st:1},{x:380,y:260,dir:1,st:0}],koa:[{x:123,y:260,h:60,dir:1}],tree:[{x:306,y:260,h:60,dir:1},{x:430,y:260,h:60,dir:1}],ele:[{x:46,y:260}],exit:[600,180]},
 {name:'Нос к носу',home:['Жирафы',590,300],solid:[[3,13,14,5],[28,13,4,5]],water:[[17,15,5,3],[0,16,3,2],[22,16,6,2]],chud:[97,260],exit:[600,260],gir:[{x:439,y:180,dir:-1,st:1},{x:290,y:260,dir:1,st:1}],koa:[{x:323,y:260,h:160,dir:1}]},
 {name:'Два топота',home:['Слоны',470,260],solid:[[0,16,11,2],[11,12,2,6],[13,14,8,4],[21,8,2,10],[26,7,3,11],[29,12,3,6]],chud:[387,280],exit:[600,240],gir:[{x:522,y:140,dir:1,st:2}],ele:[{x:165,y:320}],water:[[23,16,3,2]],koa:[{x:244,y:240,h:160,dir:1}]},
 {name:'Из колодца',home:['Слоны',560,260],solid:[[0,12,5,6],[5,15,2,3],[7,12,8,6],[15,11,3,7],[21,13,5,5],[29,13,3,5]],water:[[18,16,3,2],[26,17,3,1]],chud:[40,240],exit:[600,260],gir:[{x:421,y:260,dir:1,st:2},{x:91,y:240,dir:1,st:1}],ele:[{x:479,y:260}],koa:[{x:124,y:300,h:160,dir:1}]},
 {name:'Разбег',home:['Коалы',530,280],solid:[[0,13,23,5],[23,12,1,6],[29,13,3,5]],chud:[418,260],exit:[600,260],gir:[{x:478,y:240,dir:-1,st:2},{x:189,y:260,dir:-1,st:1}],water:[[24,16,5,2]],koa:[{x:166,y:260,h:160,dir:1}]},
 {name:'Мимо флага',home:['Коалы',600,280],solid:[[16,13,9,5],[25,12,3,6],[28,15,4,3]],chud:[487,260],exit:[600,300],gir:[{x:502,y:240,dir:1,st:1},{x:382,y:260,dir:-1,st:0}],water:[[0,16,12,2],[12,16,4,2]],koa:[{x:331,y:260,h:160,dir:1}]},
 {name:'Санки',home:['Броненосцы',585,280],chud:[30,220],solid:[[0,11,3,7],[3,13,10,5],[23,15,5,3],[28,14,4,4]],water:[[13,17,10,1]],thorn:[[23,15,5]],gir:[{x:356,y:260,dir:-1,st:2}],dillo:[[86,260,1]],exit:[600,280]},
 {name:'Второй этаж',chud:[115,260],solid:[[0,13,8,5],[8,15,12,3],[27,14,5,4]],water:[[20,17,7,1]],thorn:[[8,15,12]],ele:[{x:56,y:260}],gir:[{x:410,y:240,dir:-1,st:1}],dillo:[[190,300,1]],exit:[600,280]}
]; // черновики комнат: видны только по адресу ?new
// Карта зоопарка (черновик, адрес ?map): экраны, по которым ходят. doors: [x, y, комната]. Зверь выходит на карту, когда в его вольерах решено need комнат
const MAP=[
 {name:'Вход',map:1,chud:[60,300],solid:[[0,15,32,3]],doors:[[330,300,'Через лужу']],exit:[-99,-99]},
 {name:'Жирафы',map:1,zoo:1,need:2,chud:[20,300],solid:[[0,15,21,3],[27,15,5,3]],water:[[21,16,6,2]],doors:[[60,300,'Мостик и лифт'],[135,300,'Съезд'],[210,300,'Пересадка'],[285,300,'Навстречу']],free:{gir:[{x:415,y:300,dir:1,st:1}]},exit:[-99,-99]},
 {name:'Слоны',map:1,zoo:0,need:1,chud:[20,300],solid:[[0,15,20,3],[20,13,12,5]],doors:[[90,300,'Ступенька'],[190,300,'Подсадка']],free:{ele:[{x:300,y:300}]},exit:[-99,-99]},
 {name:'Коалы',map:1,zoo:2,need:2,chud:[20,260],solid:[[0,13,16,5],[22,14,10,4]],water:[[16,16,6,2]],doors:[[60,260,'Бросок'],[140,260,'Другое дерево'],[220,260,'Туда и обратно']],free:{koa:[{x:290,y:260,h:120,dir:1},{x:470,y:280,h:140,dir:-1}]},exit:[-99,-99]},
 {name:'Броненосцы',map:1,zoo:3,need:2,chud:[20,280],solid:[[0,14,17,4],[17,15,9,3],[26,14,6,4]],thorn:[[17,15,9]],doors:[[60,280,'Верхом'],[135,280,'С горки'],[210,280,'Следом'],[285,280,'Через камень']],free:{dillo:[[360,300,1]]},exit:[-99,-99]},
 {name:'Ворота',map:1,gates:12,chud:[20,280],solid:[[0,14,32,4]],doors:[],exit:[-99,-99]}
];
// Песочница (адрес ?box): бегемот приходит на зов, мышь убегает от чудика, слон убегает от мыши. На слона и бегемота можно встать
const BOX=[
 {name:'Бегемот',box:1,chud:[150,280],solid:[[0,14,10,4],[14,14,9,4],[23,11,5,7],[28,9,4,9]],water:[[10,15,4,3]],hip:[[60,280,1]],ele:[{x:370,y:280}],exit:[600,180]},
 // три трудные комнаты: топот слышен только на своей суше; верхом прыгают вместе; и то и другое сразу
 {name:'Тот берег',box:1,chud:[226,280],solid:[[0,14,12,4],[17,14,7,4],[24,9,8,9]],water:[[12,15,5,3]],mouse:[[165,280,-1]],ele:[{x:90,y:280}],koa:[{x:212,y:280,h:120,dir:1}],exit:[600,180]},
 {name:'Лестница',box:1,chud:[150,240],solid:[[0,14,18,4],[6,12,3,1],[18,11,6,7],[24,7,8,11]],hip:[[290,280,-1]],ele:[{x:60,y:280}],exit:[600,140]},
 {name:'Большой переезд',box:1,chud:[60,280],solid:[[0,14,12,4],[17,14,8,4],[25,11,4,7],[29,7,3,11]],water:[[12,15,5,3]],hip:[[290,310,1]],ele:[{x:206,y:280}],koa:[{x:212,y:280,h:120,dir:1}],exit:[606,140]},
 {name:'Островок',box:1,chud:[30,240],solid:[[0,12,4,6],[4,14,28,4],[28,12,4,6],[16,9,5,1]],hip:[[530,280,-1]],mouse:[[300,280,1]],ele:[{x:112,y:280}],exit:[370,180]},
 {name:'Мышь',box:1,chud:[40,280],solid:[[0,14,24,4],[24,9,8,9]],mouse:[[170,280,1]],ele:[{x:275,y:280}],hip:[[446,280,-1,1]],exit:[600,180]}, // четвёртое число у бегемота: сидит в вольере и не ходит
 {name:'Переправа',box:1,chud:[90,280],solid:[[0,14,11,4],[14,14,11,4],[25,9,7,9]],water:[[11,15,3,3]],hip:[[36,280,1]],mouse:[[120,280,1]],ele:[{x:340,y:280}],exit:[600,180]},
 {name:'Абсурд',box:1,chud:[30,280],solid:[[0,14,24,4],[24,10,8,8]],mouse:[[110,280,1]],ele:[{x:190,y:280}],koa:[{x:290,y:280,h:120,dir:1}],gir:[{x:385,y:280,dir:1,st:1}],dillo:[[318,280,1]],exit:[-99,-99]},
 {name:'Разворот',box:1,chud:[120,280],solid:[[0,14,17,4],[19,14,13,4]],water:[[17,15,2,3]],ele:[{x:60,y:280}],gir:[{x:235,y:280,dir:-1,st:1}],tree:[{x:165,y:280,h:60,dir:1}],koa:[{x:320,y:280,h:60,dir:-1}],exit:[600,280]},
 {name:'Яма',box:1,chud:[30,280],solid:[[0,14,32,4],[27,12,5,2]],water:[[13,15,9,2,0,70]],mouse:[[95,280,1]],ele:[{x:206,y:280}],exit:[610,240]},
 {name:'Цепочка',box:1,chud:[40,280],solid:[[0,14,32,4]],water:[[17,15,9,2,0,70]],dillo:[[110,280,1]],mouse:[[200,280,1]],ele:[{x:300,y:280}],koa:[{x:110,y:280,h:60,dir:1}],exit:[-99,-99]},
 {name:'Два озера',box:1,chud:[600,280],solid:[[0,14,32,4]],water:[[3,15,8,2,0,60],[21,15,8,2,1,60]],mouse:[[380,280,-1]],ele:[{x:278,y:280}],exit:[-99,-99]}
];
// Игра: одна мысль на комнату. Проверено tools/solve.js
const HARD=[
 {name:'Верхом до слона',box:1,chud:[30,240],solid:[[0,14,32,4],[0,12,4,2],[21,8,5,1]],hip:[[118,280,1]],ele:[{x:392,y:280}],exit:[470,160]},
 {name:'Разворот',box:1,chud:[120,280],solid:[[0,14,17,4],[21,14,11,4]],water:[[17,17,4,1,0,0,1]],ele:[{x:60,y:280}],gir:[{x:275,y:280,dir:-1,st:1}],tree:[{x:175,y:280,h:60,dir:1}],koa:[{x:322,y:280,h:60,dir:-1}],exit:[600,280]},
 {name:'Тот берег',box:1,chud:[226,280],solid:[[0,14,12,4],[17,14,7,4],[24,9,8,9]],water:[[12,17,5,1,0,0,1]],mouse:[[165,280,-1]],ele:[{x:90,y:280}],koa:[{x:212,y:280,h:120,dir:1}],exit:[600,180]},
 {name:'Всех к стене',box:1,chud:[60,250],solid:[[0,14,32,4],[26,6,6,8]],dillo:[[60,280,1]],mouse:[[160,280,1]],ele:[{x:290,y:280}],exit:[600,120]},
 {name:'Трамплин',box:1,chud:[30,240],solid:[[0,14,19,4],[0,12,4,2],[26,14,6,4]],water:[[19,17,7,1,0,0,1]],dillo:[[100,280,1]],ele:[{x:150,y:280}],gir:[{x:275,y:280,dir:-1,st:2}],tree:[{x:215,y:280,h:60,dir:1}],koa:[{x:345,y:280,h:60,dir:-1}],exit:[600,280]},
 {name:'Двойной мост',box:1,chud:[20,280],solid:[[0,14,12,4],[16,14,4,4],[24,14,8,4]],water:[[12,17,4,1,0,0,1],[20,17,4,1,0,0,1]],ele:[{x:170,y:280}],mouse:[[75,280,1]],gir:[{x:325,y:280,dir:-1,st:1}],tree:[{x:328,y:280,h:60,dir:1}],koa:[{x:392,y:280,h:60,dir:-1}],exit:[600,280]},
 {name:'Спиной',box:1,chud:[240,280],solid:[[0,14,32,4],[7,9,9,1]],ele:[{x:60,y:280}],gir:[{x:295,y:280,dir:-1,st:1}],tree:[{x:200,y:280,h:50,dir:1}],koa:[{x:440,y:280,h:60,dir:-1}],exit:[180,180]},
 {name:'Упал и топнул',box:1,chud:[24,280],solid:[[0,14,6,4],[10,14,22,4],[19,9,3,1]],water:[[6,17,4,1,0,0,1]],ele:[{x:80,y:280}],gir:[{x:415,y:280,dir:-1,st:1}],tree:[{x:330,y:280,h:60,dir:1}],koa:[{x:80,y:280,h:120,dir:1},{x:560,y:280,h:60,dir:-1}],exit:[402,180]},
 {name:'Тормоза',box:1,chud:[24,280],solid:[[0,14,32,4],[21,8,6,1]],water:[[8,15,9,2,0,70]],ele:[{x:135,y:280}],mouse:[[84,280,1]],hip:[[450,280,-1,1]],exit:[500,160]},
 {name:'Всех через яму',box:1,chud:[30,240],solid:[[0,14,32,4],[0,12,4,2],[25,6,7,8]],water:[[14,15,8,2,0,60]],dillo:[[100,280,1]],mouse:[[160,280,1]],ele:[{x:255,y:280}],exit:[600,120]},
 {name:'Островок',box:1,chud:[30,240],solid:[[0,12,4,6],[4,14,28,4],[28,12,4,6],[14,9,5,1]],hip:[[530,280,-1]],mouse:[[300,280,1]],ele:[{x:112,y:280}],exit:[330,180]},
 {name:'Два озера',box:1,chud:[560,280],solid:[[0,14,32,4],[30,12,2,2],[20,8,4,1]],water:[[5,15,8,2,0,60],[18,15,8,2,1,60]],mouse:[[425,280,-1]],ele:[{x:312,y:280}],exit:[430,160]},
 {name:'Заслонка',box:1,chud:[30,240],solid:[[0,14,32,4],[0,12,4,2],[21,8,5,1]],hip:[[110,280,1]],mouse:[[175,280,1]],ele:[{x:300,y:280}],gir:[{x:405,y:280,dir:-1,st:1}],exit:[480,160]},
 {name:'Все по мосту',box:1,chud:[30,240],solid:[[0,14,19,4],[0,12,4,2],[23,14,9,4],[28,6,4,8]],water:[[19,17,4,1,0,0,1]],dillo:[[100,280,1]],mouse:[[158,280,1]],ele:[{x:266,y:280}],gir:[{x:315,y:280,dir:-1,st:1}],tree:[{x:225,y:280,h:60,dir:1}],koa:[{x:371,y:280,h:60,dir:-1}],exit:[610,120]},
 {name:'Размен',box:1,chud:[40,280],solid:[[0,14,16,4],[20,14,12,4],[27,12,5,6]],water:[[16,17,4,1,0,0,1]],ele:[{x:470,y:280}],mouse:[[110,280,1]],koa:[{x:215,y:280,h:120,dir:1},{x:470,y:280,h:120,dir:-1}],exit:[610,240]}
];
const HIP=30,EH=66,W0={hippo:18,mouse:12,ele:40},H0={hippo:HIP,mouse:9,ele:56};
const body=(k,x,y,dir)=>({k,x,y,vx:0,vy:0,go:0,tx:null,w:W0[k]||(k=='chud'?14:k=='crate'?18:16),h:H0[k]||(k=='chud'?26:k=='crate'?18:14),
  gnd:false,fly:false,land:0,dir:dir||1,roll:false,on:null,att:null,held:false,push:0,slip:0,climb:0,aim:0,ride:-1,rf:false,rc:0,ro:0,rl:0,sl:0,sd2:1,air:9,hc:0,r:0,sx:x,sy:y,sd:dir||1});
function make(i){const r=ROOMS[i];return{i,t:0,w:(r.water||[]).map(w=>w[4]?0:1),wt:(r.water||[]).map(w=>w[4]?0:1),dead:false,win:false,open:false,hold:0,cd:0,ev:[],
  b:[body('chud',...r.chud),...(r.crate||[]).map(c=>body('crate',...c)),...(r.dillo||[]).map(c=>body('dillo',...c)),...(r.hip||[]).map(c=>Object.assign(body('hippo',...c),{cage:c[3]})),...(r.mouse||[]).map(c=>body('mouse',...c)),...(r.box?r.ele||[]:[]).map(c=>Object.assign(body('ele',c.x,c.y,1),{full:!!c.full}))],
  g:(r.gir||[]).map(g=>({st:g.st,to:-1,x:g.x,dir:g.dir,p:0,a:ANG[g.st],pa:ANG[g.st]})),
  k:(r.koa||[]).map((d,i)=>({ph:0,t:0,held:-1,at:i,x:d.x,y:d.y-d.h,vx:0,vy:0,g:0,u:0})),e:(r.ele||[]).map(d=>({t:0,x:d.x,y:d.y,dir:1,go:0,dx:0}))}}
// Коала: 0 сидит наверху, 1 спускается, 2 лезет вверх, 3 падает, 4 бежит к другому дереву. Дерево = {x,y,h,dir}, номер в k.at
const KV=240,KRUN=150,trees=R=>[...R.koa||[],...R.tree||[]];
const LOW=70,low=(k,d)=>k.ph<3&&d.y-k.y<=LOW; // невысоко над землёй: тут топот её стряхивает, даже если она просто сидит на низком дереве
// комната с учётом того, куда жирафы повернулись
const TURNED=new WeakMap();
const RM=s=>{const r=ROOMS[s.i];if(!r.gir||!r.box||s.g.every((g,i)=>g.x==r.gir[i].x&&g.dir==r.gir[i].dir))return r;const k=s.g.map(g=>g.x+'|'+g.dir).join();let m=TURNED.get(r);if(!m)TURNED.set(r,m={});return m[k]||(m[k]={...r,gir:r.gir.map((d,i)=>({...d,x:s.g[i].x,dir:s.g[i].dir}))})};
const treeOf=(s,at)=>trees(RM(s))[at];
const ME={k:'koa',w:14,h:14},wall=(s,x,y)=>{const q=hit(s,ME,x,y);return q&&!q.c};
const onGir=(s,x,y)=>RM(s).gir?.some((d,i)=>{const g=s.g[i],u=d.dir*(x-d.x);return g.to<0&&Math.abs(y-d.y)<2&&u>=-BACK-4&&u<=(g.st?4:L+13)});
const floor=(s,x,y)=>wall(s,x,y+3)||onGir(s,x,y);
function other(s,k,x0,y0){ // ближайшее свободное дерево, до которого можно добежать по ровному
  let best=-1,m=1e9;trees(RM(s)).forEach((o,j)=>{const w=Math.abs(o.x-x0);if(j==k.at||Math.abs(o.y-y0)>2||w>=m||s.k.some(q=>q!=k&&q.at==j))return;
    for(let u=0;u<=w;u+=7){const x=x0+Math.sign(o.x-x0)*u;if(wall(s,x,o.y)||!floor(s,x,o.y))return}m=w;best=j});return best}
// Куски суши: клетки земли, которые касаются друг друга. Топот слышен только на своём куске
const LANDS=new WeakMap();
const RW=R=>(R.W||32),RH=R=>(R.H||18); // комната может быть больше экрана: размер в клетках
function lands(R){let m=LANDS.get(R.solid);if(m)return m;const W=RW(R),H=RH(R);m=Array(W*H).fill(0);let n=0;const S=(a,b)=>a>=0&&a<W&&b>=0&&b<H&&R.solid.some(c=>a>=c[0]&&a<c[0]+c[2]&&b>=c[1]&&b<c[1]+c[3]);
  for(let i=0;i<W*H;i++)if(!m[i]&&S(i%W,i/W|0)){const q=[i];m[i]=++n;while(q.length){const c=q.pop(),a=c%W,b=c/W|0;for(const [x,y] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]])if(S(x,y)&&!m[y*W+x]){m[y*W+x]=n;q.push(y*W+x)}}}
  LANDS.set(R.solid,m);return m}
const landAt=(R,x,y,w=0)=>{const m=lands(R),W=RW(R),H=RH(R),hl=hillAt(R,x,y);if(hl&&Math.abs(y-hillY(hl,x))<6)y=(hl[1]+hl[3])*T;for(const o of [0,-w/2+.5,w/2-.5]){const a=Math.floor((x+o)/T),b=Math.floor((y+3)/T);if(a>=0&&a<W&&b<H&&m[b*W+a])return m[b*W+a]}return 0};
const headOf=(d,a)=>[d.x+d.dir*L*Math.cos(a),d.y-L*Math.sin(a)];
// Яма со склонами: water [клетка, ряд воды, ширина, глубина воды, 1 если сухая, ширина склона в точках]. Земля под ней сплошная, а поверхность задаёт surf
const pitAt=(R,x)=>(R.water||[]).findIndex(w=>w[5]&&x>w[0]*T&&x<(w[0]+w[2])*T);
const pitY=(w,x)=>{const D=(w[3]+1)*T;return(w[1]-1)*T+Math.min(D,Math.min(x-w[0]*T,(w[0]+w[2])*T-x)*D/w[5])};
// Холм: hill [клетка, верхний ряд, ширина, высота, склон слева, склон справа в точках]. Склон 0: отвесная сторона
const hillY=(h,x)=>{const a=h[0]*T,b=a+h[2]*T,D=h[3]*T;return(h[1]+h[3])*T-Math.min(D,h[4]?(x-a)*D/h[4]:D,h[5]?(b-x)*D/h[5]:D)};
const hillAt=(R,x,y)=>(R.hill||[]).find(h=>x>h[0]*T&&x<(h[0]+h[2])*T&&(y==null||y<=(h[1]+h[3])*T+3&&y>=h[1]*T-30));
const surf=(R,x,y)=>{const h=hillAt(R,x,y);if(h)return hillY(h,x);const w=(R.water||[])[pitAt(R,x)];return w?pitY(w,x):null};
const gy=(R,x0,y,x)=>{const ha=hillAt(R,x0,y),hb=hillAt(R,x,y);if(ha||hb){const base=((ha||hb)[1]+(ha||hb)[3])*T,a=ha?hillY(ha,x0):base,b=hb?hillY(hb,x):(ha&&(x<x0?ha[4]:ha[5])?base:y);return Math.abs(y-a)<3?(ha||hb[x<(hb[0]+hb[2]/2)*T?4:5]?b:y):y}
  const ps=q=>{const j=pitAt(R,q);return j<0?null:pitY(R.water[j],q)},a=ps(x0),b=ps(x);if(a==null&&b==null)return y; // где будет земля в точке x, если сейчас стоим на ней в x0
  const p=(R.water||[])[pitAt(R,a==null?x:x0)],top=(p[1]-1)*T;return Math.abs(y-(a??top))<3?b??top:y};
const deep=(s,x)=>{const R=RM(s),j=pitAt(R,x);return j>=0&&s.w[j]>.05&&pitY(R.water[j],x)>(R.water[j][1]+R.water[j][3]*(1-s.w[j]))*T+6};
function hit(s,b,x,y){ // первое препятствие, с которым пересекается прямоугольник
  const l=x-b.w/2,r=x+b.w/2,t=y-b.h,R=RM(s),pj=pitAt(R,x),pi=pj<0?null:pitY(R.water[pj],x),pt=pi==null?0:(R.water[pitAt(R,x)][1]-1)*T;
  if(l<0)return{l:-50,r:0,t:-999,b:9999};const RX=RW(R)*T;if(r>RX)return{l:RX,r:RX+50,t:-999,b:9999};
  const ov=(q)=>r>q.l+.01&&l<q.r-.01&&y>q.t+.01&&t<q.b-.01;let q;
  for(const c of R.solid){q={l:c[0]*T,t:c[1]*T,r:(c[0]+c[2])*T,b:(c[1]+c[3])*T};if(pi!=null&&q.t==pt&&q.l<x&&q.r>x)q.t=pi;if(ov(q))return q}
  for(const h of R.hill||[]){const a=h[0]*T,e=a+h[2]*T,o=(h[1]+h[3])*T;if(x<=a?h[4]:x>=e?h[5]:0)continue;q={l:a,r:e,t:x>a&&x<e?hillY(h,x):h[1]*T,b:o};if(ov(q))return q}
  if(R.gate&&!s.open){const c=R.gate;q={l:c[0]*T,t:c[1]*T,r:c[0]*T+T,b:(c[1]+c[2])*T};if(ov(q))return q}
  for(let i=0;i<s.g.length;i++){const g=s.g[i],d=R.gir[i];if(g.st==2&&g.to<0){q={l:d.x-6,r:d.x+6,t:d.y-L+1,b:d.y};if(ov(q))return q}}
  if(b.k!='ele')for(const c of s.b)if(c!==b&&c.k=='crate'&&!c.held&&!c.att){ // слон проходит мимо ящика, иначе утащит его к стене
    q={l:c.x-9,r:c.x+9,t:c.y-18,b:c.y,c};if(ov(q))return q}
  return null}
// край над водой: броненосец тормозит. Если внизу суша или жираф, катится дальше
function brink(s,b){const R=RM(s),X=b.x+b.dir*12;if(pitAt(R,X)>=0||hillAt(R,X,b.y))return false;if(hit(s,b,b.x+b.dir*ROLL*DT*2,b.y+3))return false;const w=(R.water||[]).find(w=>X>w[0]*T&&X<(w[0]+w[2])*T);if(!w)return false;
  for(let y=b.y+6;y<w[1]*T;y+=8)if(hit(s,b,X,y))return false;
  return!(R.gir||[]).some((d,i)=>{const u=d.dir*(X+b.dir*12-d.x);return u>-BACK&&u<L+13&&d.y>=b.y-2&&(u<0||d.y-Math.max(0,u)*Math.tan(Math.min(1.4,s.g[i].a))>=b.y-2)})}
// что делает каждый зверь, когда его позвали
// Слон на зов делает первое, что подходит: 1) дрожит, загнанный мышью к воде: выпивает её и бежит через яму; 2) стоит полный лицом к сухой яме: выливает; 3) иначе топает. В первых двух случаях хобот уже опущен
const pond=(s,e)=>{const R=RM(s),v=e.dir||1,j=R.box&&e.gnd&&!e.held&&!e.att&&!e.go?pitAt(R,e.x+v*36):-1;
  return j>=0&&pitAt(R,e.x)<0&&Math.abs((R.water[j][1]-1)*T-e.y)<4&&s.w[j]==s.wt[j]&&(e.full?!s.wt[j]:s.wt[j]&&e.fear==-v)?j:-1};
const drink=(s,b,j)=>{s.wt[j]=b.full?1:0;b.full=!b.full;b.dr=.45;b.esc=b.full?b.dir:0;s.ev.push(['drink',b.x,b.y,b.full])};
const wake={e(s,i){const e=s.e[i],b=s.b.filter(b=>b.k=='ele')[i],j=b?pond(s,b):-1;if(j>=0){s.ev.push(['ans',0,i]);return drink(s,b,j)}if(e.t<=0){e.t=.7;s.ev.push(['ans',0,i])}},k(s,i){const k=s.k[i];
    if(!k.ph){k.ph=1;k.t=0;s.ev.push(['ans',2,i])}},
  g(s,i){const R=RM(s),g=s.g[i];if(g.to<0){const d2=b=>R.gir[i].dir*(b.x-R.gir[i].x);g.to=(g.st+1)%3;g.p=0;s.ev.push(['ans',1,i]);
      for(const b of s.b)if(b.on&&b.on.g==i&&b.on.part=='neck'&&g.to==1){b.on={g:i,part:'slope'};b.sl=1;b.r=d2(b);if(b.k=='dillo')b.roll=true}
        else if(b.on&&b.on.g==i&&b.on.part!='back'&&b.on.part!='slope'){b.sl=b.slip=0;b.att={g:i,part:b.on.part,x:b.x,y:b.y,off:b.x-headOf(R.gir[i],g.a)[0]};b.roll=b.fly=false}}}};
// Верхом на броненосце: чудик стоит на нём сам. Слезает по новому нажатию стрелки: в новых комнатах и на ходу, и в полёте, в прежних только со стоящего
const RIDE=17;
function ride(s,mv,old){const R=RM(s),c=s.b[0];c.rc=Math.max(0,c.rc-DT);
  if(c.ride<0&&!c.held&&!c.att&&!c.on&&!c.gnd&&c.vy>=0&&!c.rc)s.b.forEach((d,i)=>{if(c.ride>=0||d.k!='dillo'||d.held||d.att)return;const [cy,dy]=old[i];
    if(Math.abs(c.x-d.x)<22&&cy<=dy-RIDE+4&&c.y>=d.y-RIDE){c.ride=i;c.rf=!mv;c.fly=false;c.sl=0;c.ro=c.x-d.x;c.rl=0;s.ev.push(['mount',d.x,d.y])}});
  // катится прямо на чудика: подхватывает его на спину, поэтому упавший может забраться обратно
  if(c.ride<0&&!c.held&&!c.att&&!c.rc&&c.gnd&&!c.sl&&!c.slip)s.b.forEach((d,i)=>{const q=c.x-d.x;if(c.ride<0&&d.k=='dillo'&&d.roll&&d.gnd&&!d.sl&&!d.held&&!d.att&&Math.abs(c.y-d.y)<2&&Math.abs(q)<15&&d.dir*q>0&&!hit(s,c,d.x,d.y-RIDE)){c.ride=i;c.rf=!mv;c.ro=q;c.rl=RIDE;s.ev.push(['mount',d.x,d.y])}});
  if(c.ride<0)return;const d=s.b[c.ride],off=()=>{c.ride=-1;c.rc=.3;c.gnd=false;c.vy=0};if(!mv)c.rf=true;
  if(d.held||hit(s,c,d.x,d.y-RIDE))return off(); // утащила коала или задел головой потолок
  c.ro-=Math.sign(c.ro)*Math.min(Math.abs(c.ro),150*DT);c.rl=Math.max(0,c.rl-130*DT);if(c.ro&&hit(s,c,d.x+c.ro,d.y-RIDE))c.ro=0;
  c.x=d.x+c.ro;c.y=d.y-RIDE+c.rl;c.vx=c.vy=0;c.gnd=true;c.on=null;c.land=0;c.air=0;if(d.roll)c.dir=d.dir;
  if(mv&&c.rf&&(R.box||!d.roll&&d.gnd)){const v=d.gnd?0:d.vy;off();c.vy=v;c.aim=c.dir=mv;if(!hit(s,c,c.x+mv*WALK*DT,c.y))c.x+=mv*WALK*DT}} // в полёте скорость вверх сохраняется
// Самостоятельные звери. Точка внутри земли, край без опоры, спины, на которые можно встать
const PT={k:'pt',w:2,h:2},solidAt=(s,x,y)=>!!hit(s,PT,x,y),PE={k:'ele',w:2,h:2},wallAt=(s,x,y)=>!!hit(s,PE,x,y); // wallAt: без ящиков
// вода с учётом уровня: слон может выпить реку и вылить обратно
const wat=s=>(RM(s).water||[]).map((w,j)=>s.w[j]>=1?w:[w[0],w[1]+w[3]*(1-s.w[j]),w[2],w[3]*s.w[j],0,w[5],w[6]]).filter(w=>w[3]>.1);
const wetAt=(s,x,y)=>wat(s).find(w=>!w[6]&&x>w[0]*T&&x<(w[0]+w[2])*T&&y>w[1]*T-22);
const moat=(s,x)=>wat(s).some(w=>x>w[0]*T&&x<(w[0]+w[2])*T);
const TOP={hippo:[HIP,26],ele:[EH,44],dillo:[15,9]},tops=s=>{const a=[];if(RM(s).box)s.b.forEach((b,i)=>{const t=TOP[b.k];if(t)a.push({id:'b'+i,k:b.k,x:b.x+(b.k=='ele'?5*b.dir:0),y:b.y-t[0],f:b.y,w:t[1]})});return a};
// в песочнице слон это такое же тело, как все: его можно бросить, прокатить и поднять
const eles=s=>{if(!RM(s).box)return;let n=0;for(const b of s.b)if(b.k=='ele'){const e=s.e[n++];e.x=b.x;e.y=b.y;e.dir=b.dir;e.up=!b.gnd||b.held||!!b.att}};
// бегемот шириной в три клетки и встаёт ровно по клеткам, сразу перед чудиком
const cell=x=>Math.floor(x/T)*T+T/2,hipTo=c=>Math.max(30,Math.min(610,cell(c.x+c.dir*38)));
// большие бьются о больших: слон и бегемот друг друга не пропускают. Мелкие и чудик проходят мимо всех
const big=b=>b.k=='ele'||b.k=='hippo',bump=(s,b,v)=>s.b.some(h=>h!=b&&big(h)&&!h.held&&Math.abs(h.y-b.y)<(pitAt(RM(s),b.x)>=0||pitAt(RM(s),h.x)>=0||hillAt(RM(s),b.x,b.y)||hillAt(RM(s),h.x,h.y)?50:20)&&(h.x-b.x)*v>38&&(h.x-b.x)*v<(h.k==b.k?h.k=='ele'?72:54:60));
const dryAt=(s,b,x)=>!deep(s,x)&&solidAt(s,x,gy(RM(s),b.x,b.y,x)+4);
// Жираф сам поворачивается: свободное дерево рядом его тянет, дерево с коалой отталкивает. С обеих сторон одинаково: стоит как стоял
const REACH=140;
function look(s){const R=RM(s);if(!R.box)return;s.g.forEach((g,i)=>{const d=R.gir[i],m=d.x-d.dir*BACK/2;if(g.to>=0)return;
  const side=[-1,1].map(v=>{let q=REACH,r=0;trees(R).forEach((t,j)=>{const u=(t.x-m)*v;if(u>0&&u<q&&Math.abs(t.y-d.y)<60){q=u;r=s.k.some(k=>k.at==j&&k.ph<3)?-1:1}});return r});
  const v=side[1]>side[0]?1:side[1]<side[0]?-1:d.dir;if(v==d.dir)return;
  if(s.k.some(k=>k.ph==6&&k.g==i))return;
  for(const b of s.b)if(b.att&&b.att.g==i||b.on&&b.on.g==i&&b.on.part!='back'){b.att=b.on=null;b.gnd=false;b.sl=b.slip=0} // никого не ждёт: кто был на шее, остаётся без неё и падает
  g.dir=v;g.x=m+v*BACK/2;g.pa=g.a;s.ev.push(['turn',m,d.y]);
  if(g.st==2)for(const b of s.b)if(!b.held&&Math.abs(b.x-g.x)<6+b.w/2&&b.y>d.y-L+1&&b.y-b.h<d.y){const o=b.x<g.x?-1:1;for(const z of [o,-o]){const X=g.x+z*(6.1+b.w/2);if(!hit(s,b,X,b.y)){b.x=X;break}}}
  again(s)})}
function wild(s){const R=RM(s),c=s.b[0];
  for(const b of s.b){if(b.k=='mouse'){b.go=0;if(b.held||b.fly||!b.gnd)continue;
      const H=pitAt(R,b.x)>=0||hillAt(R,b.x,b.y)?50:26;let c=s.b[0],q=b.x-c.x;for(const d of s.b)if(d.k=='dillo'&&d.roll&&!d.held&&!d.att&&Math.abs(d.y-b.y)<H&&(Math.abs(b.x-d.x)<Math.abs(q)||Math.abs(c.y-b.y)>=H)){c=d;q=b.x-d.x} // катящегося броненосца боится так же, как чудика
      // мышь боится чудика, но верхом на бегемоте его не замечает; воду обходит, с уступа спрыгивает
      if(Math.abs(q)<58&&Math.abs(c.y-b.y)<H&&!c.held)b.run=q<0?-1:1;else if(Math.abs(q)>92||Math.abs(c.y-b.y)>=H)b.run=0;
      if(b.dash>0){b.dash-=DT;b.run=b.dd}
      else if(b.run&&Math.abs(q)<24&&b.cor>.3){b.cor=0;b.dash=.75;b.dd=b.run=-b.run} // загнали в угол: проскакивает под ногами
      if(b.run){const v=b.run,X=b.x+v*12;if(!dryAt(s,b,X)&&!b.on&&moat(s,X)&&!tops(s).some(t=>Math.abs(t.y-b.y)<4&&Math.abs(t.x-X)<t.w+9)||b.on&&b.on.id&&!dryAt(s,b,X)&&moat(s,X)&&!tops(s).some(t=>Math.abs(t.y-b.y)<4&&Math.abs(t.x-X)<t.w+9)){b.run=0;b.dash=0;b.cor=(b.cor||0)+DT}else{b.go=v*135;b.dir=v;b.cor=Math.abs(b.x-(b.ox??-9))<.3?(b.cor||0)+DT:0}b.ox=b.x}else b.cor=0}
    if(b.k=='hippo'){b.go=0;if(b.on&&b.on.part=='climb'&&b.tx!=null){b.want=b.tx;b.tx=null} // на шею не взобрался: второй раз не лезет
      if(b.trip){if(!(c.on&&c.on.id=='b'+s.b.indexOf(b)||!c.gnd&&!c.held&&Math.abs(c.x-b.x)<44&&c.y<b.y)){b.tx=b.gnd?cell(b.x+(b.stuck>.1?0:b.trip*8)):null;b.trip=0;b.stuck=0}else{b.stuck=(b.stuck||0)+DT;b.go=b.trip*85;b.dir=b.trip}}
      if(b.tx!=null){const q=b.tx-b.x;if(Math.abs(q)<.3){b.tx=null;b.stuck=0}else{b.stuck=(b.stuck||0)+DT; // таймера нет: упирается, пока не дойдёт или не позовут снова
        b.go=Math.sign(q)*Math.min(75,Math.abs(q)/DT);b.dir=Math.sign(q)}}}}
  if(R.box)s.b.forEach((e,n)=>{if(e.k!='ele')return;e.go=0;e.fear=0;if(e.held||e.att||e.fly){e.was=e.esc=e.pit=0;return}
    if(!e.gnd)return;if(e.on&&e.on.part=='climb'){e.bar=e.want=e.dir;e.was=0;return} // на шею не взобрался: второй раз не лезет
    if(e.calm>0){e.calm-=DT;return} // переводит дух на развороте
    if(e.esc){const j=pitAt(R,e.x+e.esc*36);if(j>=0&&s.w[j]>.05)return;e.was=e.esc;e.esc=0} // допивает и бежит через яму
    // слон боится мыши, но с обрыва и в воду не побежит. Полный и лицом к сухой яме он хозяин положения: подпускает мышь вдвое ближе. Если мышь у него на спине, мечется
    let v=0,wild=false,nr=1e9;const z=e.full&&!e.was&&pond(s,{...e,go:0})>=0?.5:1;
    for(const m of s.b)if(m.k=='mouse'&&!m.held){if(m.on&&m.on.id=='b'+n){v=e.dir;wild=true}else if(Math.abs(m.y-e.y)<30){const q=Math.abs(m.x-e.x);if(q<120*z&&q<nr){nr=q;e.fear=m.x<e.x?-1:1;if(q<84*z&&!wild)v=-e.fear}}}
    if(pitAt(R,e.x)>=0)e.pit=1;else if(e.pit){const v=e.was||e.dir||1;if(!e.full)e.pit=0;else if(pitAt(R,e.x-v*18)<0||wallAt(s,e.x+v*26,e.y-6)){e.pit=0;e.was=0;e.dir=-v;return}} // перешёл полным: разворачивается к яме
    if(!v)v=e.was||0; // испугался: бежит, пока не упрётся
    if(!e.fear||v&&v!=e.bar)e.bar=0;
    if(!v)return;
    const at=q=>gy(R,e.x,e.y,e.x+q),ok=v=>v!=e.bar&&!wallAt(s,e.x+v*26,at(v*26)-6)&&(solidAt(s,e.x+v*24,at(v*24)+4)||!!e.on)&&(pitAt(R,e.x)>=0||!deep(s,e.x+v*44))&&!bump(s,e,v);
    if(!wild&&e.was==-v){e.was=0;e.dir=v;e.calm=1.1;s.ev.push(['skid',e.x-v*34,e.y,-v]);return} // навстречу другая мышь: тормозит, разворачивается и только потом бежит назад
    if(!ok(v)&&wild)v=-v;e.dir=v;if(ok(v)){e.go=v*(wild?150:115);e.was=v}else{if(e.was){e.want=v;s.ev.push(['skid',e.x+v*34,e.y,v])}e.was=0}});}
// жираф сменил позу: дорога могла открыться. Слон, если мышь всё ещё позади, бежит дальше, бегемот снова идёт, куда звали
function again(s){for(const b of s.b){if(b.k=='hippo'&&b.want!=null&&b.tx==null&&!b.trip){b.tx=b.want;b.want=null;b.stuck=0}
  if(b.k=='ele'){b.bar=0;if(b.want&&!b.was&&s.b.some(m=>m.k=='mouse'&&Math.abs(m.y-b.y)<30&&(b.x-m.x)*b.want>0&&Math.abs(m.x-b.x)<200))b.was=b.want;b.want=0;
    if(!b.was)for(const m of s.b)if(m.k=='mouse'&&!m.held&&Math.abs(m.y-b.y)<30&&Math.abs(m.x-b.x)<120)b.was=m.x<b.x?1:-1}}} // дрожал, а дорогу открыли: уходит
function step(s,mv,call){
  const R=RM(s);s.t+=DT;s.ev=[];if(s.dead||s.win)return;eles(s);s.cd=Math.max(0,s.cd-DT);
  if(call>=0&&s.cd<=0){s.cd=.15;s.ev.push(['call',call]);
    if(call==0)s.e.forEach((e,i)=>wake.e(s,i));
    if(call==1&&!s.g.some(g=>g.to>=0))s.g.forEach((g,i)=>wake.g(s,i));
    if(call==2)s.k.forEach((k,i)=>wake.k(s,i));
    if(call==3)s.b.forEach((b,i)=>{if(b.k=='hippo'&&!b.cage){const c=s.b[0],up=c.on&&c.on.id=='b'+i;b.stuck=0;b.want=null;
      // верхом: один зов, и едет туда, куда смотрит чудик, пока не упрётся. Второй зов: стоп
      if(up&&b.trip){b.tx=cell(b.x+b.trip*8);b.trip=0}else if(up){b.trip=c.dir;b.tx=null}else{b.trip=0;b.tx=hipTo(c)}
      s.ev.push(['ans',3,i])}});if(call==3)s.b.forEach((b,i)=>{if(b.k=='dillo'&&!b.held&&!b.att&&!b.fly&&(!b.roll||b.set)){b.roll=true;b.set=0;s.ev.push(['ans',3,i])}});}
  // топот: земля «звенит» ещё 0.15 с, и считается даже тот, кто только что сошёл с края
  for(const b of s.b){b.air=b.gnd?0:b.air+DT;if(b.gnd){const c=b.on?null:s.b.find(c=>c!=b&&c.k=='crate'&&Math.abs(c.y-18-b.y)<2&&Math.abs(c.x-b.x)<9+b.w/2);const u=b.on&&b.on.id&&tops(s).find(t=>t.id==b.on.id);b.land=u?landAt(R,u.x,u.f):b.on?R.box&&b.on.g>=0&&!b.sl&&!b.slip?landAt(R,R.gir[b.on.g].x-R.gir[b.on.g].dir*BACK/2,R.gir[b.on.g].y):0:c?c.land:landAt(R,b.x,b.y,b.w)}b.hc=Math.max(0,b.hc-DT)}
  for(const [ei,e] of s.e.entries())if(e.t>0){const p=e.t;e.t-=DT;if(p>.58&&e.t<=.58)s.ev.push(['stomp']);
    if(e.t<=.58&&e.t>.43&&!e.up){const l=landAt(R,e.x,e.y);
      for(const b of s.b)if(l&&b.land==l&&!(b.k=='chud'&&b.on&&b.on.id&&s.b[+b.on.id.slice(1)].trip)&&!(b.ride>=0)&&b.k!='crate'&&b.k!='ele'&&!b.cage&&b.air<.1&&b.vy>=0&&!b.hc&&!b.fly&&!b.held&&!b.att){b.vy=b.k=='dillo'?-DHOP:-HOP;b.gnd=false;b.on=null;b.hc=.4}}}
  const bx=s.b.map(b=>b.x);
  s.g.forEach((g,i)=>{const d=R.gir[i];g.pa=g.a;if(g.to<0)return;g.p=Math.min(1,g.p+DT/(g.to?.35:.45));
    const e=g.p*g.p*(3-2*g.p);g.a=ANG[g.st]+(ANG[g.to]-ANG[g.st])*e;const h=headOf(d,g.a);
    for(const b of s.b)if(b.att&&b.att.g==i){const a=b.att;
      let X=a.x+(d.x-d.dir*16-a.x)*e,Y=d.y-Math.sin(e*3.14)*10;if(a.part=='head'){X=h[0]+a.off;Y=h[1]}
      b.vx=b.vy=0;if(hit(s,b,X,Y)){b.att=null;continue}b.x=X;b.y=Y; // упёрся в стену: голова едет дальше без него
      if(g.p>=1){b.att=null;b.gnd=true}}
    if(g.p>=1){g.st=g.to;g.to=-1;g.a=ANG[g.st];if(R.box)again(s);
      if(g.st==2)for(const b of s.b)if(!b.held&&Math.abs(b.x-d.x)<6+b.w/2&&b.y>d.y-L+1&&b.y-b.h<d.y){
        const q=(Math.atan2(d.y-b.y,d.dir*(b.x-d.x))>=g.pa-.02?-1:1)*d.dir*(6+b.w/2+.1);b.x=d.x+(hit(s,b,d.x+q,b.y)?-q:q)}}});
  const TR=trees(R),free=(o,vx=0,vy=0)=>{if(o.k){o.held=false;if(vy){o.fly=true;o.vx=vx;o.vy=vy;o.dir=Math.sign(vx)}}else{o.ph=5;o.vx=vx;o.vy=vy}},
    ref=h=>h<0?null:h<100?s.b[h]:s.k[h-100]; // груз: тело или другая коала (100+номер)
  s.w.forEach((v,j)=>{const d=s.wt[j]-v;if(d)s.w[j]=Math.abs(d)<DT/.45?s.wt[j]:v+Math.sign(d)*DT/.45});for(const b of s.b)if(b.dr>0)b.dr-=DT;
  s.k.forEach((k,i)=>{const d=k.at<0?undefined:treeOf(s,k.at);
    if(k.ph==9||!k.ph&&!low(k,d))return;k.t+=DT;
    if(low(k,d)){const l=landAt(R,d.x,d.y);if(s.e.some((e,j)=>e.t<=.58&&e.t>.43&&!e.up&&landAt(R,e.x,e.y)==l)){const b=ref(k.held);if(b)free(b);k.held=-1;const o=other(s,k,d.x,d.y);if(o>=0)k.at=o;k.ph=3;k.t=0;s.ev.push(['shake',k.x,k.y]);return}}
    if(k.ph==1){k.y=Math.min(d.y,d.y-d.h+k.t*KV);if(k.t*KV>=d.h){k.ph=2;k.t=0;let m=17;s.b.forEach((b,j)=>{let q=Math.abs(b.x-d.x);if(!b.held&&!b.att&&(b.k=='ele'?q<34&&(q/=2,1):b.k=='hippo'?q<26&&(q/=2,1):1)&&q<m&&Math.abs(b.y-d.y)<10){m=q;k.held=j}});
      s.k.forEach((o,j)=>{const q=Math.abs(o.x-d.x);if(o!=k&&(o.ph==4||o.ph==8)&&q<m&&Math.abs(o.y-d.y)<10){m=q;k.held=100+j}});
      const b=ref(k.held);if(b){if(b.k){b.held=true;b.roll=b.fly=b.gnd=false;b.on=null}else{b.ph=9;b.at=-1}s.ev.push(['grab'])}}}
    if(k.ph==2){const b=ref(k.held),e=Math.min(1,k.t*KV/d.h);k.y=d.y-d.h*e;if(b){b.x=d.x;b.y=k.y}
      if(e>=1){k.ph=0;k.held=-1;if(b){free(b,d.dir*210,-270);s.ev.push(['throw'])}}}
    if(k.ph==3){k.y=Math.min(d.y,k.y+300*DT);if(k.y>=d.y&&k.t>.35)k.ph=4}
    else if(k.ph==4){if(!floor(s,k.x,d.y)){k.ph=5;k.vx=k.vy=0;k.at=-1;return}
      const q=d.x-k.x,v=Math.sign(q)*Math.min(Math.abs(q),KRUN*DT);let y=d.y; // бежит, толкая ящик; если его не сдвинуть, перелезает
      for(const c of s.b)if(c.k=='crate'&&!c.held&&!c.att&&Math.abs(c.y-d.y)<2&&Math.abs(c.x-k.x-v)<16){
        const f=(c.x-k.x)*v>0,X=k.x+v+Math.sign(v)*16;if(f&&c.gnd&&!hit(s,c,X,c.y)){c.x=X;c.push=Math.sign(v)*KRUN}else y=d.y-18}
      k.x+=v;k.y=y;if(k.x==d.x){k.ph=2;k.t=0}}
    else if(k.ph==5){k.vy=Math.min(k.vy+G*DT,600);const X=k.x+k.vx*DT;let Y=k.y+k.vy*DT;if(wall(s,X,k.y))k.vx=0;else k.x=X;
      for(let j=0;j<s.g.length;j++){const o=R.gir[j],a=s.g[j].a,ux=o.dir*(k.x-o.x),uy=o.y-(Y-5),c=Math.cos(a),n=Math.sin(a),u=ux*c+uy*n; // зацепилась за шею или спину
        if(u>=0&&u<=L+8&&Math.abs(uy*c-ux*n)<11||k.vy>0&&ux<=0&&ux>=-BACK&&Math.abs(Y-o.y)<8){k.ph=6;k.g=j;k.u=ux<=0&&uy<12?ux:Math.min(L,u);return}}
      if(wall(s,k.x,Y)){if(k.vy>0){Y=Math.floor((Y+.01)/T)*T;k.ph=8}else Y=k.y;k.vy=0}k.y=Y;
      if(Y>RH(R)*T+20||wat(s).some(w=>k.x>w[0]*T&&k.x<(w[0]+w[2])*T&&Y>w[1]*T+12)){ // вода: вылезает у своего дерева
        s.ev.push([R.box?'ouch':'splash',k.x,Math.min(Y,RH(R)*T-10)]);const h=[i,...TR.keys()].find(j=>!s.k.some(q=>q!=k&&q.at==j));k.at=h;k.x=TR[h].x;k.y=TR[h].y;k.ph=2;k.t=0}}
    else if(k.ph==6){const o=R.gir[k.g],g=s.g[k.g];k.u=Math.min(L,k.u+130*DT); // лезет до макушки и сидит там, пока шея не ляжет вровень с землёй
      if(k.u>0){k.x=o.x+o.dir*k.u*Math.cos(g.a);k.y=o.y-k.u*Math.sin(g.a)}else{k.x=o.x+o.dir*k.u;k.y=o.y}
      if(g.st==0&&g.to<0){const j=other(s,k,k.x,o.y);if(j>=0){k.at=j;k.ph=4;k.y=o.y}}}
    else if(k.ph==8){if(!floor(s,k.x,k.y)){k.ph=5;k.vx=k.vy=0;return}const j=other(s,k,k.x,k.y);if(j>=0){k.at=j;k.ph=4}}});
  wild(s);const old=s.b.map(b=>[s.b[0].y,b.y]);
  for(const b of s.b){if(b.held||b.att||b.ride>=0){b.aim=0;continue}const wt=b.on&&b.on.id;
    if(b.k=='chud'&&(mv||b.gnd))b.aim=mv; // в воздухе хватает одного нажатия: летит туда, куда нажали последний раз
    if(b.k=='chud'&&!mv&&!b.gnd&&b.vy>0&&s.b.some(c=>c.k=='crate'&&c.gnd&&Math.abs(c.x-b.x)<7&&c.y-18>=b.y-1&&c.y-18-b.y<60))b.aim=0; // стрелку не держат: опускается на ящик, а не перелетает
    if(!b.fly)b.vx=b.k=='chud'?b.aim*WALK:b.k=='hippo'&&bump(s,b,Math.sign(b.go))?0:b.k=='hippo'||b.k=='mouse'||b.k=='ele'?b.go:b.roll?b.dir*ROLL:b.k=='crate'&&!b.gnd?b.vx:0;
    if(b.sl){const o=b.on&&b.on.part=='slope'?s.g[b.on.g]:null;if(b.on){b.sd2=-R.gir[b.on.g].dir;b.dir=b.sd2}
      if(o)b.sl=Math.min(400,b.sl+900*Math.sin(2*o.a)*DT);b.vx=b.sd2*b.sl}   // горка: чем выше начал, тем быстрее
    if(b.slip){b.climb-=500*DT;b.vx=b.slip*b.climb} // взбегает на шею и съезжает назад
    if(b.k=='chud'&&mv&&!b.fly&&!b.sl)b.dir=mv;
    if(b.k=='crate'&&b.gnd&&!b.on&&!(R.plate&&Math.abs(b.x-R.plate[0])<14))for(const v of [-1,1]){ // прижался к стене: отъезжает, чтобы за него можно было зайти. Под уступом, куда без ящика не допрыгнуть, остаётся ступенькой
      const w=hit(s,b,b.x+v*17,b.y),X=b.x-v*50*DT;const up=w?b.y-w.t:0;if(w&&!w.c&&!(up>HOP*HOP/2/G&&up<=HOP*HOP/2/G+18)&&!hit(s,b,X,b.y)&&!hit(s,b,b.x-v*17,b.y)&&hit(s,b,X-v*9,b.y+2)&&!s.b.some(c=>c!=b&&!c.held&&Math.abs(c.x-b.x)<19+c.w/2&&Math.abs(c.y-b.y)<20)){b.x=X;break}}
    if(b.roll&&b.gnd&&!b.on&&!b.sl&&brink(s,b)){b.roll=false;b.dir=-b.dir;b.vx=0;s.ev.push(['brake',b.x,b.y])}
    if(b.k=='dillo'&&b.gnd&&!b.on&&!b.fly){const j=pitAt(R,b.x); // на склоне клубок не раскрывается: яма сама задаёт сторону, он докатывается до середины дна и остаётся спиной туда, откуда скатился
      if(j<0)b.set=0;else{const w=R.water[j],m=(w[0]+w[2]/2)*T;
        if(!b.roll&&Math.abs(b.x-m)>w[2]*T/2-w[5]){b.roll=true;b.set=1;b.dir=b.x<m?1:-1;b.vx=b.dir*ROLL}
        else if(b.roll&&b.set&&(m-b.x)*b.dir<=1){b.roll=false;b.set=0;b.vx=0}}
      if(b.roll&&!b.set&&j>=0&&pitAt(R,b.x+b.vx*DT)<0){b.fly=true;b.vx=b.dir*140;b.vy=-170;b.gnd=false;s.ev.push(['whee',b.x,b.y])}} // выкатился наверх с разгона: подскакивает на краю
    const px=b.x,py=b.y;b.vy=Math.min(b.vy+G*DT,600);
    let nx=b.x+b.vx*DT;{const z=gy(R,b.x,b.y,nx),u=surf(R,nx,b.y);if(b.gnd&&!b.on&&!b.fly&&b.vy>=0){if(!hit(s,b,nx,z))b.y=z}else if(u!=null&&b.y>u&&b.y-u<6)b.y=u} // идёт по склону
    let q=hit(s,b,nx,b.y);
    if(q&&q.c&&b.k=='chud'&&!b.fly){const c=q.c,k=b.gnd?.55:1,cx=c.x+b.vx*DT*k;if(!hit(s,c,cx,c.y)){c.x=cx;c.push=b.vx*k}
      nx=b.x+b.vx*DT*k;q=hit(s,b,nx,b.y)}
    if(q&&b.k=='hippo'&&!q.c&&!b.fly&&b.y>q.t-1&&b.y-q.t<=(wetAt(s,b.x,b.y)?31:21)&&!hit(s,b,nx,q.t)){b.y=q.t;if(!b.gnd)b.vy=0;q=null} // подброшенный дотягивается до уступа
    if(q&&b.k!='crate'&&(b.gnd||b.air<.1)&&b.y-q.t<=3&&b.y>q.t&&!hit(s,b,nx,q.t)){b.y=q.t;q=null} // порожек в пару пикселей, например край ящика в яме
    if(q){if(b.x<(q.l+q.r)/2)nx=Math.min(b.x,q.l-b.w/2);else nx=Math.max(b.x,q.r+b.w/2);
      if(Math.abs(nx-b.x)>4)nx=b.x;b.vx=0;b.sl=0;if(b.roll){b.roll=false;b.dir=-b.dir;s.ev.push(['bonk'])}}
    b.x=nx;let ny=b.y+b.vy*DT,g=false,on=null;q=hit(s,b,b.x,ny);
    if(q&&b.vy>=0&&!q.c&&q.b<b.y-1&&q.t<b.y-6&&!hit(s,b,b.x,q.b+b.h+.1))ny=Math.max(ny,q.b+b.h+.1); // голова в потолке: выталкивает вниз, а не сквозь него
    else if(q){if(b.vy>=0){ny=Math.min(ny,Math.max(q.t,b.y-1));g=true}else ny=b.y;b.vy=0}
    // спина, шея-мостик и голова: платформы, на которые встают сверху
    s.g.forEach((o,i)=>{const d=R.gir[i],h=headOf(d,o.a),m=4;
      const was=b.on&&b.on.g==i&&b.on.part,pu=d.dir*(px-d.x);let u0=d.dir*(b.x-d.x);
      // шея встаёт или опускается: у основания она уже стена, сквозь неё не пройти ни с какой стороны
      if(o.to>=0&&(o.st==2||o.to==2)&&was!='slope'&&was!='climb'&&b.y>d.y-26&&ny-b.h<d.y&&(pu>0?u0<=0:u0>=0)){u0=pu>0?.1:-.1;b.x=d.x+d.dir*u0;b.vx=0}
      if(was=='slope'&&b.vy>=0){ // лежит на шее (b.r: расстояние от плеча) и едет вниз, даже если шея движется
        const c=Math.cos(o.a);b.r-=b.sl*DT/Math.max(c,.7);
        if(b.r>0&&o.st==2&&o.to<0){const q=d.dir*(6.1+b.w/2);b.x=d.x+(hit(s,b,d.x-q,py)?q:-q);b.sl=0;ny=py;b.vy=0;return} // шея встала вертикально: соскальзывает на спину
        if(b.r>0){const X=d.x+d.dir*b.r*c;if(hit(s,b,X,d.y-b.r*Math.sin(o.a))){b.sl=b.vx=0;ny=py;b.vy=0;return} // шея несёт в стену
          b.x=X;ny=d.y-b.r*Math.sin(o.a);b.vy=0;g=true;
          if(o.st==0&&o.to<0){b.sl=0;on={g:i,part:'neck'}}else on={g:i,part:'slope'};return}
        b.x=d.x+d.dir*b.r;ny=d.y;b.vy=0;g=true;on={g:i,part:'back'};b.sl=b.sl<60?0:Math.max(170,b.sl);return}
      if((was=='back'&&u0>0&&d.dir*(px-d.x)<=0||was=='climb')&&b.vy>=0){ // со спины шагнул на шею: немного взбегает и съезжает
        if(o.to>=0||u0<=0){if(u0>0)b.x=d.x-d.dir*.1;ny=d.y;b.vy=0;g=true;on={g:i,part:'back'};return}
        if(o.st==1&&R.box&&b.k=='dillo'&&b.roll&&b.dir==d.dir){const u=Math.min(u0,pu+84*DT);b.x=d.x+d.dir*u;
          if(u>=L*.71){b.y=ny=d.y-u;b.fly=true;b.vx=d.dir*180;b.vy=-230;g=false;on=null;s.ev.push(['whee',b.x,ny]);return}
          ny=d.y-u;b.vy=0;g=true;on={g:i,part:'climb'};return}
        if(o.st==1){if(!b.slip){b.slip=d.dir;b.climb=Math.max(40,Math.abs(b.vx));if(b.roll){b.roll=false;b.dir=-b.dir}}
          ny=d.y-u0;b.vy=0;g=true;on={g:i,part:'climb'};return}}
      const plat=(x0,x1,y,part)=>{const lo=Math.min(x0,x1)-m,hi=Math.max(x0,x1)+m;
        if(b.x>=lo&&b.x<=hi&&(b.vy>=0)&&py<=y+1.5&&ny>=y-.5){ny=y;b.vy=0;g=true;on={g:i,part}}};
      plat(d.x-d.dir*BACK,d.x,d.y,'back');
      if(o.to<0){if(o.st==0)plat(d.x,h[0],d.y,'neck');plat(h[0]-13,h[0]+13,h[1],'head')}
      // встретился с шеей сверху: сравниваем угол тела и угол шеи, поэтому ловит при любом её движении
      if((o.to>=0||o.st==1)&&b.vy>=-400&&!(on&&on.g==i&&on.part!='back')){
        const r=Math.hypot(u0,d.y-ny),was=Math.atan2(d.y-py,d.dir*(px-d.x)),now=Math.atan2(d.y-ny,u0);
        if(u0>0&&r>2&&r<L+8&&was>=o.pa-.02&&py<=d.y+.5&&now<o.a){b.r=r;b.x=d.x+d.dir*r*Math.cos(o.a);ny=d.y-r*Math.sin(o.a);
          b.sl=Math.max(40,b.vy*.5);b.vy=0;b.fly=false;g=true;on={g:i,part:'slope'};
          if(b.k=='dillo')b.roll=true;s.ev.push(['slide',b.x,ny])}}});
    // бегемот плавает: спина вровень с берегом, если вода на клетку ниже
    if(b.k=='hippo'){const w=wetAt(s,b.x,b.y+30);if(w&&ny>=w[1]*T+10&&b.vy>=0){ny=w[1]*T+10;b.vy=0;g=true}if(Math.abs(b.x-px)>.2)b.stuck=0}
    b.air=b.gnd?0:(b.air||0)+DT;
    if((b.k!='hippo'||b.fly||b.on)&&b.vy>=0&&!(on&&on.g>=0))for(const t of tops(s))if((!g||Math.abs(ny-t.y)<1.5&&Math.abs(b.x-t.x)<t.w-4)&&t.id!='b'+s.b.indexOf(b)&&!(t.k=='dillo'&&b.k=='chud')&&!s.b[+t.id.slice(1)].held&&!(s.b[+t.id.slice(1)].on?.id=='b'+s.b.indexOf(b))&&Math.abs(b.x-t.x)<t.w+4&&(wt==t.id&&Math.abs(py-t.y)<34||py<=t.y+(b.k=='chud'&&b.air<.12?8:1.5)&&ny>=t.y-.5)&&!hit(s,b,b.x,Math.min(t.y,ny))&&!hit(s,b,b.x,t.y-.01)){ny=t.y;b.vy=0;b.sl=0;g=true;on={g:-1,part:'top',id:t.id}}
    if(b.sl&&!on){b.fly=true;b.vx=b.sd2*b.sl;b.sl=0;s.ev.push(['whee',b.x,ny])} // слетел с крупа, скорость сохранилась
    if(g&&b.fly&&b.vy==0){if(b.k=='ele'){const e=s.e[s.b.filter(q=>q.k=='ele').indexOf(b)];if(e&&e.t<=0)e.t=.6} // упал с высоты: топает поневоле
      b.fly=false;b.vx=0;s.ev.push(['land'])}
    if(b.k=='crate'&&b.gnd&&!g)b.vx=Math.sign(b.push)*110; // падает по инерции и не прилипает к уступу
    b.y=ny;b.gnd=g;b.on=on;if(!on||on.part!='climb')b.slip=0;
    for(const w of [...wat(s),[-9,RH(R)+2,299,99]])if((b.k!='hippo'||w[6])&&!(b.k=='crate'&&b.gnd)&&b.x>w[0]*T&&b.x<(w[0]+w[2])*T&&b.y>w[1]*T+(b.k=='crate'?24:12)&&b.y<(w[1]+w[3])*T+20){s.ev.push([w[6]?'ouch':'splash',b.x,w[1]*T]);
      if(b.k=='chud')s.dead=true;else{const j=pitAt(R,b.sx);b.x=b.sx;b.y=b.sy;if(j>=0&&s.w[j]>.05){const w=R.water[j],l=w[0]*T-12,q=(w[0]+w[2])*T+12;b.x=b.sx-l<q-b.sx?l:q;b.y=(w[1]-1)*T} // его место под водой: на ближайший берег
        b.dir=b.sd;b.vx=b.vy=0;b.roll=b.fly=false}}}
  // кого везут на спине
  if(R.box){const t=tops(s);for(const b of s.b)if(b.on&&b.on.id){const u=t.find(q=>q.id==b.on.id),n=+b.on.id.slice(1),d=s.b[n].x-bx[n];if(u){if(d&&Math.abs(d)<15&&!hit(s,b,b.x+d,u.y))b.x+=d;if(!hit(s,b,b.x,u.y))b.y=u.y}}}
  ride(s,mv,old);
  // колючки: чудику больно, броненосец в панцире
  {const c=s.b[0];if(c.ride<0&&!c.held&&!s.dead)for(const t of R.thorn||[])if(c.x+4>t[0]*T&&c.x-4<(t[0]+t[2])*T&&c.y>t[1]*T-9&&c.y<t[1]*T+6){s.dead=true;s.ev.push(['ouch',c.x,t[1]*T])}}
  if(R.gate){const p=s.b.some(b=>b.gnd&&Math.abs(b.x-R.plate[0])<14&&Math.abs(b.y-R.plate[1])<4);
    const gx=R.gate[0]*T,busy=s.b.some(b=>b.x+b.w/2>gx&&b.x-b.w/2<gx+T&&b.y>R.gate[1]*T&&b.y-b.h<(R.gate[1]+R.gate[2])*T);
    s.hold=p?.5:Math.max(0,s.hold-DT);const o=p||s.open&&(busy||s.hold>0); // ворота закрываются не сразу, а за полсекунды
    if(o!=s.open)s.ev.push([o?'open':'shut']);s.open=o}
  look(s);const c=s.b[0];if(!c.held&&c.gnd&&Math.abs(c.x-R.exit[0])<14&&Math.abs(c.y-R.exit[1])<30){s.win=true;s.ev.push(['win'])}}
const clone=s=>({...s,ev:[],w:[...s.w],wt:[...s.wt],b:s.b.map(b=>({...b})),g:s.g.map(b=>({...b})),k:s.k.map(b=>({...b})),e:s.e.map(b=>({...b}))});
// Комнаты больше экрана: W и H в клетках
const BIG=[
{name:'Паром',box:1,W:52,H:18,chud:[60,200],solid:[[0,14,52,4],[0,10,12,1],[38,11,14,1]],thorn:[[17,14,16]],mouse:[[190,280,1],[806,280,-1]],ele:[{x:272,y:280}],exit:[980,220]},
{name:'Издалека',box:1,W:56,H:18,chud:[60,280],solid:[[0,14,37,4],[39,14,17,4],[25,8,6,1]],water:[[37,17,2,1,0,0,1]],hill:[[8,10,13,4,110,0]],ele:[{x:634,y:280}],mouse:[[725,280,-1]],dillo:[[980,280,-1]],exit:[570,160]},
{name:'Дыра',box:1,W:44,H:36,chud:[24,280],solid:[[0,14,20,2],[24,14,20,2],[0,32,44,4],[34,30,10,2]],mouse:[[95,280,1]],ele:[{x:195,y:280}],hip:[[350,280,1,1]],koa:[{x:290,y:280,h:60,dir:1}],exit:[820,600]},
{name:'Подвал',box:1,W:52,H:36,chud:[250,280],solid:[[0,14,8,2],[11,14,21,2],[36,14,16,2],[0,32,52,4],[28,26,4,1]],hill:[[5,28,19,4,110,0]],mouse:[[330,280,1],[738,640,-1]],ele:[{x:440,y:280}],hip:[[570,280,1,1]],koa:[{x:510,y:280,h:60,dir:1}],exit:[600,520]}];
root.ZOO={HARD,BIG,RW,RH,hillAt,hillY,RM,surf,pitAt,treeOf,wat,hipTo,BOX,HIP,EH,MAP,DRAFTS,hit,ROLL,trees,low,LOW,KV,pond,landAt,clone,T,DT,L,BACK,ROOMS,make,step,headOf};
})(typeof window=='undefined'?globalThis:window);
