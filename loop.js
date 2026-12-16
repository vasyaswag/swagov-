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
  renderer.render(scene,camera);
}
const camT={x:0,z:0};
gridDirty();initMenuUI();setState('menu');demo();requestAnimationFrame(frame);

/* доступ для автотестов */
window.BF={get state(){return state;},get P(){return P;},get G(){return G;},get S(){return S;},enemies,obstacles,drops,bullets,CARDS,WEAP,
  FC,ART,freeStep,update,updateFx,spawn,takeCard,showCards,showShop,goods,finish,newGame,nextWave,hurtEnemy,hurtPlayer,blocked,cell};
