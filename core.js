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

