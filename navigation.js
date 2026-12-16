/* ---------- сетка и поиск пути ---------- */
const GW=HW*2, GH=HD*2, blocked=new Uint8Array(GW*GH), dist=new Int16Array(GW*GH), queue=new Int32Array(GW*GH);
let flowT=0;
function gridDirty(){
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){
    const x=i-HW+.5,z=j-HD+.5;
    blocked[j*GW+i]=obstacles.some(o=>Math.abs(x-o.x)<o.hw+.45&&Math.abs(z-o.z)<o.hd+.45)?1:0;
  }
  flowT=0;
}
const cell=(x,z)=>clamp(z+HD|0,0,GH-1)*GW+clamp(x+HW|0,0,GW-1);
const DIRS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function flow(){
  dist.fill(-1); let h=0,t=0; const s=cell(P.x,P.z); dist[s]=0; queue[t++]=s;
  while(h<t){
    const c=queue[h++],i=c%GW,j=c/GW|0;
    for(let k=0;k<4;k++){
      const a=i+DIRS[k][0],b=j+DIRS[k][1]; if(a<0||b<0||a>=GW||b>=GH)continue;
      const n=b*GW+a; if(dist[n]<0&&!blocked[n]){dist[n]=dist[c]+1;queue[t++]=n;}
    }
  }
}
function flowDir(e){
  const c=cell(e.x,e.z),i=c%GW,j=c/GW|0; let best=dist[c]<0?32000:dist[c],bx=0,bz=0;
  for(const d of DIRS){
    const a=i+d[0],b=j+d[1]; if(a<0||b<0||a>=GW||b>=GH)continue;
    if(d[0]&&d[1]&&(blocked[j*GW+a]||blocked[b*GW+i]))continue;
    const v=dist[b*GW+a]; if(v>=0&&v<best){best=v;bx=a-HW+.5-e.x;bz=b-HD+.5-e.z;}
  }
  if(!bx&&!bz){bx=P.x-e.x;bz=P.z-e.z;}
  const l=Math.hypot(bx,bz)||1; return [bx/l,bz/l];
}
function solidAt(x,z){for(const o of obstacles)if(Math.abs(x-o.x)<o.hw&&Math.abs(z-o.z)<o.hd)return o;return null;}
function sees(x1,z1,x2,z2){
  const n=Math.ceil(Math.hypot(x2-x1,z2-z1)/.4);
  for(let i=1;i<n;i++){const o=solidAt(x1+(x2-x1)*i/n,z1+(z2-z1)*i/n);if(o)return false;}
  return true;
}
function collide(e,r){
  for(const o of obstacles){
    const cx=clamp(e.x,o.x-o.hw,o.x+o.hw),cz=clamp(e.z,o.z-o.hd,o.z+o.hd);
    let dx=e.x-cx,dz=e.z-cz,d=Math.hypot(dx,dz);
    if(d>=r)continue;
    if(d>1e-4){e.x=cx+dx/d*r;e.z=cz+dz/d*r;}
    else{
      const px=o.hw+r-Math.abs(e.x-o.x),pz=o.hd+r-Math.abs(e.z-o.z);
      if(px<pz)e.x+=(e.x<o.x?-px:px);else e.z+=(e.z<o.z?-pz:pz);
    }
  }
  e.x=clamp(e.x,-HW+r,HW-r); e.z=clamp(e.z,-HD+r,HD-r);
}

