/* ---------- свободный режим ---------- */
const NAMES={inf:'Пехота',runner:'Бегун',shield:'Щитовик',sniper:'Снайпер',bomber:'Подрывник',medic:'Санитар',grenadier:'Гренадёр',gunner:'Пулемётчик',ninja:'Ниндзя',engineer:'Инженер',splitter:'Гармошка',tank:'Танк',general:'Генерал',heli:'Вертолёт',shredder:'Шредер'};
const REG=['inf','runner','shield','sniper','bomber','medic','grenadier','gunner','ninja','engineer','splitter'];
const FREE_DEF={types:REG.slice(),bosses:BOSSES.slice(),bossRate:1,weapons:[0,1,2,3,4],wl:2,up:1,max:80,rate:2,inf:0,god:0,elite:1,cards:1};
let FC=Object.assign({},FREE_DEF,save.free||{});
function saveFree(){save.free=FC;store();}
$('fwx').value=FC.wx||'rand';
$('fwx').onchange=function(){FC.wx=this.value;saveFree();};
let lastWx='clear',wxG=null,wxT=0;
function nextWx(list){return lastWx=pick(list.filter(x=>x!==lastWx));}
function freeType(){
  const t=G.free.types;let tot=0;
  const w=t.map(k=>{const c=FOES[k].cost,x=c<=1?3:c===2?2:c===3?1.2:.8;tot+=x;return x;});
  let r=Math.random()*tot;for(let i=0;i<t.length;i++){r-=w[i];if(r<=0)return t[i];}
  return t[0];
}
function setupFree(){
  const c=G.free;
  const ws=c.weapons.length?c.weapons:[0];
  P.own=[1,0,0,0,0];P.lvl=[0,0,0,0,0];P.nades=6;
  ws.forEach(i=>{P.own[i]=1;P.lvl[i]=c.wl|0;});
  let n=[0,8,20,40][c.up|0]||0,tries=0;
  while(n>0&&tries<800){tries++;const cd=pick(CARDS);if((G.cards[cd[0]]||0)<cd[4]){takeCard(cd);n--;}}
  for(let i=0;i<5;i++){P.ammo[i]=P.own[i]?magSize(i):0;P.res[i]=i===0?Infinity:(P.own[i]?WEAP[i].max:0);}
  P.w=ws[0];P.hp=S.maxhp;
  G.wave=5;G.bossT=[0,45,30,15][c.bossRate|0]||0;G.spawnAcc=Math.min(c.max*.3,24);
  spawnBarrels();drawSlots();setState('play');
  banner('Свободный бой<br><small>Держитесь как можно дольше</small>');snd('wave');
}
function freeStep(dt){
  const c=G.free;
  G.wave=Math.min(14,5+(G.time/90|0));
  const wx=c.wx||'rand';
  if(wxG!==G||(wx==='rand'&&(wxT-=dt)<=0)){wxG=G;wxT=60;setEvent(wx==='rand'?nextWx(['clear','fog','night']):wx);}
  if(c.types.length){
    const rate=[0,1.5,3,6,12][c.rate|0]||3;
    G.spawnAcc=Math.min(G.spawnAcc+dt*rate,8);
    while(G.spawnAcc>=1){G.spawnAcc-=1;if(enemies.length<c.max)spawn(freeType());}
  }
  if(c.bosses.length&&(c.bossRate>0||!c.types.length)){
    G.bossT-=dt;
    if(G.bossT<=0){G.bossT=[0,120,60,30][c.bossRate|0]||40;if(!enemies.some(e=>e.f.boss))spawn(pick(c.bosses));}
  }
  G.barT-=dt;if(G.barT<=0){G.barT=45;spawnBarrels();}
  if(G.cardPend){G.cardPend=false;showCards();}
}
function magSize(i){return Math.round(WEAP[i].mag*S.clip*(1+P.lvl[i]*.15));}

function nextWave(){
  G.wave++; const w=G.wave;
  spawnBarrels(); const nl=unlockLocs(w-1); save.mw=Math.max(save.mw|0,w); checkAchs();
  const D=DIFF[G.diff];
  let budget=Math.round((12+w*6)*D.n);
  const FRESH={2:'runner',3:'shield',4:'sniper',6:'grenadier',7:'bomber',8:'ninja',9:'medic',11:'gunner',12:'splitter',13:'engineer'};
  const types=['inf'];
  for(const k in FRESH)if(w>=+k)types.push(FRESH[k]);
  const q=[]; const fresh=FRESH[w];
  if(fresh){q.push(fresh,fresh);budget-=FOES[fresh].cost*2;}
  while(budget>0){let t=Math.random()<.25?'inf':pick(types); if(FOES[t].cost>budget)t='inf'; q.push(t); budget-=FOES[t].cost;}
  if(w%5===0){q.length=Math.ceil(q.length*.45); q.splice(2,0,BOSSES[(w/5-1)%4]);}
  if(w===LAST)q.splice(6,0,'tank');
  G.queue=q; G.spawnT=1.5; G.clearT=0;
  let ev=null; if(w>=2)ev=nextWx(['clear','fog','night','supply']);
  setEvent(ev);
  const names={fog:'Туман!',night:'Ночной бой!',supply:'Сброс припасов!'};
  banner(`Волна ${w}${w>LAST?' ∞':''}`+(w%5===0?' — БОСС':'')+(ev?'<br><small>'+names[ev]+'</small>':'')+(nl?'<br><small>🗺 Открыта локация: '+nl+'</small>':''));
  snd('wave'); setState('play'); writeRun();
}
let vis=0; /* радиус обзора в непогоду, 0 — ясно */
function setEvent(ev){
  vis=ev==='fog'?7:ev==='night'?10:0;
  tint=ev==='night'?0x8d9bc8:0xffffff;
  hemi.intensity=ev==='night'?.35:.66; sun.intensity=ev==='night'?.25:.45; hemi.color.set(ev==='night'?0x8899ff:0xfff6e0);
  const bg=ev==='night'?0x1c2136:ev==='fog'?0xcfc8b8:LOC.sky;
  scene.background.set(bg); scene.fog.color.set(bg); scene.fog.near=ev==='fog'?20:60; scene.fog.far=ev==='fog'?36:100;
  if(P)P.s.material.color.set(tint);
  if(ev==='supply')for(let i=0;i<4;i++){
    let x,z; do{x=rnd(-16,16);z=rnd(-11,11);}while(blocked[cell(x,z)]);
    drop(i<2?'ammo':i===2?'med':'nade',x,z,10+i);
  }
}
let bannerT=0;
function banner(h){$('banner').innerHTML=h;bannerT=2.4;}

function spawn(type,x,z){
  const f=FOES[type];
  if(x===undefined&&G.free){
    let k=0;do{if(Math.random()<.5){x=rnd(-HW+1,HW-1);z=(Math.random()<.5?-1:1)*(HD-1);}else{x=(Math.random()<.5?-1:1)*(HW-1);z=rnd(-HD+1,HD-1);}k++;}while(k<8&&Math.hypot(x-P.x,z-P.z)<12);
  }else if(x===undefined){
    const pts=[[-20.5,0],[20.5,0],[0,-14.5],[0,14.5],[-16,-14],[16,-14],[-16,14],[16,14],[-20,5],[20,-5]];
    const far=pts.filter(p=>Math.hypot(p[0]-P.x,p[1]-P.z)>13);
    [x,z]=pick(far.length?far:pts); x+=rnd(-.8,.8); z+=rnd(-.8,.8);
  }
  const elite=!f.boss&&G&&P&&type!=='mini'&&type!=='turret'&&(G.free?G.free.elite&&Math.random()<.07:G.wave>=7&&Math.random()<Math.min(.22,(G.wave-6)*.02));
  const hpk=DIFF[G.diff].hp*(f.boss?1+Math.max(0,G.wave-LAST)*.12:1+(G.wave-1)*.08)*(elite?2.2:1);
  const e=Object.assign(actor(ART[type],f.h,f.w,f.r*1.1),{type,f,x,z,r:f.r,hp:f.hp*hpk,max:f.hp*hpk,cd:rnd(1,2),face:Math.atan2(P.z-z,P.x-x),
    off:rnd(-1.2,1.2),flash:0,walk:rnd(0,6),slow:0,burn:0,stuck:0,px:x,pz:z,checkT:0,cover:0,aim:0,fuse:0,t:0,dead:false,line:null,elite,born:0,kx:0,kz:0,wp:rnd(0,6),seenV:false,seenT:0,atk:0});
  if(elite){e.s.scale.multiplyScalar(1.25);e.r*=1.15;e.bs=[e.s.scale.x,e.s.scale.y];}
  if(!f.fly)collide(e,e.r); enemies.push(e);
  puff(x,1,z,'#f4ead2',G.free?3:10,3,.25);
  if(f.boss)banner(f.boss+'!');
  return e;
}

