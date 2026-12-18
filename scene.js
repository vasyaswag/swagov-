/* ---------- сцена ---------- */
const renderer=new THREE.WebGLRenderer({canvas:$('gl'),antialias:true});
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x8a6a48); scene.fog=new THREE.Fog(0x8a6a48,60,100);
const camera=new THREE.PerspectiveCamera(45,1,.5,200);
const hemi=new THREE.HemisphereLight(0xfff6e0,0x6b4d30,.66); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,.45); sun.position.set(-8,20,10); scene.add(sun);
function resize(){
  renderer.setPixelRatio(+save.q?Math.min(devicePixelRatio||1,2):1);
  renderer.setSize(innerWidth,innerHeight,false); camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
}
addEventListener('resize',resize); resize();

function paperTex(base,dots,n,rep){
  const c=cv(256,256),g=c.getContext('2d'); g.fillStyle=base; g.fillRect(0,0,256,256);
  for(let i=0;i<n;i++){g.fillStyle=pick(dots);g.fillRect(Math.random()*256,Math.random()*256,rnd(1,5),rnd(1,2));}
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep,rep); return t;
}
const lam=(o)=>new THREE.MeshLambertMaterial(typeof o==='number'?{color:o}:o);
const cardT=paperTex('#c59b68',['#b88c58','#d3ad7c','#a87c4b'],900,1);
const M={card:lam({map:cardT}),card2:lam({map:cardT,color:0xd8c0a0}),roof:lam(0xa8432f),roof2:lam(0x59633a),dark:lam(0x3a2c1e),
  crate:lam({map:cardT,color:0xc89060}),tape:lam(0xe6d49a),bag:lam(0xb9a675),trunk:lam(0x7a5433),leaf:lam(0x6d8a3a),barrel:lam(0xc23b2a),white:lam(0xf4ead2)};
/* геометрии общие по размерам: удаление предметов и бочек не копит буферы в памяти видеокарты */
const boxGeos=new Map();
function boxGeo(w,h,d){const k=w+'x'+h+'x'+d;let g=boxGeos.get(k);if(!g){g=new THREE.BoxGeometry(w,h,d);boxGeos.set(k,g);}return g;}
function box(w,h,d,m,x,y,z,parent){const b=new THREE.Mesh(boxGeo(w,h,d),m);b.position.set(x,y,z);(parent||scene).add(b);return b;}

/* мир локации живёт в группе locWorld и пересобирается целиком (см. setLoc) */
const locWorld=new THREE.Group(); scene.add(locWorld);
const table=new THREE.Mesh(new THREE.PlaneGeometry(160,130),M.dark);
table.rotation.x=-Math.PI/2; table.position.y=-.6; scene.add(table);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,HD*2),M.dark);
ground.rotation.x=-Math.PI/2; ground.position.y=.001; scene.add(ground);

const blobTex=(()=>{const c=cv(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(0,0,0,.7)');gr.addColorStop(.55,'rgba(0,0,0,.32)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const blobGeo=new THREE.CircleGeometry(1,24), blobMat=new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false});
const rings=[],scorches=[],ringGeo=new THREE.RingGeometry(.8,1,40),scorchMat=new THREE.MeshBasicMaterial({map:blobTex,color:0x2a1c10,transparent:true,opacity:.6,depthWrite:false});
function ring(x,z,r){
  if(rings.length>14){const o=rings.shift();scene.remove(o.m);o.m.material.dispose();}
  const m=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:0xffe2a8,transparent:true,opacity:.7,depthWrite:false,side:THREE.DoubleSide}));
  m.rotation.x=-Math.PI/2;m.position.set(x,.08,z);scene.add(m);rings.push({m,t:.45,max:.45,r});
}
function scorch(x,z,r){
  if(scorches.length>22)scene.remove(scorches.shift());
  const m=new THREE.Mesh(blobGeo,scorchMat);m.rotation.x=-Math.PI/2;m.position.set(x,.012,z);m.scale.setScalar(r*(.8+Math.random()*.4));scene.add(m);scorches.push(m);
}
function blob(r){const m=new THREE.Mesh(blobGeo,blobMat);m.rotation.x=-Math.PI/2;m.scale.setScalar(r);m.position.y=.02;scene.add(m);return m;}

/* препятствия: прямоугольники в плоскости XZ */
const obstacles=[];
function addObs(o){obstacles.push(o);return o;}
/* ---------- локации ---------- */
/* материалы локаций; формы кэшируются, поэтому смена локации не копит буферы в видеопамяти */
const LX={stone:lam(0xa8a294),path:lam(0xd8c79a),wood:lam(0x9a6a3c),dirt:lam(0x6b4d30),pink:lam(0xd9728a),yel:lam(0xe8c24a),brick:lam(0x8a4a2a),bush:lam(0x587a30),straw:lam(0xd3b45e),
  steel:lam(0x6d737a),conc:lam(0x9a9488),cRed:lam(0xa8432f),cBlue:lam(0x3f6a80),cOlive:lam(0x59633a),cRust:lam(0x9a5a2a),hazard:lam(0xe0b43a),glass:lam(0x9fc2c6),
  rail:lam(0x4a4440),sleep:lam(0x5a3f28),coal:lam(0x2c2a2a),snow:lam(0xf4f1ea),ice:lam(0xa9cbd6),fir:lam(0x3f5d38),fire:lam(0xe8892a),log:lam(0x8a5a30)};
const shapeGeos=new Map();
function shapeGeo(k,mk){let g=shapeGeos.get(k);if(!g){g=mk();shapeGeos.set(k,g);}return g;}
const Lbx=(w,h,d,m,x,y,z,p)=>box(w,h,d,m,x,y,z,p||locWorld);
function Lcone(r,h,x,y,z,m,seg,p){const c=new THREE.Mesh(shapeGeo('c'+r+'|'+h+'|'+seg,()=>new THREE.ConeGeometry(r,h,seg||7)),m);c.position.set(x,y,z);(p||locWorld).add(c);return c;}
function Lcyl(r,h,x,y,z,m,seg,p){const c=new THREE.Mesh(shapeGeo('y'+r+'|'+h+'|'+seg,()=>new THREE.CylinderGeometry(r,r,h,seg||12)),m);c.position.set(x,y,z);(p||locWorld).add(c);return c;}
function Lball(r,x,y,z,m){const c=new THREE.Mesh(shapeGeo('b'+r,()=>new THREE.SphereGeometry(r,8,6)),m);c.position.set(x,y,z);locWorld.add(c);return c;}
/* картонное основание и бортик по краю стола */
function Lframe(fm){
  Lbx(HW*2+1,.5,HD*2+1,M.card,0,-.27,0);
  for(let x=-HW;x<=HW;x+=2){Lbx(1.7,.7,.15,fm,x,.35,-HD-.4);Lbx(1.7,.35,.15,fm,x,.18,HD+.4);}
  for(let z=-HD+1;z<HD;z+=2){Lbx(.15,.6,1.7,fm,-HW-.4,.3,z);Lbx(.15,.6,1.7,fm,HW+.4,.3,z);}
}
function house(x,z,roof){
  const g=new THREE.Group(); g.position.set(x,0,z); locWorld.add(g);
  box(5,2,3.6,M.card,0,1,0,g); box(5.4,.25,2.2,roof,0,2.35,-.95,g).rotation.x=-.38; box(5.4,.25,2.2,roof,0,2.35,.95,g).rotation.x=.38;
  box(.9,1.3,.06,M.dark,0,.65,1.82,g); box(.8,.7,.06,M.white,-1.5,1.2,1.82,g); box(.8,.7,.06,M.white,1.5,1.2,1.82,g); box(.3,.15,.07,M.tape,0,1.7,1.83,g);
  box(.55,1.2,.55,LX.brick,1.7,2.9,-.9,g); box(.7,.12,.7,M.dark,1.7,3.55,-.9,g);
  box(1.3,.1,.7,LX.stone,0,.05,2.2,g);
  [-1.5,1.5].forEach(sx=>{box(1,.16,.3,LX.wood,sx,.7,1.98,g);box(.85,.14,.22,sx<0?LX.pink:LX.yel,sx,.84,1.98,g);});
  addObs({x,z,hw:2.5,hd:1.8,solid:1});
}
function crate(x,z){Lbx(1.6,1.3,1.6,M.crate,x,.65,z);Lbx(1.65,.08,.35,M.tape,x,1.31,z);addObs({x,z,hw:.8,hd:.8});}
function bags(x,z,len,vert){
  for(let i=0;i<len;i++)for(let j=0;j<2;j++){
    const o=i-(len-1)/2+(j?.15:-.15); Lbx(vert?.8:.95,.4,vert?.95:.8,M.bag,x+(vert?0:o),.2+j*.4,z+(vert?o:0));
  }
  addObs({x,z,hw:vert?.45:len/2,hd:vert?len/2:.45});
}
function tree(x,z){
  Lbx(.5,1.4,.5,M.trunk,x,.7,z);
  [[1.3,1.5,1.7],[1,1.3,2.5],[.65,1,3.2]].forEach(l=>Lcone(l[0],l[1],x,l[2],z,M.leaf,7));
  addObs({x,z,hw:.4,hd:.4,solid:1});
}

/* 1. Двор: дома с трубами и цветочными ящиками, дорожки, грядки, колодец, стог */
function buildYard(){
  house(-13,-8,M.roof); house(13,-8,M.roof2); house(-13,8,M.roof2); house(13,8,M.roof);
  [[-13,-8],[13,-8],[-13,8],[13,8]].forEach(h=>{for(let i=0;i<5;i++)Lbx(1.2,.04,.8,LX.path,h[0]+(i%2?.12:-.12),.03,h[1]+2.9+i*1.1);});
  [[-5.5,-3.5],[-3.9,-3.5],[5.5,3.5],[5.5,5.1],[6,-9],[-6,9],[18,0],[-18,0]].forEach(p=>crate(p[0],p[1]));
  bags(0,-6,5); bags(0,6,5); bags(-8.5,1,4,1); bags(8.5,-1,4,1);
  [[-20,-13],[20,-13],[-20,11],[20,12],[-7,-12.5],[8,12]].forEach(p=>tree(p[0],p[1]));
  [[-17.5,-5],[17.5,-5],[-17.5,11],[17.5,11]].forEach(p=>{Lbx(2.6,.14,1.1,LX.dirt,p[0],.07,p[1]);for(let i=0;i<5;i++)Lbx(.3,.3,.3,i%2?LX.pink:LX.yel,p[0]-1+i*.5,.28,p[1]+(i%2?.2:-.2));});
  [[-9.8,-6.2],[9.8,-6.2],[-9.8,6.2],[9.8,6.2]].forEach(p=>{Lball(.7,p[0],.6,p[1],LX.bush);addObs({x:p[0],z:p[1],hw:.55,hd:.55});});
  /* колодец */
  Lcyl(.9,.9,10,.45,-13.2,LX.stone,10); Lbx(.12,1.8,.12,LX.wood,9.3,1.35,-13.2); Lbx(.12,1.8,.12,LX.wood,10.7,1.35,-13.2);
  Lbx(1.2,.12,1.5,M.roof,9.65,2.4,-13.2).rotation.z=.5; Lbx(1.2,.12,1.5,M.roof,10.35,2.4,-13.2).rotation.z=-.5;
  addObs({x:10,z:-13.2,hw:.9,hd:.9,solid:1});
  /* стог и почтовый ящик */
  Lcone(1.4,1.8,-2,.9,13.5,LX.straw,9); addObs({x:-2,z:13.5,hw:1.1,hd:1.1});
  Lbx(.12,1.1,.12,LX.wood,-9.5,.55,-4.6); Lbx(.5,.35,.35,M.barrel,-9.5,1.2,-4.6);
}

/* 2. Склад: контейнеры, паллеты, погрузчик, прожекторы, будка охраны */
function shipCont(x,z,m,vert){
  const L=5.6,g=new THREE.Group(); g.position.set(x,0,z); if(vert)g.rotation.y=Math.PI/2; locWorld.add(g);
  box(L,2.2,2.2,m,0,1.1,0,g);
  for(let i=-3;i<=3;i++)box(.14,2.1,2.3,LX.steel,i*.75,1.1,0,g);
  box(.06,1.9,2,LX.steel,L/2+.02,1.1,0,g); box(.08,1.5,.1,LX.hazard,L/2+.06,1.1,-.3,g); box(.08,1.5,.1,LX.hazard,L/2+.06,1.1,.3,g);
  addObs({x,z,hw:vert?1.1:L/2,hd:vert?L/2:1.1,solid:1});
}
function pallet(x,z){Lbx(1.4,.14,1.4,LX.wood,x,.07,z);Lbx(1.2,1,1.2,M.crate,x,.65,z);Lbx(1.25,.06,.3,M.tape,x,1.17,z);addObs({x,z,hw:.7,hd:.7});}
function buildDepot(){
  [[-15,-10,LX.cRed],[-6,-10,LX.cBlue],[6,-10,LX.cOlive],[15,-10,LX.cRust]].forEach(c=>shipCont(c[0],c[1],c[2],0));
  [[-14,10,LX.cBlue],[-5,10,LX.cRust],[5,10,LX.cRed],[14,10,LX.cOlive]].forEach(c=>shipCont(c[0],c[1],c[2],1));
  for(let x=-18;x<=18;x+=3)Lbx(1.4,.03,.18,LX.hazard,x,.02,0);
  [[-9,-5.6],[-7.4,-5.6],[9,3.5],[10.6,3.5],[18.5,-1],[-18.5,1]].forEach(p=>pallet(p[0],p[1]));
  /* погрузчик */
  Lbx(1.6,.8,1,LX.hazard,-11,.6,3.5); Lbx(.12,1.2,.9,LX.steel,-10.1,1.4,3.5); Lbx(.9,.08,.12,LX.steel,-9.7,.3,3.2); Lbx(.9,.08,.12,LX.steel,-9.7,.3,3.8);
  Lbx(.08,1,.08,LX.steel,-11.6,1.5,3.1); Lbx(.08,1,.08,LX.steel,-11.6,1.5,3.9); Lbx(1.1,.08,1,LX.steel,-11.3,2,3.5);
  addObs({x:-11,z:3.5,hw:.9,hd:.6});
  /* прожекторы */
  [[-20,-14],[20,-14],[-20,14],[20,14]].forEach(p=>{Lcyl(.18,5,p[0],2.5,p[1],LX.steel,8);Lbx(.9,.35,.5,LX.hazard,p[0],5.1,p[1]);addObs({x:p[0],z:p[1],hw:.25,hd:.25,solid:1});});
  /* будка охраны со шлагбаумом */
  Lbx(2.4,2.1,2,LX.conc,19,1.05,-5); Lbx(1.2,.7,.06,LX.glass,19,1.4,-3.98); Lbx(2.8,.15,2.4,M.dark,19,2.18,-5);
  Lbx(3,.12,.12,M.barrel,16.2,1,-3.6); Lbx(.2,1,.2,LX.steel,17.8,.5,-3.6);
  addObs({x:19,z:-5,hw:1.2,hd:1,solid:1});
}

/* 3. Станция: рельсы, вагоны, паровоз, вокзал, водонапорная башня */
function Ltrack(z){
  for(let x=-HW+.6;x<HW;x+=1.3)Lbx(.5,.1,3,LX.sleep,x,.07,z);
  Lbx(HW*2,.12,.14,LX.rail,0,.2,z-.75); Lbx(HW*2,.12,.14,LX.rail,0,.2,z+.75);
}
function Lwheels(g,xs,y,zz,r){xs.forEach(dx=>[-1,1].forEach(s=>{Lcyl(r,.18,dx,y,s*zz,LX.coal,10,g).rotation.x=Math.PI/2;}));}
function wagon(x,z,m,L){
  const g=new THREE.Group(); g.position.set(x,0,z); locWorld.add(g);
  box(L,.3,2.2,LX.coal,0,.45,0,g); box(L-.2,1.8,2,m,0,1.5,0,g); box(L+.1,.16,2.2,LX.steel,0,2.46,0,g);
  [-1,1].forEach(s=>{box(1.6,1.5,.06,LX.wood,0,1.4,s*1.02,g);box(.08,1.6,.08,LX.steel,.9,1.4,s*1.06,g);});
  Lwheels(g,[-L/2+.9,L/2-.9],.4,.85,.4);
  addObs({x,z,hw:L/2,hd:1.1,solid:1});
}
function loco(x,z){
  const g=new THREE.Group(); g.position.set(x,0,z); locWorld.add(g);
  box(7.5,.4,2.2,LX.coal,0,.5,0,g); Lcyl(.95,5,-.8,1.7,0,LX.coal,14,g).rotation.z=Math.PI/2;
  box(2,2.2,2.1,LX.cRed,2.8,1.9,0,g); box(2.3,.15,2.4,M.dark,2.8,3.05,0,g); box(.06,.6,.7,LX.glass,3.82,2.2,0,g);
  Lcyl(.28,1.1,-2.8,2.9,0,LX.coal,10,g); Lcyl(.34,.2,-2.8,3.5,0,LX.hazard,10,g); box(.4,.4,2,LX.hazard,-3.9,.6,0,g);
  Lwheels(g,[-2.6,-.8,1,2.8],.5,.85,.5);
  addObs({x,z,hw:3.75,hd:1.1,solid:1});
}
function buildStation(){
  Ltrack(-10); Ltrack(10);
  wagon(-14,-10,LX.cRed,6); wagon(-4,-10,LX.cOlive,6); wagon(11,-10,LX.cBlue,6);
  wagon(-10,10,LX.cRust,6); wagon(1,10,LX.cBlue,6); loco(14,10);
  /* вокзал и платформа */
  Lbx(2,.22,12,LX.conc,-15.4,.11,0);
  Lbx(4,2.4,5.5,M.card2,-19.5,1.2,0); Lbx(4.4,.25,2.1,M.roof,-19.5,2.7,-1.2).rotation.x=-.38; Lbx(4.4,.25,2.1,M.roof,-19.5,2.7,1.2).rotation.x=.38;
  Lbx(.06,1.3,.9,M.dark,-17.47,.65,0); Lbx(.06,.7,.8,M.white,-17.47,1.4,-1.9); Lbx(.06,.7,.8,M.white,-17.47,1.4,1.9); Lbx(.06,.5,.5,M.tape,-17.47,2.1,0);
  addObs({x:-19.5,z:0,hw:2,hd:2.75,solid:1});
  /* водонапорная башня */
  [[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]].forEach(o=>Lbx(.2,3,.2,LX.wood,19+o[0],1.5,-1+o[1]));
  Lcyl(1.5,1.8,19,3.9,-1,LX.log,14); Lcone(1.7,.9,19,5.25,-1,LX.coal,12);
  addObs({x:19,z:-1,hw:1.1,hd:1.1,solid:1});
  /* семафоры и ящики */
  [[8,-6.5],[-8,6.5]].forEach(p=>{Lcyl(.12,3,p[0],1.5,p[1],LX.steel,6);Lbx(.3,.9,.3,LX.coal,p[0],3.1,p[1]);Lball(.14,p[0],3.3,p[1]+.18,M.barrel);addObs({x:p[0],z:p[1],hw:.2,hd:.2});});
  crate(-12,3); crate(12,-3.5);
}

/* 4. Лесная застава: снег, ели, ледяной пруд, сруб, костёр, вышка */
function fir(x,z,s){
  s=s||1; Lbx(.45*s,1.1*s,.45*s,M.trunk,x,.55*s,z);
  [[1.5,1.6,1.7],[1.15,1.4,2.6],[.8,1.2,3.4]].forEach(l=>{Lcone(l[0]*s,l[1]*s,x,l[2]*s,z,LX.fir,8);Lcone(l[0]*.4*s,l[1]*.38*s,x,(l[2]+.31*l[1])*s,z,LX.snow,8);});
  addObs({x,z,hw:.45*s,hd:.45*s,solid:1});
}
function buildForest(){
  [[-20,-13],[-17,-9],[-20,-2],[-19.5,5],[-20,12],[-14,14],[-9,13.5],[-2,14],[7,13.5],[14,14],[20,12],[20.5,5],[19.5,-4],[20,-13],[8,-14],[-3,-13.5],[-9,-13]].forEach(p=>fir(p[0],p[1],1+((p[0]*7+p[1]*3)&3)*.08));
  /* ледяной пруд */
  Lcyl(3.9,.04,-7,.03,3.5,LX.snow,24); Lcyl(3.6,.05,-7,.05,3.5,LX.ice,24);
  /* сруб */
  const g=new THREE.Group(); g.position.set(14,0,-8); locWorld.add(g);
  box(5.2,2.1,3.6,LX.log,0,1.05,0,g); for(let i=0;i<5;i++)box(5.3,.08,3.7,M.trunk,0,.3+i*.4,0,g);
  box(5.6,.3,2.2,LX.snow,0,2.4,-.95,g).rotation.x=-.38; box(5.6,.3,2.2,LX.snow,0,2.4,.95,g).rotation.x=.38;
  box(.9,1.3,.06,M.dark,0,.65,1.82,g); box(.8,.7,.06,LX.yel,-1.5,1.2,1.82,g); box(.8,.7,.06,LX.yel,1.5,1.2,1.82,g);
  box(.6,1.3,.6,LX.stone,1.7,2.9,-.9,g); Lball(.35,15.7,4.3,-8.9,LX.snow);
  addObs({x:14,z:-8,hw:2.6,hd:1.8,solid:1});
  /* костёр */
  for(let i=0;i<6;i++){const a=i*Math.PI/3;Lbx(.3,.22,.3,LX.stone,Math.cos(a)*.7,.11,-8.5+Math.sin(a)*.7);}
  Lcone(.35,.9,0,.6,-8.5,LX.fire,6); Lcone(.2,.6,0,.5,-8.5,LX.yel,6); addObs({x:0,z:-8.5,hw:.6,hd:.6});
  /* мешки, снеговик, поленницы */
  bags(3,7,5); bags(7,-4,4,1); bags(-12,-4,4,1);
  Lball(.7,5,.7,3,LX.snow); Lball(.5,5,1.7,3,LX.snow); Lball(.32,5,2.4,3,LX.snow); Lcone(.07,.35,5.3,2.35,3,LX.fire,5).rotation.z=-Math.PI/2; addObs({x:5,z:3,hw:.5,hd:.5});
  [[-15,8],[16,6]].forEach(p=>{for(let i=0;i<3;i++)Lcyl(.3,2.2,p[0],.3+(i?.45:0),p[1]+(i===2?0:(i?-.3:.3)),LX.log,8).rotation.z=Math.PI/2;addObs({x:p[0],z:p[1],hw:1.2,hd:.7});});
  /* смотровая вышка */
  [[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]].forEach(o=>Lbx(.25,3.5,.25,M.trunk,18+o[0],1.75,9+o[1]));
  Lbx(2.4,.2,2.4,LX.wood,18,3.5,9); Lbx(2.2,1.2,2.2,LX.log,18,4.2,9); Lbx(2.7,.2,2.7,LX.snow,18,4.9,9);
  addObs({x:18,z:9,hw:1.1,hd:1.1,solid:1});
}

const LOCS=[
  {name:'Двор',need:0,sky:0x8a6a48,table:['#8a6a48',['#7b5c3d','#977655']],ground:['#b7ae6c',['#a59c58','#c6bd7e','#8f9a4e','#c5a96c']],fence:M.card2,build:buildYard,barrels:[[-3,3],[3,-3],[-10,-2.5],[10,2.5],[0,-11],[0,11]]},
  {name:'Склад',need:5,sky:0x5f574c,table:['#5f574c',['#524b41','#6c6458']],ground:['#a8a090',['#968e7e','#b8b0a0','#8a8272','#c0b498']],fence:LX.steel,build:buildDepot,barrels:[[-3,3],[3,-3],[-14,-2],[13,2.5],[0,-6],[0,6]]},
  {name:'Станция',need:10,sky:0x6a5a48,table:['#6a5a48',['#5c4d3c','#78675a']],ground:['#9c9486',['#8c8478','#aca498','#7e776a','#b4a98e']],fence:LX.sleep,build:buildStation,barrels:[[-3,3],[3,-3],[-9,-3],[9,3],[0,-6.5],[0,6.5]]},
  {name:'Лесная застава',need:15,sky:0x7d8a8f,table:['#7d8a8f',['#6e7b80','#8c999e']],ground:['#e9e6dc',['#d8d6cc','#f7f6f0','#c9d2d6','#dfe3e0']],fence:LX.wood,build:buildForest,barrels:[[-1,3],[3.5,-2],[-12,-1],[11,2],[-4,-12],[4,10]]}
];
let LOC=LOCS[0], locIdx=-1;
/* пересобрать мир под локацию; закрытая локация заменяется на ближайшую открытую */
function setLoc(i){
  i=clamp(i|0,0,Math.min(LOCS.length-1,save.locMax|0));
  if(i===locIdx)return;
  const first=locIdx<0; locIdx=i; LOC=LOCS[i];
  locWorld.remove(...locWorld.children); obstacles.length=0;
  if(!LOC.gm){LOC.gm=lam({map:paperTex(LOC.ground[0],LOC.ground[1],1400,4)});LOC.tm=lam({map:paperTex(LOC.table[0],LOC.table[1],1500,8)});}
  ground.material=LOC.gm; table.material=LOC.tm;
  Lframe(LOC.fence); LOC.build();
  scene.background.set(LOC.sky); scene.fog.color.set(LOC.sky);
  if(!first)gridDirty();
}
/* открытие по кампании: n пройденных волн */
function unlockLocs(done){
  let name=null;
  for(let i=(save.locMax|0)+1;i<LOCS.length;i++)if(done>=LOCS[i].need){save.locMax=i;name=LOCS[i].name;}
  if(name){store();fillLocSel();checkAchs();}
  return name;
}
const mloc=$('mloc');
function fillLocSel(){
  if(!mloc)return; mloc.innerHTML='';
  LOCS.forEach((l,i)=>{const o=document.createElement('option');o.value=i;const open=i<=(save.locMax|0);o.disabled=!open;o.textContent=open?l.name:'🔒 '+l.name+' — пройти '+l.need+' волн';mloc.appendChild(o);});
  mloc.value=clamp(save.loc|0,0,save.locMax|0);
}
if(mloc)mloc.onchange=function(){save.loc=+this.value;store();if(!P&&state==='menu'){clearWorld();setLoc(save.loc);demo();}};
fillLocSel();

const barrelGeo=new THREE.CylinderGeometry(.55,.55,1.2,12);
function spawnBarrels(){
  LOC.barrels.forEach(p=>{
    if(obstacles.some(o=>o.barrel&&o.x===p[0]&&o.z===p[1]))return;
    if(P&&Math.hypot(P.x-p[0],P.z-p[1])<2)return;
    if(obstacles.some(o=>!o.barrel&&Math.abs(p[0]-o.x)<o.hw+.6&&Math.abs(p[1]-o.z)<o.hd+.6))return;
    const m=new THREE.Mesh(barrelGeo,M.barrel);m.position.set(p[0],.6,p[1]);scene.add(m);
    box(1.14,.12,1.14,M.tape,0,.2,0,m);
    addObs({x:p[0],z:p[1],hw:.5,hd:.5,barrel:1,hp:30,mesh:m});
  });
  gridDirty();
}
setLoc(save.loc);

