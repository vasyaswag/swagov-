/* ---------- действия игрока ---------- */
function setWeapon(i){
  if(!P||!P.own[i]||i===P.w)return;
  P.w=i;P.rel=0;P.cd=.15;P.swap=1;drawSlots();snd('reload');
  if(!P.ammo[i])reload();
}
function cycle(d){for(let k=1;k<=5;k++){const i=(P.w+d*k+10)%5;if(P.own[i]&&(P.ammo[i]||P.res[i])){setWeapon(i);return;}}}
function reload(){
  const i=P.w; if(P.rel>0||P.ammo[i]>=magSize(i)||P.res[i]<=0)return;
  P.rel=WEAP[i].rel*S.reload; P.relT=P.rel; snd('reload');puff(P.x,.9,P.z,'#2b2b2b',1,1.5,.14,2);
}
function fire(){
  const i=P.w,w=WEAP[i];
  if(P.cd>0||P.rel>0)return;
  if(P.ammo[i]<=0){if(P.res[i]>0)reload();else setWeapon(0);return;}
  P.cd=w.rate*S.rate; P.ammo[i]--;
  if(G.free&&G.free.inf){P.ammo[i]=magSize(i);if(i)P.res[i]=WEAP[i].max;}
  const n=w.n+S.multi;
  for(let k=0;k<n;k++){
    const fan=S.multi&&w.n===1?(k-(n-1)/2)*.09:0;
    shoot(P.x+Math.cos(P.ang)*(.3+MUZ[i]*.9),P.z+Math.sin(P.ang)*(.3+MUZ[i]*.9),P.ang+fan+rnd(-w.spread,w.spread),{
      speed:w.speed*rnd(.92,1.08),life:w.life,dmg:w.dmg*S.dmg*(1+P.lvl[i]*.25),pierce:(w.pierce||0)+S.pierce,bounce:w.flame?0:S.bounce,
      flame:w.flame,size:w.flame?.45:i===3?.2:.14,color:w.flame?pick([0xff5a1a,0xffa21a,0xffd23f]):0});
  }
  P.kick=w.flame?.3:1;
  if(!w.flame){P.flT=.055;puff(P.x+Math.cos(P.ang)*(.3+MUZ[i]),1,P.z+Math.sin(P.ang)*(.3+MUZ[i]),'#ffe27a',3,2,.18);puff(P.x+Math.cos(P.ang)*.3,1.1,P.z+Math.sin(P.ang)*.3,'#d9b13b',1,2.4,.07,2.5);G.shake=Math.max(G.shake,i===2||i===3?.3:.08);P.x-=Math.cos(P.ang)*(i===2?.15:.02);P.z-=Math.sin(P.ang)*(i===2?.15:.02);}
  snd(w.id);
  if(!P.ammo[i]){if(P.res[i]>0)reload();else setWeapon(0);}
}
function throwNade(){
  if(state!=='play'||!P||P.nades<=0)return;
  P.nades--;
  let tx,tz;
  if(isTouch){const t=nearest(11);tx=t?t.x:P.x+Math.cos(P.ang)*7;tz=t?t.z:P.z+Math.sin(P.ang)*7;}
  else{const a=aimPoint();tx=a.x;tz=a.z;}
  const d=Math.hypot(tx-P.x,tz-P.z); if(d>11){tx=P.x+(tx-P.x)*11/d;tz=P.z+(tz-P.z)*11/d;}
  const m=new THREE.Mesh(DG.nade,DM.nade);scene.add(m);
  nades.push({m,x0:P.x,z0:P.z,x1:clamp(tx,-HW,HW),z1:clamp(tz,-HD,HD),t:0});
  snd('dash');
}
function dash(){
  if(state!=='play'||!P||P.dash>0)return;
  P.dash=S.dash;P.dashT=.18;P.inv=.3;snd('dash');puff(P.x,.3,P.z,'#f4ead2',10,3,.2,1);
}
const ray=new THREE.Raycaster(), plane=new THREE.Plane(new THREE.Vector3(0,1,0),-1), hitV=new THREE.Vector3();
function aimPoint(){
  ray.setFromCamera({x:mouse.x/innerWidth*2-1,y:-mouse.y/innerHeight*2+1},camera);
  return ray.ray.intersectPlane(plane,hitV)||hitV.set(P.x+1,0,P.z);
}
function nearest(max,needSight){
  let b=null,bd=max;
  for(const e of enemies){const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<bd&&(!needSight||sees(P.x,P.z,e.x,e.z))){bd=d;b=e;}}
  return b;
}

function updatePlayer(dt){
  let mx=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+stick.mx;
  let mz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+stick.my;
  const l=Math.hypot(mx,mz); if(l>1){mx/=l;mz/=l;}
  if(l>.1){P.dx=mx/Math.hypot(mx,mz);P.dz=mz/Math.hypot(mx,mz);}
  let shooting=mouse.down;
  if(isTouch){
    const al=Math.hypot(stick.ax,stick.ay);
    if(al>.25){
      P.ang=Math.atan2(stick.ay,stick.ax);shooting=true;
      for(const e of enemies){const a=Math.atan2(e.z-P.z,e.x-P.x);if(Math.abs(angDiff(a,P.ang))<.22&&Math.hypot(e.x-P.x,e.z-P.z)<14){P.ang=a;break;}}
    }else{shooting=false;if(l>.1)P.ang=Math.atan2(mz,mx);}
  }else{const a=aimPoint();P.ang=Math.atan2(a.z-P.z,a.x-P.x);}
  const sp=S.speed*(P.dashT>0?3.6:1);
  if(P.dashT>0){mx=P.dx;mz=P.dz;P.dashT-=dt;}
  const step=Math.ceil(sp*dt/.3);
  for(let i=0;i<step;i++){P.x+=mx*sp*dt/step;P.z+=mz*sp*dt/step;collide(P,.5);}
  P.walk+=l>.1?dt*12:0;
  P.cd-=dt;P.dash-=dt;P.inv-=dt;
  if(P.rel>0){P.rel-=dt;if(P.rel<=0){const i=P.w,need=magSize(i)-P.ammo[i],take=Math.min(need,P.res[i]);P.ammo[i]+=take;if(i)P.res[i]-=take;}}
  if(shooting)fire();
  if(S.regen)P.hp=Math.min(S.maxhp,P.hp+S.regen*dt);
  const ddx=P.x-P.lx,ddz=P.z-P.lz,mv=Math.hypot(ddx,ddz);P.lx=P.x;P.lz=P.z;
  const sb=Math.sin(P.wp);P.wp+=mv*3;
  if(mv>.03&&sb*Math.sin(P.wp)<0&&P.dashT<=0)puff(P.x,.08,P.z,'#d9cfa8',2,1.1,.15,.6);
  P.kick=Math.max(0,P.kick-dt*8);P.flT-=dt;P.flinch-=dt;P.swap=Math.max(0,P.swap-dt*5);
  const w=P.w,dirx=Math.cos(P.ang),dirz=Math.sin(P.ang),t=performance.now()/1000,idle=mv<.004;
  const p0=project(P.x,1,P.z),p1=project(P.x+dirx,1,P.z+dirz);
  const sa=Math.atan2(-(p1[1]-p0[1]),p1[0]-p0[0]),lf=Math.cos(sa)<0;P.sa=sa;
  const fr=Math.floor((((P.wp/6.2832)%1)+1)%1*8)%8;
  P.s.material.map=P.art.f[lf?1:0][fr];
  const dsh=P.dashT>0;
  P.s.scale.set(P.bs[0]*(dsh?1.22:1),P.bs[1]*(dsh?.86:1)*(idle?1+Math.sin(t*2.6)*.012:1),1);
  const lean=clamp(ddx/Math.max(dt,.001)*.014,-.12,.12)+(P.flinch>0?-.1:0)+(dsh?.12*Math.sign(P.dx):0);
  P.rot+=(lean-P.rot)*Math.min(1,dt*14);
  P.s.material.rotation=P.rot;
  P.s.material.color.set(P.flinch>0?0xff8a7a:tint);
  P.s.position.set(P.x,0,P.z);P.sh.position.set(P.x+.2,.02,P.z-.12);
  const relk=P.rel>0?Math.sin(clamp(1-P.rel/(P.relT||1),0,1)*Math.PI):0,tilt=Math.max(relk,P.swap*.8);
  const gy=1.02+(idle?Math.sin(t*2.6)*.012:-Math.abs(Math.sin(P.wp))*.07)-.3*tilt,back=.2*P.kick,gd=.3-back,cs=lf?-1:1;
  P.gun.position.set(P.x+dirx*gd,gy,P.z+dirz*gd);
  P.gun.material.map=GUNTEX[w][lf?1:0];P.gun.center.set(lf?.764:.236,.5);
  P.gun.material.rotation=(lf?sa-Math.PI:sa)+cs*(.16*P.kick-.75*tilt);
  P.gun.material.color.set(P.flinch>0?0xff9a8a:tint);
  const blink=P.inv>0&&(performance.now()/60|0)%2?.5:1;
  P.s.material.opacity=blink;P.gun.material.opacity=blink;
  const fv=P.flT>0&&!WEAP[w].flame;P.fl.visible=fv;
  if(fv){const L=MUZ[w]+.1-back;P.fl.position.set(P.x+dirx*gd+Math.cos(sa)*L,gy+Math.sin(sa)*L*.577,P.z+dirz*gd-Math.sin(sa)*L*.817);const sc=rnd(.55,.95);P.fl.scale.set(sc,sc,1);P.fl.material.rotation=rnd(0,6);}
}
const angDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));

