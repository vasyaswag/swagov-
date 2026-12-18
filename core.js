"use strict";
if(!window.THREE){document.body.innerHTML='<p style="color:#fff;padding:30px;font-size:20px">Не удалось загрузить 3D-библиотеку. Проверьте интернет и перезагрузите страницу.</p>';throw new Error('no three');}
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>v<a?a:v>b?b:v, pick=a=>a[Math.random()*a.length|0];
const HW=22, HD=16;
const isTouch=matchMedia('(pointer:coarse)').matches;
if(isTouch)document.body.classList.add('touch');

/* ---------- сохранение ---------- */
const save={best:0,sfx:70,mus:40,shake:70,q:1,diff:1};
const DIFF=[{hp:.9,dmg:.85,n:.85,spd:1,score:1},{hp:1.2,dmg:1.2,n:1.15,spd:1.08,score:1.5},{hp:1.55,dmg:1.6,n:1.4,spd:1.16,score:2.5}];
const LAST=20, BOSSES=['tank','general','heli','shredder'];
try{Object.assign(save,JSON.parse(localStorage.getItem('paperfront')||'{}'));}catch(e){}
function store(){try{localStorage.setItem('paperfront',JSON.stringify(save));}catch(e){}}


/* ---------- достижения: открывают кожу, головные уборы и одежду в редакторе персонажа ---------- */
const ACH=[
  {id:'first',n:'Новобранец',d:'Победите первого врага',t:s=>(s.tk|0)>=1},
  {id:'k100',n:'Сотня',d:'Победите 100 врагов за всё время',t:s=>(s.tk|0)>=100},
  {id:'k500',n:'Мясорубка',d:'Победите 500 врагов за всё время',t:s=>(s.tk|0)>=500},
  {id:'w5',n:'Закалённый',d:'Дойдите до 5 волны кампании',t:s=>(s.mw|0)>=5},
  {id:'w10',n:'Ветеран',d:'Дойдите до 10 волны кампании',t:s=>(s.mw|0)>=10},
  {id:'w15',n:'Герой фронта',d:'Дойдите до 15 волны кампании',t:s=>(s.mw|0)>=15},
  {id:'win',n:'Победитель',d:'Пройдите все 20 волн кампании',t:s=>!!s.win},
  {id:'streak',n:'Серийный',d:'Серия из 10 убийств подряд',t:s=>(s.bs|0)>=10},
  {id:'free5',n:'Стойкий',d:'Продержитесь 5 минут в свободном режиме',t:s=>(s.ft|0)>=300},
  {id:'trip',n:'Путешественник',d:'Откройте все локации',t:s=>(s.locMax|0)>=3}
];
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),3600);}
function checkAchs(){
  save.ach=save.ach||{}; const got=[];
  ACH.forEach(a=>{if(!save.ach[a.id]&&a.t(save)){save.ach[a.id]=1;got.push(a);}});
  if(got.length){store();got.forEach((a,i)=>setTimeout(()=>toast('🏅 '+a.n+' · новое в «Персонаже»'),i*1300));}
  return got;
}
/* итоги забега: накопление статистики и проверка достижений */
function runStats(win){
  save.tk=(save.tk|0)+(G.kills|0);
  if((G.best|0)>(save.bs|0))save.bs=G.best|0;
  if(G.free){if(G.time>(save.ft|0))save.ft=Math.floor(G.time);}
  else{if(G.wave>(save.mw|0))save.mw=G.wave;if(win)save.win=1;}
  store(); checkAchs();
}
