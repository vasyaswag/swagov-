/* ---------- живая диорама в меню ---------- */
function demo(){
  spawnBarrels();
  ['inf','ninja','shield','grenadier','sniper','gunner','splitter','engineer','runner'].forEach((t,i)=>{
    const a=i/9*Math.PI*2,f=FOES[t],e=Object.assign(actor(ART[t],f.h,0,f.r),{type:t,f,a,r:f.r,walk:i,flash:0,dead:false});
    enemies.push(e);
  });
}
let clock=0;
function updateDemo(dt){
  clock+=dt;
  for(const e of enemies){
    e.a+=dt*.18;e.x=Math.cos(e.a)*11;e.z=Math.sin(e.a)*4.5;e.face=e.a+Math.PI/2;e.walk+=dt*8;drawActor(e,dt);
  }
}

/* ---------- 3D-игрушка-витрина в меню: бумажный солдатик на картонной подставке ---------- */
const toy=(function(){
  const g=new THREE.Group(),ink=new THREE.MeshBasicMaterial({color:0x2e2619,side:THREE.BackSide}),mats={};
  const bx=new THREE.BoxGeometry(1,1,1),cy=new THREE.CylinderGeometry(.5,.5,1,14),sp=new THREE.SphereGeometry(.5,14,10),dome=new THREE.SphereGeometry(.5,14,8,0,Math.PI*2,0,Math.PI/2);
  const mat=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c}));
  function part(geo,c,w,h,d,x,y,z,rx,rz,line){
    const m=new THREE.Mesh(geo,mat(c));m.scale.set(w,h,d);m.position.set(x,y,z);
    if(rx)m.rotation.x=rx;if(rz)m.rotation.z=rz;
    if(line!==false){const o=new THREE.Mesh(geo,ink);o.scale.setScalar(1.09);m.add(o);}
    g.add(m);return m;
  }
  part(cy,0xc23b2a,1.16,.03,1.16,0,.015,0,0,0,false);
  part(cy,0xc59b68,1.1,.07,1.1,0,.035,0);
  for(const s of[-1,1]){
    part(bx,0x3f4829,.13,.26,.16,s*.1,.2,0);
    part(bx,0x2e2619,.15,.07,.22,s*.1,.105,.03);
  }
  part(bx,0x59633a,.42,.34,.24,0,.5,0);
  part(bx,0x6b4a2a,.44,.05,.26,0,.38,0);
  part(bx,0x46502d,.28,.26,.12,0,.52,-.18);
  part(bx,0xc23b2a,.3,.08,.28,0,.68,0);
  part(bx,0x59633a,.1,.3,.12,-.27,.52,.03,0,.12);
  part(bx,0x59633a,.1,.3,.12,.27,.54,.08,-.5,-.08);
  part(bx,0x2e2619,.06,.07,.62,.27,.47,.28);
  part(bx,0x7a5230,.07,.1,.2,.27,.45,.0);
  part(sp,0xe3b98a,.34,.34,.34,0,.86,0);
  part(dome,0x59633a,.46,.46,.46,0,.9,0);
  part(cy,0x46502d,.56,.03,.56,0,.9,0);
  part(bx,0xc23b2a,.08,.08,.02,0,1.0,.22,0,.785);
  for(const s of[-1,1])part(bx,0x2e2619,.04,.05,.02,s*.06,.86,.165,0,0,false);
  g.visible=false;scene.add(g);return g;
})();
let toyX=0,toyY=0,toyTX=0,toyTY=0,toySpin=0;
addEventListener('pointermove',e=>{toyTX=e.clientX/innerWidth-.5;toyTY=e.clientY/innerHeight-.5;},{passive:true});
const toyV=new THREE.Vector3();
function updateToy(dt){
  const show=!P&&camera.aspect>1.1;
  if(toy.visible!==show)toy.visible=show;
  if(!show)return;
  camera.updateMatrixWorld();
  const a=Math.min(1,dt*4);toyX+=(toyTX-toyX)*a;toyY+=(toyTY-toyY)*a;
  toySpin+=dt*.6;
  toy.rotation.set(toyY*.3,toySpin+toyX*.9,-toyX*.12);
  const d=13,hh=Math.tan(camera.fov*Math.PI/360)*d,hw=hh*camera.aspect;
  toyV.set(hw*.5,-hh*.52+Math.sin(clock*1.4)*hh*.025,-d).applyMatrix4(camera.matrixWorld);
  toy.position.copy(toyV);
  toy.scale.setScalar(hh*1.05/1.15);
}

/* ---------- цикл (запускается один раз) ---------- */
let last=performance.now();
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  const portrait=isTouch&&innerHeight>innerWidth;
  if(state==='play'&&!portrait){update(dt);updateFx(dt);}
  else if(!P){updateDemo(dt);updateFx(dt);}
  const k=Math.max(1,1.55/camera.aspect)*(isTouch?.9:1)*(G&&G.free?1.12:1);
  if(P){
    const tx=clamp(P.x,-HW+9,HW-9),tz=clamp(P.z,-HD+5,HD-4);
    const a=Math.min(1,dt*6);
    camT.x+=(tx-camT.x)*a;camT.z+=(tz-camT.z)*a;
    let sx=0,sz=0;
    if(state==='play'){G.shake=Math.max(0,G.shake-dt*2.5);const s=G.shake*save.shake/100*.45;sx=rnd(-s,s);sz=rnd(-s,s);}
    camera.position.set(camT.x+sx,17*k,camT.z+12*k+sz);camera.lookAt(camT.x+sx,0,camT.z+sz);
    camera.updateMatrixWorld();
    if(state==='play')hud(dt);
  }else{
    const a=Math.sin(clock*.12)*.5;
    camera.position.set(Math.sin(a)*24*k,15*k,Math.cos(a)*24*k);camera.lookAt(-4,0,0);
  }
  updateToy(dt);
  renderer.render(scene,camera);
}
const camT={x:0,z:0};
gridDirty();initMenuUI();setState('menu');demo();requestAnimationFrame(frame);

/* доступ для автотестов */
window.BF={get state(){return state;},get P(){return P;},get G(){return G;},get S(){return S;},enemies,obstacles,drops,bullets,CARDS,WEAP,
  FC,ART,freeStep,update,updateFx,spawn,takeCard,showCards,showShop,goods,finish,newGame,nextWave,hurtEnemy,hurtPlayer,blocked,cell};
