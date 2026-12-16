/* ---------- обновление мира ---------- */
function updateBullets(dt){
  for(let i=0;i<NB;i++){
    const b=bullets[i]; if(!b.on)continue;
    b.life-=dt; if(b.life<=0)b.on=0;
    const steps=Math.max(1,Math.ceil(Math.hypot(b.vx,b.vz)*dt/.35)),h=dt/steps;
    for(let s=0;s<steps&&b.on;s++){
      const ox=b.x,oz=b.z; b.x+=b.vx*h; b.z+=b.vz*h;
      const o=b.high?null:solidAt(b.x,b.z),out=Math.abs(b.x)>HW||Math.abs(b.z)>HD;
      if(o||out){
        if(o&&o.barrel&&!b.foe)o.hp-=b.dmg;
        if(b.bounce>0&&!(o&&o.barrel)){
          b.bounce--;
          if(o?Math.abs(ox-o.x)>=o.hw:Math.abs(b.x)>HW)b.vx*=-1;else b.vz*=-1;
          b.x=ox;b.z=oz;b.life+=.3;b.hit.clear();
        }else{b.on=0;if(!b.flame)puff(ox,1,oz,o?'#c59b68':'#ffe27a',2,2,.14);}
        continue;
      }
      if(b.foe){
        if(Math.hypot(b.x-P.x,b.z-P.z)<.55&&P.dashT<=0){b.on=0;hurtPlayer(b.dmg);}
        continue;
      }
      for(const e of enemies){
        if(e.dead||b.hit.has(e)||Math.hypot(b.x-e.x,b.z-e.z)>e.r+b.size*.6)continue;
        b.hit.add(e);
        if(e.type==='shield'&&!b.flame&&Math.abs(angDiff(Math.atan2(-b.vz,-b.vx),e.face))<1.15){b.on=0;snd('block');puff(b.x,1.1,b.z,'#cfd6da',4,3,.12);break;}
        let dmg=b.dmg;const crit=Math.random()<S.crit;if(crit)dmg*=2.5;
        if(b.flame)e.burn=1.5;
        if(S.ice)e.slow=1.2;
        hurtEnemy(e,dmg,crit,b.flame,b.flame?undefined:b.vx,b.vz);
        if(!b.flame&&Math.random()<S.boom)explode(b.x,b.z,1.8,30,false);
        if(b.pierce>0)b.pierce--;else b.on=0;
        break;
      }
    }
  }
}
function updateNades(dt){
  for(let i=nades.length-1;i>=0;i--){
    const n=nades[i];n.t+=dt;const k=Math.min(1,n.t/.55);
    n.m.position.set(n.x0+(n.x1-n.x0)*k,.4+Math.sin(k*Math.PI)*3,n.z0+(n.z1-n.z0)*k);n.m.rotation.x+=dt*9;
    if(n.t>=.95){scene.remove(n.m);nades.splice(i,1);explode(n.x1,n.z1,3.3*S.nadeR,110*S.dmg,false);}
  }
}
function updateDrops(dt){
  for(let i=drops.length-1;i>=0;i--){
    const d=drops[i];d.t+=dt;
    if(d.y>.45){d.y=Math.max(.45,d.y-dt*6);}
    const dx=P.x-d.x,dz=P.z-d.z,l=Math.hypot(dx,dz);
    const pull=G.clearT>0&&d.type==='coin';
    if(d.y<=.45&&(pull||(d.type==='coin'&&l<S.magnet))){const sp=pull?30:13;d.x+=dx/(l||1)*Math.min(l,sp*dt);d.z+=dz/(l||1)*Math.min(l,sp*dt);}
    d.m.position.set(d.x,d.y+Math.sin(d.t*3)*.08,d.z);
    if(d.type==='coin')d.m.rotation.z+=dt*4;else d.m.rotation.y+=dt*1.5;
    if(l<.9&&d.y<1){collect(d);scene.remove(d.m);drops.splice(i,1);}
  }
}
function updateDrones(dt){
  while(drones.length<S.drone){
    const m=new THREE.Group();box(.5,.08,1.1,M.white,0,0,0,m);box(.8,.12,.2,M.roof,0,0,0,m);scene.add(m);drones.push({m,cd:0});
  }
  drones.forEach((d,i)=>{
    const a=G.time*1.6+i*Math.PI*2/drones.length,x=P.x+Math.cos(a)*1.8,z=P.z+Math.sin(a)*1.8;
    d.m.position.set(x,2.4,z);d.m.rotation.y=-a-Math.PI/2;d.cd-=dt;
    if(d.cd<=0){
      let t=null,bd=11;for(const e of enemies){const q=Math.hypot(e.x-x,e.z-z);if(q<bd&&e.type!=='shield'&&sees(x,z,e.x,e.z)){bd=q;t=e;}}
      if(t){shoot(x,z,Math.atan2(t.z-z,t.x-x),{speed:28,life:.6,dmg:9*S.dmg,color:0x9ff0ff});d.cd=.7;}
    }
  });
}
function update(dt){
  G.time+=dt;
  updatePlayer(dt);
  flowT-=dt;if(flowT<=0){flowT=.3;flow();}
  if(G.queue.length){
    G.spawnT-=dt;
    if(G.spawnT<=0&&enemies.length<Math.min(60,Math.round((14+G.wave*3)*DIFF[G.diff].n))){spawn(G.queue.shift());G.spawnT=Math.max(.14,.85-G.wave*.06)*(enemies.length<4?.5:1);}
  }
  for(const e of enemies.slice())if(!e.dead){
    updateEnemy(e,dt);
    if(!e.dead&&(e.kx||e.kz)){e.x+=e.kx*dt;e.z+=e.kz*dt;const dc=Math.max(0,1-dt*7);e.kx*=dc;e.kz*=dc;if(Math.abs(e.kx)+Math.abs(e.kz)<.1)e.kx=e.kz=0;}
  }
  for(let i=0;i<enemies.length;i++)for(let j=i+1;j<enemies.length;j++){
    const a=enemies[i],b=enemies[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),m=a.r+b.r+.15;
    if(d<m&&d>.001){if(a.f.fly||b.f.fly)continue;const p=(m-d)/d*.5,wa=a.f.boss||!a.f.spd?0:1,wb=b.f.boss||!b.f.spd?0:1;a.x-=dx*p*wa;a.z-=dz*p*wa;b.x+=dx*p*wb;b.z+=dz*p*wb;}
  }
  for(const e of enemies)if(!e.f.fly&&e.f.spd)collide(e,e.r);
  updateBullets(dt);updateNades(dt);barrels();updateDrops(dt);updateDrones(dt);
  for(let i=zones.length-1;i>=0;i--){
    const z=zones[i];z.t-=dt;z.m.material.opacity=.25+.25*Math.abs(Math.sin(z.t*12));
    if(z.n){const k=clamp(1-z.t/z.max,0,1);z.n.position.set(z.from[0]+(z.x-z.from[0])*k,1+Math.sin(k*Math.PI)*4,z.from[1]+(z.z-z.from[1])*k);}
    if(z.t<=0){dropZone(z);zones.splice(i,1);explode(z.x,z.z,z.r,0,false);if(Math.hypot(P.x-z.x,P.z-z.z)<z.r)hurtPlayer(z.dmg);}
  }
  for(let i=enemies.length-1;i>=0;i--){if(enemies[i].dead)enemies.splice(i,1);else drawActor(enemies[i],dt);}
  G.streakT-=dt;if(G.streakT<=0)G.streak=0;
  if(state!=='play')return;
  if(G.free){freeStep(dt);return;}
  if(!G.queue.length&&!enemies.length){
    if(G.clearT===0){banner('Волна отбита!');bullets.forEach(b=>b.on=0);zones.splice(0).forEach(dropZone);}
    G.clearT+=dt;
    if(G.clearT>2.2){
      for(const d of drops)if(d.type==='coin')G.coins+=d.val;
      for(let i=drops.length-1;i>=0;i--)if(drops[i].type==='coin'){scene.remove(drops[i].m);drops.splice(i,1);}
      if(G.wave===LAST&&!G.endless)finish(true);else{P.hp=Math.min(S.maxhp,P.hp+10);showCards();}
    }
  }
}
function updateFx(dt){
  /* матрицы пересчитываются только для видимых и только что погасших инстансов */
  let dirty=false;
  for(let i=0;i<NB;i++){
    const b=bullets[i];
    if(!b.on&&!b.shown)continue;
    if(b.on){dummy.position.set(b.x,1,b.z);dummy.rotation.set(0,-Math.atan2(b.vz,b.vx),0);const s=b.size;dummy.scale.set(b.flame?s*1.4:s*3.2,s,s*(b.flame?1.4:1));}
    else dummy.scale.set(0,0,0);
    b.shown=b.on;dummy.updateMatrix();bMesh.setMatrixAt(i,dummy.matrix);dirty=true;
  }
  if(dirty)bMesh.instanceMatrix.needsUpdate=true;
  dirty=false;
  for(let i=0;i<NP;i++){
    const p=parts[i];
    if(!p.on&&!p.shown)continue;
    if(p.on){
      p.life-=dt;p.vy-=14*dt;p.x+=p.vx*dt;p.y=Math.max(.05,p.y+p.vy*dt);p.z+=p.vz*dt;p.vx*=1-2*dt;p.vz*=1-2*dt;p.r+=dt*8;
      if(p.life<=0)p.on=0;
    }
    if(p.on){dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(p.r,p.r*.7,0);dummy.scale.setScalar(p.s*Math.min(1,p.life/p.max*2));}
    else dummy.scale.set(0,0,0);
    p.shown=p.on;dummy.updateMatrix();pMesh.setMatrixAt(i,dummy.matrix);dirty=true;
  }
  if(dirty)pMesh.instanceMatrix.needsUpdate=true;
  for(let i=folds.length-1;i>=0;i--){
    const e=folds[i];e.t-=dt;
    if(e.f.fly){
      e.fv=(e.fv||0)+dt*12;e.fy=(e.fy===undefined?1.6:e.fy)-e.fv*dt;e.s.position.y=Math.max(0,e.fy);e.s.material.rotation+=dt*6;
      if(Math.random()<dt*20)puff(e.x,e.s.position.y+1,e.z,'#444444',1,2,.4,2);
      if(e.fy<=0){explode(e.x,e.z,3.2,60,false);free(e);folds.splice(i,1);}
    }else if(e.f.boss){
      const k=Math.max(0,e.t/.45);e.s.scale.y=e.f.h*k;e.s.material.rotation+=dt*3;e.s.position.y=0;
      if(e.t<=0){free(e);folds.splice(i,1);}
    }else{
      const el=1.5-e.t,k=Math.min(1,el/.32),q=k-1,eb=1+2.7*q*q*q+1.7*q*q;
      const dc=Math.max(0,1-dt*5);e.kx=(e.kx||0)*dc;e.kz=(e.kz||0)*dc;e.x+=e.kx*dt;e.z+=e.kz*dt;
      e.s.position.set(e.x,0,e.z);e.sh.position.set(e.x+.2,.02,e.z-.12);
      e.s.material.rotation=e.dd*(Math.PI/2*.96)*eb;
      const op=Math.min(1,e.t/.6);e.s.material.opacity=op;e.sh.scale.setScalar(e.r*1.1*Math.max(.01,op));
      if(e.t<=0){free(e);folds.splice(i,1);}
    }
  }
  for(let i=rings.length-1;i>=0;i--){
    const o=rings[i];o.t-=dt;const k=1-o.t/o.max;
    if(k>=1){scene.remove(o.m);o.m.material.dispose();rings.splice(i,1);continue;}
    const ez=1-(1-k)*(1-k);o.m.scale.setScalar(Math.max(.01,o.r*(.2+.8*ez)));o.m.material.opacity=(1-k)*.7;
  }
}

