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

const table=new THREE.Mesh(new THREE.PlaneGeometry(160,130),lam({map:paperTex('#8a6a48',['#7b5c3d','#977655'],1500,8)}));
table.rotation.x=-Math.PI/2; table.position.y=-.6; scene.add(table);
box(HW*2+1,.5,HD*2+1,M.card,0,-.27,0);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(HW*2,HD*2),lam({map:paperTex('#b7ae6c',['#a59c58','#c6bd7e','#8f9a4e','#c5a96c'],1400,4)}));
ground.rotation.x=-Math.PI/2; ground.position.y=.001; scene.add(ground);
for(let x=-HW;x<=HW;x+=2){box(1.7,.7,.15,M.card2,x,.35,-HD-.4);box(1.7,.35,.15,M.card2,x,.18,HD+.4);}
for(let z=-HD+1;z<HD;z+=2){box(.15,.6,1.7,M.card2,-HW-.4,.3,z);box(.15,.6,1.7,M.card2,HW+.4,.3,z);}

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
function house(x,z,roof){
  const g=new THREE.Group(); g.position.set(x,0,z); scene.add(g);
  box(5,2,3.6,M.card,0,1,0,g); box(5.4,.25,2.2,roof,0,2.35,-.95,g).rotation.x=-.38; box(5.4,.25,2.2,roof,0,2.35,.95,g).rotation.x=.38;
  box(.9,1.3,.06,M.dark,0,.65,1.82,g); box(.8,.7,.06,M.white,-1.5,1.2,1.82,g); box(.8,.7,.06,M.white,1.5,1.2,1.82,g); box(.3,.15,.07,M.tape,0,1.7,1.83,g);
  addObs({x,z,hw:2.5,hd:1.8,solid:1});
}
house(-13,-8,M.roof); house(13,-8,M.roof2); house(-13,8,M.roof2); house(13,8,M.roof);
function crate(x,z){box(1.6,1.3,1.6,M.crate,x,.65,z);box(1.65,.08,.35,M.tape,x,1.31,z);addObs({x,z,hw:.8,hd:.8});}
[[-5.5,-3.5],[-3.9,-3.5],[5.5,3.5],[5.5,5.1],[6,-9],[-6,9],[18,0],[-18,0]].forEach(p=>crate(p[0],p[1]));
function bags(x,z,len,vert){
  for(let i=0;i<len;i++)for(let j=0;j<2;j++){
    const o=i-(len-1)/2+(j?.15:-.15); box(vert?.8:.95,.4,vert?.95:.8,M.bag,x+(vert?0:o),.2+j*.4,z+(vert?o:0));
  }
  addObs({x,z,hw:vert?.45:len/2,hd:vert?len/2:.45});
}
bags(0,-6,5); bags(0,6,5); bags(-8.5,1,4,1); bags(8.5,-1,4,1);
function tree(x,z){
  box(.5,1.4,.5,M.trunk,x,.7,z);
  [[1.3,1.5,1.7],[1,1.3,2.5],[.65,1,3.2]].forEach(l=>{const c=new THREE.Mesh(new THREE.ConeGeometry(l[0],l[1],7),M.leaf);c.position.set(x,l[2],z);scene.add(c);});
  addObs({x,z,hw:.4,hd:.4,solid:1});
}
[[-20,-13],[20,-13],[-20,11],[20,12],[-7,-12.5],[8,12]].forEach(p=>tree(p[0],p[1]));

const barrelGeo=new THREE.CylinderGeometry(.55,.55,1.2,12);
function spawnBarrels(){
  [[-3,3],[3,-3],[-10,-2.5],[10,2.5],[0,-11],[0,11]].forEach(p=>{
    if(obstacles.some(o=>o.barrel&&o.x===p[0]&&o.z===p[1]))return;
    if(P&&Math.hypot(P.x-p[0],P.z-p[1])<2)return;
    const m=new THREE.Mesh(barrelGeo,M.barrel);m.position.set(p[0],.6,p[1]);scene.add(m);
    box(1.14,.12,1.14,M.tape,0,.2,0,m);
    addObs({x:p[0],z:p[1],hw:.5,hd:.5,barrel:1,hp:30,mesh:m});
  });
  gridDirty();
}

