/* ---------- интерфейс ---------- */
const SCREENS=['menu','how','settings','fsetup','chars','pause','pick','shop','end'];
const mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
/* пелена погоды: круг обзора вокруг героя, двигается только transform */
const haze=document.createElement('div'),hazeV=new THREE.Vector3();
haze.style.cssText='position:fixed;left:0;top:0;width:300vmax;height:300vmax;pointer-events:none;will-change:transform;transition:transform .08s linear';
haze.hidden=true;$('gl').after(haze);
let hazeKey='';
function drawWeather(){
  haze.hidden=!vis;if(!vis)return;
  const w=innerWidth,h=innerHeight,px=x=>{hazeV.set(x,1,P.z).project(camera);return [(hazeV.x+1)*w/2,(1-hazeV.y)*h/2];};
  const a=px(P.x),r=Math.round(Math.abs(px(P.x+vis)[0]-a[0])/10)*10,c=vis<9?'215,208,192':'10,14,34',key=r+c;
  if(key!==hazeKey){hazeKey=key;haze.style.background=`radial-gradient(circle,rgba(${c},0) ${r*.6}px,rgba(${c},.55) ${r}px,rgba(${c},.94) ${r*1.7}px)`;}
  const half=Math.max(w,h)*1.5;haze.style.transform=`translate3d(${a[0]-half}px,${a[1]-half}px,0)`;
}
function setState(s){
  state=s;
  if(s==='menu'||s==='end')haze.hidden=true;
  SCREENS.forEach(id=>$(id).hidden=id!==s);
  $('hud').hidden=!(s==='play'||s==='pause');
  $('touch').hidden=!(isTouch&&s==='play');
  releaseInput();
  if(s==='menu'){const d=readRun();$('bcont').hidden=!d;if(d)$('bconts').textContent='Волна '+d.wave;$('best').textContent=(save.best?'Рекорд кампании: '+save.best:'')+(save.best&&save.bestFree?'  ·  ':'')+(save.bestFree?'Свободный: '+save.bestFree:'');}
  if(s==='pause'&&G)$('pnote').hidden=!!G.free;
}
function releaseInput(){
  for(const k in keys)delete keys[k];
  mouse.down=false;stick.mx=stick.my=stick.ax=stick.ay=0;
  moveId=aimId=null;$('sl').hidden=$('sr').hidden=true;
}
function drawSlots(){
  $('slots').innerHTML=WEAP.map((w,i)=>`<div class="slot${i===P.w?' on':''}${P.own[i]?'':' no'}">${i+1} ${w.ic}<br>${w.name}${P.lvl[i]?' +'+P.lvl[i]:''}</div>`).join('');
}
const arrows=[];
/* HUD трогает DOM только когда значение изменилось */
function hudText(id,v){const el=$(id);if(el._v!==v){el._v=v;el.textContent=v;}}
function hudHtml(id,v){const el=$(id);if(el._v!==v){el._v=v;el.innerHTML=v;}}
function hudStyle(el,k,v){const c=el._s||(el._s={});if(c[k]!==v){c[k]=v;el.style[k]=v;}}
const v3=new THREE.Vector3();
function project(x,y,z){v3.set(x,y,z).project(camera);return [(v3.x+1)/2*innerWidth,(1-v3.y)/2*innerHeight,v3.z];}
function hud(dt){
  hudText('hpt',`❤ ${Math.ceil(P.hp)} / ${S.maxhp}   💣 ${P.nades}   💨 ${P.dash>0?P.dash.toFixed(1):'готов'}`);
  hudStyle($('hpb'),'width',(P.hp/S.maxhp*100).toFixed(1)+'%');
  hudText('cash',G.free?`☠ ${G.kills}   Очки: ${G.score}`:`💰 ${G.coins}   Очки: ${G.score}`);
  hudText('streak',G.streak>1?`Серия ${G.streak} · ×${Math.min(4,1+Math.floor(G.streak/5)*.5)}`:'');
  hudText('tc',G.free?`Свободный бой · ${mmss(G.time)} · врагов ${enemies.length}`:`Волна ${G.wave}${G.wave>LAST?' ∞':'/'+LAST} · врагов ${enemies.length+G.queue.length}`);
  const i=P.w;
  hudHtml('ammo',`${WEAP[i].name}<br><b>${P.rel>0?'…':P.ammo[i]}</b> / ${i?P.res[i]:'∞'}${P.rel>0?'<br>перезарядка':''}`);
  const boss=enemies.find(e=>e.f.boss);
  $('boss').hidden=!boss;
  if(boss){hudText('bossname',boss.f.boss);hudStyle($('bossb'),'width',Math.max(0,boss.hp/boss.max*100).toFixed(1)+'%');}
  G.hurt=Math.max(0,G.hurt-dt*2.5);
  hudStyle($('vig'),'opacity',Math.max(G.hurt,P.hp<S.maxhp*.25?.32+.18*Math.sin(G.time*6):0).toFixed(2));
  bannerT-=dt;hudStyle($('banner'),'opacity',clamp(bannerT*2,0,1).toFixed(2));
  let hint='';
  if(G.wave===1&&G.time<18)hint=G.time<6?(isTouch?'Левый палец — ходить':'WASD — ходить'):G.time<12?(isTouch?'Правый палец — целиться и стрелять':'Мышь — целиться, ЛКМ — стрелять, R — перезарядка'):(isTouch?'💨 — рывок, 💣 — граната':'Пробел — рывок, G — граната');
  $('hint').hidden=!hint;hudText('hint',hint);
  for(let k=numList.length-1;k>=0;k--){
    const n=numList[k];n.t-=dt;n.y+=dt*1.5;
    if(n.t<=0){n.el.remove();numList.splice(k,1);continue;}
    const p=project(n.x,n.y,n.z);n.el.style.transform=`translate(${p[0]}px,${p[1]}px) translate(-50%,-50%)`;n.el.style.opacity=Math.min(1,n.t*3);
  }
  let a=0;
  for(const e of enemies){
    const p=project(e.x,1,e.z);
    if(p[0]>=0&&p[0]<=innerWidth&&p[1]>=0&&p[1]<=innerHeight)continue;
    if(a>=10)break;
    if(!arrows[a]){const el=document.createElement('div');el.className='arr';$('arrows').appendChild(el);arrows.push(el);}
    const ang=Math.atan2(e.z-P.z,e.x-P.x),cx=innerWidth/2,cy=innerHeight/2,c=Math.cos(ang),s=Math.sin(ang);
    const t=Math.min((cx-22)/Math.abs(c||1e-6),(cy-22)/Math.abs(s||1e-6));
    arrows[a].hidden=false;arrows[a].style.transform=`translate(${cx+c*t}px,${cy+s*t}px) rotate(${ang}rad)`;a++;
  }
  for(;a<arrows.length;a++)arrows[a].hidden=true;
  mapT-=dt;if(mapT<=0){mapT=1/15;drawMap();}
}
/* миникарте хватает 15 кадров в секунду */
let mapT=0,mapG=null;
/* формы значков миникарты: c круг — пехота, t треугольник — быстрые, d ромб — стрелки, q квадрат — броня/поддержка, s звезда — босс */
const MK={runner:'t',ninja:'t',bomber:'t',sniper:'d',grenadier:'d',gunner:'d',shield:'q',splitter:'q',engineer:'q',turret:'q'};
function mark(g,k,x,z,r,c){
  g.fillStyle=c;g.beginPath();
  if(k==='t'){g.moveTo(x,z-r*1.2);g.lineTo(x+r*1.1,z+r*.9);g.lineTo(x-r*1.1,z+r*.9);}
  else if(k==='d'){g.moveTo(x,z-r*1.3);g.lineTo(x+r*1.1,z);g.lineTo(x,z+r*1.3);g.lineTo(x-r*1.1,z);}
  else if(k==='q'){g.rect(x-r*.9,z-r*.9,r*1.8,r*1.8);}
  else if(k==='s'){for(let i=0;i<10;i++){const q=-Math.PI/2+i*Math.PI/5,u=i%2?r*.5:r;if(i)g.lineTo(x+Math.cos(q)*u,z+Math.sin(q)*u);else g.moveTo(x+Math.cos(q)*u,z+Math.sin(q)*u);}}
  else g.arc(x,z,r,0,7);
  g.closePath();g.fill();g.strokeStyle='#2e2619';g.lineWidth=1;g.stroke();
}
function drawMap(){
  const g=mapG||(mapG=$('map').getContext('2d')),mx=x=>(x+HW)*4,mz=z=>(z+HD)*4;
  g.clearRect(0,0,176,128);
  drawWeather();
  const see=o=>!vis||Math.hypot(o.x-P.x,o.z-P.z)<vis;
  const dot=(x,z,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(mx(x),mz(z),r,0,7);g.fill();};
  for(const o of obstacles){if(o.barrel){mark(g,'c',mx(o.x),mz(o.z),3.6,'#e07b1a');continue;}g.fillStyle='#8a6a48';g.fillRect(mx(o.x-o.hw),mz(o.z-o.hd),o.hw*8,o.hd*8);}
  for(const d of drops){if(d.type==='coin'||!see(d))continue;const x=mx(d.x),z=mz(d.z);
    if(d.type==='med'){g.fillStyle='#fff';g.fillRect(x-5,z-5,10,10);g.fillStyle='#1f8a3b';g.fillRect(x-1.5,z-4,3,8);g.fillRect(x-4,z-1.5,8,3);}
    else{g.fillStyle='#ffc928';g.fillRect(x-3,z-3,6,6);}}
  for(const e of enemies){if(!e.f.boss&&!see(e))continue;mark(g,e.f.boss?'s':(MK[e.type]||'c'),mx(e.x),mz(e.z),e.f.boss?7:3.6,'#b01010');if(e.f.boss){g.strokeStyle='#ffc928';g.lineWidth=2;g.stroke();}}
  if(vis){g.fillStyle='rgba(215,208,192,.75)';g.beginPath();g.rect(0,0,176,128);g.arc(mx(P.x),mz(P.z),vis*4,0,7,true);g.fill();}
  {const x=mx(P.x),z=mz(P.z),c=Math.cos(P.ang),s=Math.sin(P.ang);g.fillStyle='#1d5c4a';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(x+c*8,z+s*8);g.lineTo(x-c*5-s*5,z-s*5+c*5);g.lineTo(x-c*2,z-s*2);g.lineTo(x-c*5+s*5,z-s*5-c*5);g.closePath();g.stroke();g.fill();}
}
let lock=0;
function showCards(){
  const pool=CARDS.filter(c=>(G.cards[c[0]]||0)<c[4]),three=[];
  while(three.length<3&&pool.length)three.push(pool.splice(Math.random()*pool.length|0,1)[0]);
  if(!three.length){if(G.free)setState('play');else showShop();return;}
  $('cards').innerHTML='';
  three.forEach(c=>{
    const b=document.createElement('button');b.className='card';
    b.innerHTML=`<b>${c[1]}</b><strong>${c[2]}</strong>${c[3]}<br><small>уровень ${(G.cards[c[0]]||0)+1}/${c[4]}</small>`;
    b.onclick=()=>{if(performance.now()<lock)return;takeCard(c);snd('pick');if(G.free)setState('play');else showShop();};
    $('cards').appendChild(b);
  });
  lock=performance.now()+600;setState('pick');
}
function takeCard(c){G.cards[c[0]]=(G.cards[c[0]]||0)+1;c[5](S);}
function goods(){
  const list=[];
  for(let i=0;i<5;i++){
    const w=WEAP[i];
    if(!P.own[i])list.push({n:w.ic+' '+w.name,d:['','Очереди, высокий темп','8 дробин вблизи','Пробивает насквозь','Поджигает и проходит щиты'][i],p:w.price,f:()=>{P.own[i]=1;P.ammo[i]=magSize(i);P.res[i]=w.max;P.w=i;P.rel=0;}});
    else if(P.lvl[i]<5)list.push({n:w.ic+' '+w.name+' → ур. '+(P.lvl[i]+1),d:'+25% урона, +15% магазин',p:110+P.lvl[i]*90,f:()=>{P.lvl[i]++;}});
  }
  const need=[1,2,3,4].some(i=>P.own[i]&&P.res[i]<WEAP[i].max);
  list.push({n:'📦 Патроны',d:'Полный запас всему оружию',p:40,off:!need,f:()=>{for(let i=1;i<5;i++)if(P.own[i])P.res[i]=WEAP[i].max;}});
  list.push({n:'❤️ Аптечка',d:'+50 здоровья',p:45,off:P.hp>=S.maxhp,f:()=>{P.hp=Math.min(S.maxhp,P.hp+50);}});
  list.push({n:'💣 Граната',d:'Сейчас: '+P.nades+' из 8',p:35,off:P.nades>=8,f:()=>{P.nades++;}});
  return list;
}
function showShop(){
  $('goods').innerHTML='';
  goods().forEach(g=>{
    const el=document.createElement('div');el.className='good';
    el.innerHTML=`<div><strong>${g.n}</strong><br>${g.d}</div>`;
    const b=document.createElement('button');b.className='btn';b.textContent=g.off?'Полный запас':'Купить · '+g.p+' 💰';b.disabled=g.off||G.coins<g.p;
    b.onclick=()=>{if(performance.now()<lock||G.coins<g.p)return;G.coins-=g.p;g.f();snd('coin');drawSlots();showShop();};
    el.appendChild(b);$('goods').appendChild(el);
  });
  $('money').textContent='· '+G.coins+' 💰';
  if(state!=='shop'){lock=performance.now()+350;setState('shop');}
}
function finish(win){
  const fr=!!G.free;
  if(fr){if(G.score>(save.bestFree||0)){save.bestFree=G.score;store();}}
  else if(G.score>save.best){save.best=G.score;store();}
  runStats(win);
  $('endt').textContent=fr?'Бой окончен':win?'Победа!':'Боец смят';
  const rows=fr?[['Время боя',mmss(G.time)],['Убито врагов',G.kills],['Очки',G.score],['Рекорд режима',save.bestFree||0],['Лучшая серия',G.best],['Урон',Math.round(G.dmgDone)]]
    :[['Волна',G.wave],['Очки',G.score],['Рекорд',save.best],['Убито врагов',G.kills],['Лучшая серия',G.best],['Урон',Math.round(G.dmgDone)],['Время боя',mmss(G.time)]];
  $('stats').innerHTML=rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('');
  $('bend').hidden=fr||!win;$('bfree').hidden=!fr;
  const d=readRun();$('bretry').hidden=fr||win||!d;if(d)$('bretry').textContent='Повторить с волны '+d.wave;
  snd(win?'wave':'boom');setState('end');
}
function pause(){if(state==='play')setState('pause');}
const ACT={
  start:()=>newGame(),
  again:()=>lastMode==='free'?newGame(null,true):newGame(),
  chars:()=>{renderChars();setState('chars');},
  free:()=>{prev='menu';$('fnote').textContent='';setState('fsetup');},
  freecfg:()=>{clearWorld();demo();$('fnote').textContent='';setState('fsetup');},
  gofree:()=>{
    if(!FC.types.length&&FC.bosses.length&&FC.bossRate<1){FC.bossRate=2;$('fboss').value=2;}
    if(!FC.types.length&&!FC.bosses.length){$('fnote').textContent='Выберите хотя бы одного врага или босса.';return;}
    if(!FC.weapons.length)FC.weapons=[0];
    saveFree();newGame(null,true);
  },
  cont:()=>newGame(readRun()),
  preset:()=>newGame(PRESET),
  how:()=>{prev=state;setState('how');},
  settings:()=>{prev=state;setState('settings');},
  back:()=>setState(prev),
  resume:()=>setState('play'),
  menu:()=>{clearWorld();setState('menu');demo();},
  next:()=>{if(performance.now()>=lock)nextWave();},
  endless:()=>{G.endless=true;showCards();}
};
document.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',()=>{audioInit();ACT[b.dataset.a]();}));
for(const [id,k] of [['osfx','sfx'],['omus','mus'],['oshake','shake'],['oq','q']]){
  $(id).value=save[k];
  $(id).addEventListener('input',e=>{save[k]=+e.target.value;audioInit();volumes();if(k==='q')resize();});
  $(id).addEventListener('change',store); // запись в хранилище только по окончании движения ползунка
}

