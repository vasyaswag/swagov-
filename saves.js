/* ---------- состояние ---------- */
let state='menu', prev='menu', P=null, S=null, G=null;
const enemies=[], drops=[], nades=[], zones=[], drones=[], folds=[];
const keys={}, mouse={x:0,y:0,down:false}, stick={mx:0,my:0,ax:0,ay:0};
let tint=0xffffff;

function actor(art,h,w,r){
  const m=new THREE.SpriteMaterial({map:art.f[0][0],transparent:true,alphaTest:.2,color:tint});
  const s=new THREE.Sprite(m); s.center.set(.5,.04); s.scale.set(w||h*.8,h,1); scene.add(s);
  return {s,sh:blob(r),art,bs:[s.scale.x,s.scale.y]};
}
function free(a){if(a.line){scene.remove(a.line);a.line.geometry.dispose();a.line.material.dispose();a.line=null;}scene.remove(a.s);scene.remove(a.sh);a.s.material.dispose();if(a.gun){scene.remove(a.gun);a.gun.material.dispose();scene.remove(a.fl);a.fl.material.dispose();}}

function clearWorld(){
  enemies.splice(0).forEach(free); folds.splice(0).forEach(free);
  drops.splice(0).forEach(d=>scene.remove(d.m));
  nades.splice(0).forEach(n=>scene.remove(n.m));
  zones.splice(0).forEach(dropZone);
  drones.splice(0).forEach(d=>scene.remove(d.m));
  bullets.forEach(b=>b.on=0); parts.forEach(p=>p.on=0);
  rings.splice(0).forEach(o=>{scene.remove(o.m);o.m.material.dispose();});scorches.splice(0).forEach(m=>scene.remove(m));
  if(P){free(P);P=null;}
  for(let i=obstacles.length-1;i>=0;i--)if(obstacles[i].barrel){scene.remove(obstacles[i].mesh);obstacles.splice(i,1);}
  setEvent(null); $('nums').innerHTML=''; numList.length=0; $('arrows').innerHTML=''; arrows.length=0;
}
/* ---------- сохранение забега ---------- */
/* готовое сохранение: волна 7, автомат */
const PRESET={wave:7,coins:150,score:4200,kills:75,best:12,time:240,dmgDone:5200,cards:{dmg:2,hp:1,vamp:1,multi:1,rate:1},
  hp:125,nades:4,w:1,own:[1,1,0,0,0],lvl:[0,2,0,0,0],ammo:[12,39,0,0,0],res:[0,180,0,0,0]};
let memRun=null;
function readRun(){
  try{const d=JSON.parse(localStorage.getItem('paperfront_run'));if(d&&d.wave>1&&d.own&&d.cards)return d;}catch(e){}
  return memRun;
}
function writeRun(){
  if(G.wave<2)return;
  memRun=JSON.parse(JSON.stringify({wave:G.wave,diff:G.diff,coins:G.coins,score:G.score,kills:G.kills,best:G.best,time:G.time,dmgDone:G.dmgDone,endless:G.endless,
    cards:G.cards,hp:P.hp,nades:P.nades,w:P.w,own:P.own,lvl:P.lvl,ammo:P.ammo,res:P.res}));
  try{localStorage.setItem('paperfront_run',JSON.stringify(memRun));}catch(e){}
}
function applyRun(d){
  for(const c of CARDS)for(let i=0;i<Math.min(c[4],d.cards[c[0]]||0);i++)takeCard(c);
  for(const k of ['coins','score','kills','best','time','dmgDone','endless'])G[k]=d[k]||G[k];
  if(d.diff!==undefined)G.diff=d.diff;
  P.own=d.own.slice();P.lvl=d.lvl.slice();P.ammo=d.ammo.slice();P.res=d.res.slice();P.res[0]=Infinity;
  P.w=d.w;P.nades=d.nades;P.hp=Math.max(1,Math.min(S.maxhp,d.hp));G.wave=d.wave-1;
}

let lastMode='camp';
function newGame(data,free){
  clearWorld(); setLoc(save.loc); audioInit(); lastMode=free?'free':'camp';
  S={dmg:1,maxhp:100,speed:6,bounce:0,vamp:0,multi:0,crit:.05,magnet:2.2,reload:1,drone:0,rate:1,pierce:0,armor:1,boom:0,dash:1.5,greed:1,regen:0,nadeR:1,clip:1,ice:0};
  P=Object.assign(actor(ART.player,2,0,.6),{x:0,z:0,hp:100,ang:0,inv:0,dash:0,dashT:0,dx:1,dz:0,nades:2,cd:0,rel:0,w:0,walk:0,
    own:[1,0,0,0,0],lvl:[0,0,0,0,0],ammo:[12,0,0,0,0],res:[Infinity,0,0,0,0]});
  addGun();
  G={free:free?FC:null,bossT:0,spawnAcc:0,cardPend:false,barT:45,diff:clamp(save.diff|0,0,2),wave:0,coins:0,score:0,kills:0,streak:0,streakT:0,best:0,time:0,queue:[],spawnT:0,clearT:0,endless:false,shake:0,hurt:0,cards:{},dmgDone:0};
  if(free){setupFree();return;}
  if(data)applyRun(data);
  spawnBarrels(); drawSlots(); nextWave();
}
function addGun(){
  P.gun=new THREE.Sprite(new THREE.SpriteMaterial({map:GUNTEX[0][0],transparent:true,alphaTest:.2,color:tint}));
  P.gun.scale.set(1.37,.53,1);scene.add(P.gun);
  P.fl=new THREE.Sprite(new THREE.SpriteMaterial({map:FLASHTEX,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));P.fl.visible=false;scene.add(P.fl);
  Object.assign(P,{lx:P.x,lz:P.z,wp:0,kick:0,sa:0,flT:0,flinch:0,swap:0,relT:1,rot:0});
}
