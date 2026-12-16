/* ---------- пули и клочки (инстансы) ---------- */
const dummy=new THREE.Object3D(), tmpC=new THREE.Color();
function instanced(geo,n){
  const m=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),n);
  m.frustumCulled=false; dummy.scale.set(0,0,0); dummy.updateMatrix();
  for(let i=0;i<n;i++){m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,tmpC.set(0xffffff));}
  scene.add(m); return m;
}
const NB=700, NP=700;
const bMesh=instanced(new THREE.BoxGeometry(1,1,1),NB), pMesh=instanced(new THREE.PlaneGeometry(1,1),NP);
const bullets=Array.from({length:NB},()=>({on:0,hit:new Set()})), parts=Array.from({length:NP},()=>({on:0}));
let pi=0;
function puff(x,y,z,color,n,speed,size,up){
  if(!+save.q)n=Math.ceil(n/2);
  while(n-->0){
    const p=parts[pi]; p.on=1;p.x=x;p.y=y;p.z=z;p.vx=rnd(-1,1)*speed;p.vz=rnd(-1,1)*speed;p.vy=rnd(.2,1)*(up||speed);
    p.life=p.max=rnd(.35,.8);p.s=rnd(.5,1.3)*(size||.2);p.r=rnd(0,6);
    pMesh.setColorAt(pi,tmpC.set(color)); pi=(pi+1)%NP;
  }
  pMesh.instanceColor.needsUpdate=true;
}
function shoot(x,z,ang,o){
  const i=bullets.findIndex(b=>!b.on); if(i<0)return;
  const b=bullets[i];
  Object.assign(b,{on:1,x,z,vx:Math.cos(ang)*o.speed,vz:Math.sin(ang)*o.speed,life:o.life,dmg:o.dmg,foe:o.foe?1:0,pierce:o.pierce||0,bounce:o.bounce||0,flame:o.flame?1:0,size:o.size||.14,high:o.high?1:0});
  b.hit.clear();
  bMesh.setColorAt(i,tmpC.set(o.color||(o.foe?0xff4a2a:0xffe27a))); bMesh.instanceColor.needsUpdate=true;
}

