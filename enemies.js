/* ---------- враги ---------- */
function move(e,dx,dz,sp,dt){e.x+=dx*sp*dt;e.z+=dz*sp*dt;e.walk+=sp*dt*3;}
function foeShot(e,ang,dmg,speed,size){e.atk=.16;shoot(e.x+Math.cos(ang)*e.r,e.z+Math.sin(ang)*e.r,ang,{foe:1,dmg,speed,life:2.4,size:size||.24,high:e.f.fly});snd('pistol');}
function aimLine(e,x,z,op){
  if(!e.line){e.line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:0xff1a0a,transparent:true}));e.line.frustumCulled=false;scene.add(e.line);}
  const p=e.line.geometry.attributes.position;p.setXYZ(0,e.x,1,e.z);p.setXYZ(1,x,1,z);p.needsUpdate=true;e.line.material.opacity=op;e.line.visible=true;
}
function coverPoint(e){
  let best=null,bd=9;
  for(const o of obstacles){
    if(o.barrel)continue;
    const vx=o.x-P.x,vz=o.z-P.z,l=Math.hypot(vx,vz)||1;
    const x=o.x+vx/l*(o.hw+1),z=o.z+vz/l*(o.hd+1),d=Math.hypot(x-e.x,z-e.z);
    if(d<bd&&Math.abs(x)<HW-1&&Math.abs(z)<HD-1&&!blocked[cell(x,z)]&&sees(e.x,e.z,x,z)){bd=d;best=[x,z];}
  }
  return best;
}
function updateEnemy(e,dt){
  const f=e.f,dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,to=Math.atan2(dz,dx);
  if((e.seenT-=dt)<=0){e.seenV=sees(e.x,e.z,P.x,P.z);e.seenT=G.free?.18+Math.random()*.1:.05;}
  const seen=e.seenV;
  let sp=f.spd*DIFF[G.diff].spd*(1+Math.min(G.wave-1,20)*.012);
  if(e.slow>0){e.slow-=dt;sp*=.55;}
  if(e.burn>0){e.burn-=dt;e.hp-=14*S.dmg*dt;if(Math.random()<dt*8)puff(e.x,1.2,e.z,'#ff7a1a',1,1,.2,2);if(e.hp<=0){kill(e);return;}}
  e.cd-=dt/(G.free?clamp(enemies.length/45,1,2.5):1);
  const chase=(s)=>{if(seen&&d<4)move(e,ux,uz,s,dt);else{const v=flowDir(e);move(e,v[0],v[1],s,dt);}};
  const keep=(range)=>{
    if(!seen||d>range+1){chase(sp);return;}
    if(d<range*.6){move(e,-ux,-uz,sp*.8,dt);return;}
    const side=e.off>0?1:-1;
    if(Math.sin(e.walk*.06+e.off*5)>.2)move(e,-uz*side,ux*side,sp*.6,dt);
  };
  switch(e.type){
    case 'inf':
      e.face=to;
      if(e.cover>0){
        e.cover-=dt;const c=e.cp,cd=Math.hypot(c[0]-e.x,c[1]-e.z);
        if(cd>.4)move(e,(c[0]-e.x)/cd,(c[1]-e.z)/cd,sp*1.3,dt);
      }else{
        keep(f.range);
        if(e.hp<e.max*.6&&!e.used){const c=coverPoint(e);e.used=1;if(c){e.cp=c;e.cover=3;}}
      }
      if(e.cd<=0&&seen&&d<13){foeShot(e,to+rnd(-.1,.1),7,11);e.cd=rnd(1.5,2.3);}
      break;
    case 'runner':
      e.face=to;
      if(d>1.1){if(seen&&d<8){const a=to+e.off*clamp((d-2)/6,0,.6);move(e,Math.cos(a),Math.sin(a),sp,dt);}else chase(sp);}
      if(d<1.4&&e.cd<=0){hurtPlayer(10);e.cd=.8;e.atk=.24;}
      break;
    case 'shield':
      e.face+=clamp(angDiff(to,e.face),-1.4*dt,1.4*dt);
      if(d>1.3)chase(sp);
      if(d<1.6&&e.cd<=0){hurtPlayer(14);e.cd=1.1;e.atk=.24;}
      break;
    case 'sniper':
      e.face=to;
      if(e.aim>0){
        e.aim-=dt;
        if(e.aim>.35){e.tx=P.x;e.tz=P.z;if(!seen){e.aim=0;e.cd=1;}}
        const a=Math.atan2(e.tz-e.z,e.tx-e.x);
        aimLine(e,e.x+Math.cos(a)*22,e.z+Math.sin(a)*22,e.aim<.35?1:.45);
        if(e.aim<=0){if(e.line)e.line.visible=false;if(e.cd<=0){foeShot(e,a,24,34,.3);snd('sniper');e.cd=3;}}
      }else{
        if(!seen||d>f.range)chase(sp);else if(d<8)move(e,-ux,-uz,sp,dt);
        if(e.cd<=0&&seen&&d<f.range+1){e.aim=1.4;e.tx=P.x;e.tz=P.z;e.cd=0;}
      }
      break;
    case 'bomber':
      e.face=to;
      if(e.fuse>0){e.fuse-=dt;e.flash=(e.fuse*14|0)%2?.02:0;if(e.fuse<=0){e.hp=0;kill(e);return;}}
      else{chase(sp);if(d<1.7){e.fuse=.65;tone(900,.6,'square',.15,1800);}}
      break;
    case 'medic':{
      e.face=to;
      let t=null,worst=1;
      for(const o of enemies){if(o===e||o.dead||o.f.boss)continue;const q=o.hp/o.max;if(q<worst&&Math.hypot(o.x-e.x,o.z-e.z)<12){worst=q;t=o;}}
      if(d<7&&seen)move(e,-ux,-uz,sp,dt);
      else if(t){const a=t.x-e.x,b=t.z-e.z,l=Math.hypot(a,b);if(l>2&&sees(e.x,e.z,t.x,t.z))move(e,a/l,b/l,sp,dt);}
      else keep(9);
      for(const o of enemies)if(o!==e&&!o.dead&&!o.f.boss&&o.hp<o.max&&Math.hypot(o.x-e.x,o.z-e.z)<4){o.hp=Math.min(o.max,o.hp+9*dt);if(Math.random()<dt*3)puff(o.x,1.6,o.z,'#6dff6d',1,.5,.18,2);}
      if(e.cd<=0&&seen&&d<12){foeShot(e,to+rnd(-.1,.1),5,10);e.cd=2.5;}
      break;}
    case 'mini':
      e.face=to;
      if(d>.9)chase(sp);
      if(d<1.1&&e.cd<=0){hurtPlayer(5);e.cd=.8;e.atk=.24;}
      break;
    case 'splitter':
      e.face=to;
      if(d>1.4)chase(sp);
      if(d<1.7&&e.cd<=0){hurtPlayer(16);e.cd=1.1;e.atk=.24;}
      break;
    case 'grenadier':
      e.face=to;
      if(!seen&&d>13)chase(sp);else if(d<7&&seen)move(e,-ux,-uz,sp,dt);else if(d>12)chase(sp);
      if(e.cd<=0&&d<15){zone(clamp(P.x+rnd(-1,1),-HW,HW),clamp(P.z+rnd(-1,1),-HD,HD),2.1,1.15,20,[e.x,e.z]);e.cd=rnd(2.6,3.4);}
      break;
    case 'gunner':
      e.face=to;
      if(e.burst>0){
        e.bt-=dt;if(e.bt<=0){e.bt=.11;e.burst--;foeShot(e,e.aa+(e.burst-8)*.045*(e.off>0?1:-1),6,11,.22);}
      }else if(e.aim>0){
        e.aim-=dt;aimLine(e,P.x,P.z,.3);
        if(e.aim<=0){e.line.visible=false;e.burst=16;e.bt=0;e.aa=Math.atan2(P.z-e.z,P.x-e.x);e.cd=3.4;}
      }else{
        if(!seen||d>10)chase(sp);
        if(e.cd<=0&&seen&&d<14)e.aim=.8;
      }
      break;
    case 'ninja':
      e.face=to;
      if(e.jump>0){e.jump-=dt;move(e,e.jx,e.jz,sp*3.2,dt);puff(e.x,.8,e.z,'#8d2bd1',1,.5,.25,1);}
      else{
        if(d>1.1)chase(sp);
        if(e.cd<=0&&seen&&d<9&&d>2.5){e.jump=.32;e.jx=ux;e.jz=uz;e.cd=2;snd('dash');}
      }
      if(d<1.4&&!(e.hitT>0)){hurtPlayer(17);e.hitT=.9;e.atk=.24;}
      e.hitT-=dt;
      e.s.material.opacity=d>8&&!(e.flash>0)?.45:1;
      break;
    case 'engineer':
      e.face=to;
      if(d<8&&seen)move(e,-ux,-uz,sp,dt);else if(d>13||!seen)chase(sp);
      if(e.cd<=0){
        e.cd=7;
        if(enemies.filter(o=>o.type==='turret'&&!o.dead).length<4){
          for(let k=0;k<12;k++){const x=e.x+rnd(-2.5,2.5),z=e.z+rnd(-2.5,2.5);if(Math.abs(x)<HW-1&&Math.abs(z)<HD-1&&!blocked[cell(x,z)]){spawn('turret',x,z);snd('block');break;}}
        }
      }
      break;
    case 'turret':
      e.face=to;
      if(e.cd<=0&&seen&&d<13){foeShot(e,to+rnd(-.06,.06),7,12,.2);e.cd=1.1;}
      break;
    case 'heli':{
      e.face=to;
      const side=e.hp>e.max*.5?1:-1;
      const tx=P.x+Math.cos(G.time*.55*side)*8,tz=P.z+Math.sin(G.time*.55*side)*6;
      const l=Math.hypot(tx-e.x,tz-e.z);if(l>.3)move(e,(tx-e.x)/l,(tz-e.z)/l,Math.min(sp*(side<0?1.4:1),l*2),dt);
      if(e.cd<=0){
        e.t++;
        if(e.t%3===1){e.burst=14;e.bt=0;e.cd=2;}
        else if(e.t%3===2){for(let k=0;k<5;k++)zone(clamp(P.x+P.dx*(k-1)*2.6,-HW,HW),clamp(P.z+P.dz*(k-1)*2.6,-HD,HD),2,1+k*.18,24,[e.x,e.z]);e.cd=2.6;}
        else{if(enemies.length<14){spawn('inf');spawn('runner');spawn(side<0?'ninja':'inf');}for(let k=0;k<12;k++)foeShot(e,k/12*Math.PI*2,9,8);e.cd=2.2;}
      }
      if(e.burst>0){e.bt-=dt;if(e.bt<=0){e.bt=.1;e.burst--;foeShot(e,to+rnd(-.14,.14),7,14,.22);}}
      break;}
    case 'shredder':{
      e.face=to;
      const ph=e.hp>e.max*.66?1:e.hp>e.max*.33?2:3;
      if(ph!==(e.ph||1)){e.ph=ph;banner(ph===2?'Шредер всасывает!':'Шредер в ярости!');snd('wave');e.cd=1.2;}
      if(e.jump>0){
        e.jump-=dt;move(e,e.jx,e.jz,13,dt);puff(e.x,.5,e.z,'#f4ead2',2,2,.3);
      }else if(e.warn>0){
        e.warn-=dt;aimLine(e,e.x+e.jx*14,e.z+e.jz*14,.9);
        if(e.warn<=0){e.line.visible=false;e.jump=.75;snd('boom');}
      }else if(d>3||!seen)chase(sp*(ph===3?1.35:1));
      if(e.suck>0){
        e.suck-=dt;P.x-=ux*3.2*dt;P.z-=uz*3.2*dt;collide(P,.5);
        const a=Math.random()*7,q=rnd(3,8);puff(e.x+Math.cos(a)*q,1,e.z+Math.sin(a)*q,'#f4ead2',1,.3,.3,1);
      }
      if(d<e.r+.9&&!(e.melee>0)){hurtPlayer(24);e.melee=.9;e.atk=.24;}
      e.melee-=dt;
      if(e.cd<=0&&!(e.warn>0)&&!(e.jump>0)){
        e.t++;const m=e.t%4;
        if(m===1){e.warn=.8;e.jx=ux;e.jz=uz;e.cd=2.2;}
        else if(m===2){const n=ph===3?22:16;for(let k=0;k<n;k++)foeShot(e,k/n*Math.PI*2+e.t*.17,10,8.5,.3);e.cd=ph===3?1.3:1.8;}
        else if(m===3){
          if(ph>1){e.suck=1.8;e.cd=2.4;}
          else{for(let k=-3;k<=3;k++)foeShot(e,to+k*.14,9,11);e.cd=1.6;}
        }else{
          if(enemies.length<18)for(let k=0;k<(ph===3?6:4);k++)spawn('mini',e.x+rnd(-2,2),e.z+rnd(-2,2));
          for(let k=0;k<ph+1;k++)zone(clamp(P.x+rnd(-4,4)*(k?1:0),-HW,HW),clamp(P.z+rnd(-4,4)*(k?1:0),-HD,HD),2.3,1+k*.2,26,[e.x,e.z]);
          e.cd=2.2;
        }
      }
      break;}
    case 'tank':
      e.face=to;
      if(d>6||!seen)chase(sp);
      if(e.cd<=0){
        e.t++;
        if(e.t%3===0){e.burst=10;e.cd=2.4;}
        else{zone(P.x,P.z,2.6,1.1,32);zone(clamp(P.x+P.dx*4,-HW,HW),clamp(P.z+P.dz*4,-HD,HD),2.2,1.35,26);e.cd=2.6;snd('shotgun');}
      }
      if(e.burst>0){e.bt=(e.bt||0)-dt;if(e.bt<=0){e.bt=.12;e.burst--;foeShot(e,to+rnd(-.2,.2),7,12);}}
      break;
    case 'general':{
      e.face=to;
      const ph=e.hp>e.max*.66?1:e.hp>e.max*.33?2:3;
      if(ph!==(e.ph||1)){e.ph=ph;banner(ph===2?'Фаза 2: подкрепление!':'Фаза 3: ярость!');snd('wave');e.cd=1.5;}
      if(d>5||!seen)chase(ph===3?sp*1.5:sp);
      if(d<1.8&&!(e.melee>0)){hurtPlayer(18);e.melee=1;e.atk=.24;}
      e.melee-=dt;
      if(e.cd<=0){
        e.t++;
        if(ph===1){for(let k=-2;k<=2;k++)foeShot(e,to+k*.16,9,12);e.cd=1.6;}
        else if(ph===2){
          if(e.t%3===0&&enemies.length<14){spawn('runner',e.x+1.5,e.z);spawn('runner',e.x-1.5,e.z);spawn('inf',e.x,e.z+1.5);}
          else zone(P.x,P.z,2.8,1,30);
          for(let k=-1;k<=1;k++)foeShot(e,to+k*.2,9,13);e.cd=1.7;
        }else{
          for(let k=0;k<16;k++)foeShot(e,k/16*Math.PI*2+e.t*.2,10,8.5);
          if(e.t%2)zone(P.x,P.z,2.5,.95,28);
          e.cd=1.25;
        }
      }
      break;}
  }
  if(!f.fly)collide(e,e.r);else{e.x=clamp(e.x,-HW+1,HW-1);e.z=clamp(e.z,-HD+1,HD-1);}
  if(f.boss&&!f.fly)for(let i=obstacles.length-1;i>=0;i--){const o=obstacles[i];if(o.barrel&&Math.hypot(o.x-e.x,o.z-e.z)<e.r+.8)o.hp=0;}
  /* защита от застревания: волна не должна зависнуть */
  if(f.fly||!f.spd)return;
  e.checkT+=dt;
  if(e.checkT>1){
    const moved=Math.hypot(e.x-e.px,e.z-e.pz); e.px=e.x;e.pz=e.z;e.checkT=0;
    if(moved<.3&&(!seen||d>18))e.stuck++;else e.stuck=0;
    if(e.stuck>=4){
      let x,z,k=0;do{x=rnd(-HW+3,HW-3);z=rnd(-HD+3,HD-3);k++;}while(k<60&&(dist[cell(x,z)]<0||Math.hypot(x-P.x,z-P.z)<9));
      puff(e.x,1,e.z,'#f4ead2',8,2,.2);e.x=x;e.z=z;e.stuck=0;puff(x,1,z,'#f4ead2',8,2,.2);
    }
  }
}
function drawActor(e,dt){
  const a=e.art,t=performance.now()/1000,fly=e.f.fly,off=e.off||0;
  if(e.lx===undefined){e.lx=e.x;e.lz=e.z;e.wp=e.wp||0;}
  const dx=e.x-e.lx,dz=e.z-e.lz,mv=Math.hypot(dx,dz);e.lx=e.x;e.lz=e.z;
  if(!fly)e.wp+=mv*3;
  e.atk=(e.atk||0)-dt;
  let idx;
  if(fly)idx=Math.floor(t*22)%a.n;
  else if(e.atk>0&&a.atk>=0)idx=a.atk;
  else idx=Math.floor((((e.wp/6.2832)%1)+1)%1*a.n)%a.n;
  e.s.material.map=a.f[Math.cos(e.face)<0?1:0][idx];
  e.flash-=dt;e.s.material.color.set(e.flash>0?0xff6a5a:e.elite?0xffc83a:tint);
  const k=e.born===undefined?1:(e.born=Math.min(1,e.born+dt/.35));
  const pop=k<1?1-Math.pow(1-k,3)+Math.sin(k*Math.PI)*.12:1;
  const idle=mv<.004,rigid=e.type==='tank'||e.type==='turret'||e.type==='shredder';
  const sty=(e.flash>0?.93:1)*(idle&&!fly?1+Math.sin(t*2.6+off*7)*.012:1);
  e.s.scale.set(e.bs[0]*(e.flash>0?1.08:1)*(.5+.5*pop),e.bs[1]*sty*pop,1);
  const tg=clamp(dx/Math.max(dt,.001)*(fly?.03:.014),fly?-.3:-.12,fly?.3:.12)*(rigid?.25:1);
  e.rot=(e.rot||0)+(tg-(e.rot||0))*Math.min(1,dt*12);
  e.s.material.rotation=e.rot;
  const y=fly?1.6+Math.sin(t*4+off)*.15:0;
  e.s.position.set(e.x,y,e.z);e.sh.position.set(e.x+.2,.02,e.z-.12);
  e.sh.scale.setScalar(e.r*1.1*(fly?.8:1)*Math.max(.05,pop));
}

