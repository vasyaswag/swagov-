/* ---------- урон ---------- */
const numList=[];
function num(x,y,z,text,color){
  if(numList.length>30)numList.shift().el.remove();
  const el=document.createElement('div');el.className='num';el.textContent=text;el.style.color=color||'#fff';$('nums').appendChild(el);
  numList.push({el,x:x+rnd(-.3,.3),y,z,t:.7});
}
function hurtEnemy(e,dmg,crit,silent,kx,kz){
  if(e.dead)return;
  e.hp-=dmg; e.flash=.09; G.dmgDone+=Math.min(dmg,e.hp+dmg);
  if(kx!==undefined&&!e.f.boss&&e.f.spd){const l=Math.hypot(kx,kz)||1,k=clamp(dmg/35,.4,3.2)*(e.type==='shield'?.5:1)*4;e.kx=(e.kx||0)+kx/l*k;e.kz=(e.kz||0)+kz/l*k;}
  if(!silent){num(e.x,e.f.h,e.z,Math.round(dmg),crit?'#ffd23f':'#fff');snd('hit');puff(e.x,1.1,e.z,'#f4ead2',3,2.5,.16);}
  if(e.hp<=0)kill(e);
}
function kill(e){
  e.dead=true; G.kills++; G.streak++; G.streakT=3.5; G.best=Math.max(G.best,G.streak);
  if(G.streak===10||G.streak===25||G.streak===50)banner('Серия '+G.streak+'!');
  const mult=Math.min(4,1+Math.floor(G.streak/5)*.5);
  const coin=e.f.coin*(e.elite?3:1);
  G.score+=Math.round(coin*10*mult*DIFF[G.diff].score);
  if(S.vamp)P.hp=Math.min(S.maxhp,P.hp+S.vamp);
  const n=e.f.boss?14:Math.random()<.5?1:2;
  if(!G.free)for(let i=0;i<n;i++)drop('coin',e.x+rnd(-1,1),e.z+rnd(-1,1),Math.max(1,Math.round(coin*S.greed/n)));
  const r=Math.random(),fm=G.free?1.6:1;
  if(drops.length<50){if(r<.1*fm)drop('ammo',e.x,e.z); else if(r<.16*fm)drop('med',e.x,e.z); else if(r<.19*fm)drop('nade',e.x,e.z);}
  if(G.free&&G.free.cards&&G.kills%50===0)G.cardPend=true;
  puff(e.x,1,e.z,'#f4ead2',e.f.boss?80:G.free?5:8,e.f.boss?8:4,e.f.boss?.5:.25);if(!e.f.boss)puff(e.x,.9,e.z,e.art.col||'#c59b68',G.free?3:6,3.5,.22);
  if(e.line){scene.remove(e.line);e.line.geometry.dispose();e.line.material.dispose();e.line=null;}
  e.t=e.f.boss&&!e.f.fly?.45:1.5;e.dd=(e.kx||0)>0?-1:(e.kx||0)<0?1:(Math.random()<.5?1:-1);e.s.material.opacity=1;folds.push(e);if(folds.length>60)free(folds.shift());
  if(e.type==='splitter')for(let i=0;i<3;i++){const m=spawn('mini',e.x+Math.cos(i*2.1),e.z+Math.sin(i*2.1));m.cd=.6;}
  if(e.type==='bomber')explode(e.x,e.z,2.6,60,true);
  if(e.f.boss){P.hp=Math.min(S.maxhp,P.hp+40);G.shake=1.2;explode(e.x,e.z,4,80,false);banner(e.f.boss+' повержен!');}
}
function hurtPlayer(d){
  if(P.inv>0||state!=='play'||P.hp<=0)return;
  if(G.free&&G.free.god)return;
  P.flinch=.22;
  P.hp-=d*S.armor*DIFF[G.diff].dmg*(1+(G.wave-1)*.035); P.inv=.25; G.hurt=1; G.shake=Math.max(G.shake,.4); G.streak=0; snd('hurt');
  puff(P.x,1.2,P.z,'#c23b2a',6,3,.18);
  if(P.hp<=0){P.hp=0;finish(false);}
}
/* hurts: взрыв задевает игрока */
function explode(x,z,r,dmg,hurts){
  snd('boom'); G.shake=Math.max(G.shake,.7);ring(x,z,r*1.2);scorch(x,z,r*.9);
  puff(x,.6,z,'#ff9a2a',26,r*2.4,.45,6); puff(x,.8,z,'#ffe27a',12,r*1.6,.35,5); puff(x,.5,z,'#55483a',14,r*1.3,.5,4);
  for(const e of enemies.slice())if(!e.dead&&Math.hypot(e.x-x,e.z-z)<r+e.r&&(dmg>0||e.f.boss===undefined&&false))hurtEnemy(e,dmg,false,false,e.x-x,e.z-z);
  if(hurts&&Math.hypot(P.x-x,P.z-z)<r)hurtPlayer(dmg*.35);
  for(const o of obstacles.slice())if(o.barrel&&Math.hypot(o.x-x,o.z-z)<r+.5)o.hp=0;
}
function barrels(){
  for(let i=obstacles.length-1;i>=0;i--){
    const o=obstacles[i]; if(!o||!o.barrel||o.hp>0)continue;
    obstacles.splice(i,1); scene.remove(o.mesh); gridDirty(); explode(o.x,o.z,3.3,90,true);
  }
}
function zone(x,z,r,delay,dmg,from){
  let n=null;if(from){n=new THREE.Mesh(DG.nade,DM.nade);scene.add(n);}
  const m=new THREE.Mesh(blobGeo,new THREE.MeshBasicMaterial({color:0xd8301c,transparent:true,opacity:.3,depthWrite:false}));
  m.rotation.x=-Math.PI/2;m.position.set(x,.05,z);m.scale.setScalar(r);scene.add(m);
  zones.push({m,x,z,r,t:delay,max:delay,dmg,n,from});
}

function dropZone(z){scene.remove(z.m);z.m.material.dispose();if(z.n)scene.remove(z.n);}

/* ---------- предметы ---------- */
const DG={coin:new THREE.CylinderGeometry(.28,.28,.08,10),ammo:new THREE.BoxGeometry(.6,.4,.4),med:new THREE.BoxGeometry(.55,.55,.55),nade:new THREE.SphereGeometry(.28,8,6)};
const DM={coin:lam({color:0xffc928,emissive:0x664400}),ammo:lam({color:0x59633a,emissive:0x1a2008}),med:lam({color:0xffffff,emissive:0x333333}),nade:lam({color:0x2f3b22})};
function drop(type,x,z,val){
  const m=new THREE.Mesh(DG[type],DM[type]);
  if(type==='med'){box(.4,.12,.12,M.barrel,0,.29,0,m);box(.12,.12,.4,M.barrel,0,.29,0,m);}
  if(type==='coin')m.rotation.x=Math.PI/2;
  const d={type,m,x:clamp(x,-HW+1,HW-1),z:clamp(z,-HD+1,HD-1),val:val||1,t:rnd(0,6),y:type!=='coin'&&val>=10?val:.45};
  const o=solidAt(d.x,d.z); if(o)d.z=o.z+o.hd+.6;
  m.position.set(d.x,d.y,d.z);scene.add(m);drops.push(d);
}
function collect(d){
  if(d.type==='coin'){G.coins+=d.val;snd('coin');return;}
  snd('pick');
  if(d.type==='med'){P.hp=Math.min(S.maxhp,P.hp+30);num(P.x,2,P.z,'+30','#8dff7a');}
  if(d.type==='nade'){P.nades=Math.min(8,P.nades+1);num(P.x,2,P.z,'+граната');}
  if(d.type==='ammo'){
    for(let i=1;i<5;i++)if(P.own[i])P.res[i]=Math.min(WEAP[i].max,P.res[i]+Math.ceil(WEAP[i].max*.25));
    num(P.x,2,P.z,'+патроны');
  }
}

