/* ---------- рисование спрайтов ---------- */
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function outlined(src){
  const w=src.width,h=src.height,white=cv(w,h),g=white.getContext('2d');
  g.drawImage(src,0,0); g.globalCompositeOperation='source-in'; g.fillStyle='#fffdf4'; g.fillRect(0,0,w,h);
  const out=cv(w,h),o=out.getContext('2d');
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;o.drawImage(white,Math.cos(a)*5,Math.sin(a)*5);}
  o.drawImage(src,0,0); return out;
}
function mirrored(src){const c=cv(src.width,src.height),g=c.getContext('2d');g.translate(src.width,0);g.scale(-1,1);g.drawImage(src,0,0);return c;}
function tex(c){const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;return t;}
function shade(hex,a){const n=parseInt(hex.slice(1),16);const f=v=>clamp(v+a,0,255)|0;return 'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')';}
function pack(cvs,atk,col){
  const f=[[],[]];let first=null;
  cvs.forEach((c,i)=>{const o=outlined(c);if(!i)first=o;f[0].push(tex(o));f[1].push(tex(mirrored(o)));});
  return {f,n:atk>=0?atk:cvs.length,atk,col,cv:first};
}
/* человечек с цикломом ходьбы: ph — фаза шага, atk — поза атаки/выстрела */
function figure(o,ph,atk){
  const c=cv(128,160),g=c.getContext('2d');
  const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  const C=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
  const skin=o.skin||'#f0c59a',boot=o.boot||'#33281c';
  const s1=Math.sin(ph),amp=atk?.35:.72;
  const drop=atk?2:34*(1-Math.cos(amp*Math.abs(s1)));
  const lean=atk?.08:.03+Math.sin(ph*2)*.012;
  const up=fn=>{g.save();g.translate(64,112+drop);g.rotate(lean);g.translate(-64,-112);fn();g.restore();};
  const leg=(hx,p,col)=>{
    const s=Math.sin(p),cc=Math.cos(p),t=-s*amp,bend=atk?.15:Math.max(0,cc)*.95;
    g.save();g.translate(hx,112+drop);g.rotate(t);R(-8,-3,16,20,col);C(0,17,7,col);g.translate(0,17);g.rotate(bend);R(-7,-2,14,19,col);g.restore();
    const ax=hx-17*Math.sin(t)-17*Math.sin(t+bend),ay=112+drop+17*Math.cos(t)+17*Math.cos(t+bend);
    g.save();g.translate(ax,ay);g.rotate(-(t+bend)*.5);R(-9,-4,24,10,boot);g.restore();
  };
  const dark=shade(o.pants,-28),bodyD=shade(o.body,-26);
  const melee={knife:1,katana:1,wrench:1};
  if(o.pack)up(()=>R(22,66,22,40,o.pack));
  leg(54,ph+Math.PI,dark);
  up(()=>{g.save();g.translate(56,78);g.rotate(atk?.25:-s1*.6);R(-6,-3,12,27,bodyD);C(0,27,5.5,skin);g.restore();});
  up(()=>{
    const ex=o.fat?7:0,tg=g.createLinearGradient(40-ex,0,88+ex,0);tg.addColorStop(0,shade(o.body,24));tg.addColorStop(.5,o.body);tg.addColorStop(1,shade(o.body,-36));
    R(40-ex,68,48+2*ex,50,tg);R(40-ex,68,48+2*ex,6,shade(o.body,22));R(40-ex,111,48+2*ex,7,bodyD);R(47-ex,78,3,26,shade(o.body,-16));
    if(o.vest){R(44-ex,70,17,38,o.vest);R(67+ex,70,17,38,o.vest);R(46-ex,92,13,10,shade(o.vest,-24));R(69+ex,92,13,10,shade(o.vest,-24));}
    if(o.pads){R(33-ex,64,19,12,shade(o.body,-38));R(76+ex,64,19,12,shade(o.body,-38));R(33-ex,64,19,3,shade(o.body,-12));R(76+ex,64,19,3,shade(o.body,-12));}
    R(40,104,48,8,'#4a3520');R(60,104,9,8,'#d9b13b');
    if(o.cross){R(55,82,18,6,'#d12');R(61,76,6,18,'#d12');}
    if(o.medals){C(52,84,5,'#e8c547');C(66,84,5,'#e8c547');R(30,68,20,9,'#e8c547');R(80,68,20,9,'#e8c547');}
    if(o.belt){g.strokeStyle='#4a3520';g.lineWidth=7;g.beginPath();g.moveTo(42,70);g.lineTo(86,110);g.stroke();C(52,80,8,'#2f3b22');C(66,93,8,'#2f3b22');C(79,104,8,'#2f3b22');}
    if(o.fold){for(let k=0;k<5;k++){const w=68+Math.sin(ph*2+k)*5;R(64-w/2,70+k*10,w,5,'#e8c98a');R(64-w/2+4,75+k*10,w-8,5,'#8a5a2a');}}
  });
  leg(74,ph,o.pants);
  up(()=>{
    if(o.scarf){R(42,68,44,10,o.scarf);g.fillStyle=o.scarf;g.beginPath();const w=Math.sin(ph*2)*4;g.moveTo(46,72);g.lineTo(34-w,88);g.lineTo(40-w*1.4,100);g.lineTo(52,80);g.fill();}
    g.save();g.translate(0,Math.sin(ph*2)*1.2+(atk?-1:0));
    const hg=g.createRadialGradient(56,36,3,64,46,30);hg.addColorStop(0,shade(skin,20));hg.addColorStop(1,shade(skin,-34));
    C(52,50,6,shade(skin,-26));C(64,46,26,hg);C(93,51,4.5,shade(skin,-10));
    if(o.beard){g.fillStyle=o.beard;g.beginPath();g.arc(72,54,18,.2,Math.PI-.2);g.fill();}
    if(o.hair){g.fillStyle=o.hair;g.beginPath();g.arc(64,42,26,Math.PI,0);g.lineTo(90,36);g.lineTo(40,36);g.fill();R(38,38,9,16,o.hair);}
    C(72,44,5,'#fff');C(86,44,5,'#fff');C(74,44,3,'#222');C(88,44,3,'#222');C(80,58,4,'rgba(210,90,70,.22)');
    if(atk)R(72,54,13,7,'#5a1a10');else R(72,57,13,3,'#8a4a35');
    if(o.angry){g.strokeStyle='#222';g.lineWidth=3;g.beginPath();g.moveTo(66,35);g.lineTo(77,39);g.moveTo(82,39);g.lineTo(91,35);g.stroke();}
    if(o.stache)R(70,52,20,5,o.stache);
    if(o.glasses){g.strokeStyle='#1a1a1a';g.lineWidth=2.5;g.beginPath();g.arc(72,44,7.5,0,7);g.moveTo(93.5,44);g.arc(86,44,7.5,0,7);g.moveTo(64.5,44);g.lineTo(54,46);g.stroke();}
    if(o.goggles){R(36,42,26,5,'#3a3a3a');R(60,40,38,10,'#3a3a3a');C(72,45,6,'#9fd8e8');C(87,45,6,'#9fd8e8');C(70,43,2,'#fff');C(85,43,2,'#fff');}
    const hs=o.hs||'helm',hc=o.hat;
    if(hs==='helm'||hs==='cap'){
      g.fillStyle=hc;g.beginPath();g.arc(64,38,hs==='cap'?28:30,Math.PI,0);g.fill();
      if(hs==='helm'){R(31,35,68,7,hc);R(31,35,68,3,shade(hc,18));}else{R(40,34,48,5,shade(hc,-14));R(66,34,40,7,shade(hc,-34));}
      if(o.cap){R(66,34,40,7,'#222');C(64,20,6,'#e8c547');}
    }else if(hs==='beanie'){
      g.fillStyle=hc;g.beginPath();g.arc(64,40,27,Math.PI,0);g.fill();R(37,34,54,8,shade(hc,-22));for(let k=0;k<4;k++)R(44+k*11,30,4,5,shade(hc,-30));C(64,12,6,'#f4ead2');
    }else if(hs==='cowboy'){
      R(24,34,80,6,'#7a5433');R(24,34,80,2,'#9a6a3c');R(44,12,40,23,'#8a5f38');R(44,28,40,5,'#3a2c1e');
    }else if(hs==='top'){
      R(34,34,60,6,'#262626');R(46,4,36,31,'#303030');R(46,26,36,5,'#c23b2a');
    }else if(hs==='crown'){
      R(42,26,44,10,'#e8c547');g.fillStyle='#e8c547';for(let k=0;k<4;k++){g.beginPath();g.moveTo(42+k*11,26);g.lineTo(47+k*11,12);g.lineTo(53+k*11,26);g.fill();}C(64,30,2.5,'#c23b2a');
    }
    if(o.band)R(36,26,56,7,o.band);
    if(o.cross){R(59,14,10,4,'#d12');R(62,11,4,10,'#d12');}
    if(o.mask){R(38,48,56,24,o.mask);R(70,41,26,8,skin);C(74,45,3,'#222');C(88,45,3,'#222');}
    g.restore();
    let hx=86,hy=96;
    if(o.gun){
      if(atk){if(melee[o.gun]){hx+=14;hy-=2;}else if(o.gun==='bomb'){hx+=6;hy-=8;}else hx-=6;}
      else{hy+=Math.sin(ph*2)*1.2;hx+=Math.cos(ph)*1.5;}
      g.strokeStyle=o.body;g.lineWidth=13;g.lineCap='round';g.beginPath();g.moveTo(74,80);g.lineTo(hx,hy);g.stroke();
      C(hx,hy,8,skin);
      g.save();g.translate(hx-86,hy-96);
      if(o.gun==='rifle'){R(56,88,66,9,'#3b3b3b');R(50,90,20,15,'#6b4a2b');R(84,97,8,14,'#3b3b3b');R(62,85,26,4,'#555');}
      if(o.gun==='long'){R(46,86,80,7,'#222');R(72,78,26,7,'#222');R(46,90,22,13,'#6b4a2b');R(76,79,4,5,'#7fd8ff');}
      if(o.gun==='mini'){R(44,84,72,24,'#2d2d2d');for(let k=0;k<3;k++)R(100,85+k*8,26,5,(k+Math.floor(ph*2))%2?'#8a8a8a':'#444');R(52,106,20,18,'#8a6a3f');}
      if(o.gun==='nade'){C(104,88,15,'#2f3b22');R(100,68,9,9,'#888');}
      if(o.gun==='knife'){R(92,86,9,12,'#6b4a2b');g.fillStyle='#d8dde0';g.beginPath();g.moveTo(98,86);g.lineTo(124,80);g.lineTo(100,98);g.fill();}
      if(o.gun==='katana'){g.strokeStyle='#e8eef0';g.lineWidth=6;g.beginPath();g.moveTo(88,94);if(atk)g.lineTo(128,84);else g.lineTo(124,44);g.stroke();R(80,92,18,7,'#222');}
      if(o.gun==='wrench'){R(84,88,32,9,'#9aa2a6');C(116,92,11,'#9aa2a6');R(114,88,14,8,'#c59b68');}
      if(o.gun==='bomb'){C(82,100,20,'#2b2b2b');R(78,74,8,10,'#888');C(84+Math.sin(ph*3)*2,70,5+Math.abs(Math.sin(ph*5))*2.5,'#ff8b1a');C(84,70,3,'#ffe27a');}
      if(atk&&(o.gun==='rifle'||o.gun==='long'||o.gun==='mini')){const mx={rifle:121,long:122,mini:124}[o.gun];C(mx,92,7,'#ffd23f');C(mx+3,92,4,'#fff');}
      g.restore();
    }else{
      g.save();g.translate(74,78);g.rotate(atk?-.5:s1*.6);R(-6,-3,12,27,o.body);C(0,27,5.5,skin);g.restore();
    }
    if(o.shield){R(80,60,36,84,'#8d9598');R(86,68,24,8,'#333');g.strokeStyle='#596063';g.lineWidth=4;g.strokeRect(82,62,32,80);}
  });
  g.globalCompositeOperation='source-atop';
  const vg=g.createLinearGradient(30,0,110,0);vg.addColorStop(0,'rgba(255,248,225,.16)');vg.addColorStop(.5,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(20,10,0,.24)');g.fillStyle=vg;g.fillRect(0,0,128,160);
  const bg=g.createLinearGradient(0,60,0,160);bg.addColorStop(0,'rgba(0,0,0,0)');bg.addColorStop(1,'rgba(20,10,0,.22)');g.fillStyle=bg;g.fillRect(0,0,128,160);
  g.globalCompositeOperation='source-over';
  return c;
}
function tankArt(i){
  const c=cv(256,180),g=c.getContext('2d');
  const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  const by=(i%2)*2;
  R(30,118,200,42,'#3d3528');
  for(let k=0;k<10;k++)R(30+((k*21+i*5)%196),155,9,4,'#2b241a');
  for(let k=0;k<5;k++){
    const x=52+k*39;g.fillStyle='#8a7a5a';g.beginPath();g.arc(x,140,17,0,7);g.fill();g.fillStyle='#3d3528';g.beginPath();g.arc(x,140,6,0,7);g.fill();
    g.strokeStyle='#3d3528';g.lineWidth=3;for(let b=0;b<4;b++){const a=b*Math.PI/2+i*Math.PI/8;g.beginPath();g.moveTo(x,140);g.lineTo(x+Math.cos(a)*14,140+Math.sin(a)*14);g.stroke();}
  }
  R(22,88+by,214,38,'#8b5a36');R(70,44+by,110,48,'#9c6a40');R(170,58+by,78,16,'#5d3b22');R(236,52+by,16,28,'#5d3b22');R(96,28+by,44,18,'#8b5a36');
  g.fillStyle='#f4ead2';g.font='bold 38px Impact';g.fillText('★',108,82+by);
  R(40,96+by,30,8,'#c59b68');R(180,100+by,36,8,'#c59b68');
  return c;
}
function turretArt(i){
  const c=cv(128,128),g=c.getContext('2d');
  const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  g.strokeStyle='#4a3520';g.lineWidth=9;g.beginPath();g.moveTo(58,70);g.lineTo(26,118);g.moveTo(62,70);g.lineTo(96,118);g.moveTo(60,70);g.lineTo(60,118);g.stroke();
  R(32,44,52,34,'#8b3b2b');R(80-i*6,52,40,9,'#333');R(80-i*6,66,40,9,'#333');R(40,34,26,12,'#59633a');R(44,54,12,12,i?'#fff':'#ffd23f');
  if(i){g.fillStyle='#ffd23f';g.beginPath();g.arc(118-6,57,7,0,7);g.arc(118-6,71,7,0,7);g.fill();}
  return c;
}
function heliArt(i){
  const c=cv(256,180),g=c.getContext('2d');
  const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  const a=i*Math.PI/4;
  g.fillStyle='rgba(40,40,40,.28)';g.beginPath();g.ellipse(128,26,122,8,0,0,7);g.fill();
  g.strokeStyle='#222';g.lineWidth=7;g.lineCap='round';
  for(let k=0;k<2;k++){const b=a+k*Math.PI/2;g.beginPath();g.moveTo(128-Math.cos(b)*118,26-Math.sin(b)*4);g.lineTo(128+Math.cos(b)*118,26+Math.sin(b)*4);g.stroke();}
  R(122,30,12,26,'#333');R(8,78,92,18,'#59633a');R(6,52,16,46,'#7a2a20');
  g.lineWidth=5;const tr=i*Math.PI/2;g.beginPath();g.moveTo(14+Math.cos(tr)*22,75+Math.sin(tr)*22);g.lineTo(14-Math.cos(tr)*22,75-Math.sin(tr)*22);g.stroke();
  g.fillStyle='#6d7a44';g.beginPath();g.ellipse(150,96,76,44,0,0,7);g.fill();
  g.fillStyle='#bfe0ea';g.beginPath();g.ellipse(190,86,30,22,0,0,7);g.fill();
  R(100,146,120,7,'#333');R(122,134,7,14,'#333');R(188,134,7,14,'#333');R(196,116,52,10,'#222');
  g.fillStyle='#f4ead2';g.font='bold 34px Impact';g.fillText('★',122,108);
  return c;
}
function shredderArt(i){
  const c=cv(256,256),g=c.getContext('2d');
  const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  const gap=[0,5,10,5][i],sh=[0,2,4,2][i];
  R(48,226,56,22,'#222');R(152,226,56,22,'#222');R(40,60,176,170,'#4a4e57');R(28,36,200,48,'#2b2e35');R(52,54,152,14,'#0b0b0b');
  for(let k=0;k<9;k++)R(56+k*17,66-((i*3+k*2)%9),9,30,'#f4ead2');
  const eye=i%2?'#ff7a3f':'#ff3b1f';
  R(70,112,40,26,eye);R(146,112,40,26,eye);R(86,118,12,14,'#ffe27a');R(158,118,12,14,'#ffe27a');
  g.fillStyle='#111';g.fillRect(62,160,132,48+gap);g.fillStyle='#d8dde0';
  for(let k=0;k<8;k++){g.beginPath();g.moveTo(62+k*16.5,160);g.lineTo(70+k*16.5,184);g.lineTo(78+k*16.5,160);g.fill();g.beginPath();g.moveTo(62+k*16.5,208+gap);g.lineTo(70+k*16.5,184+gap);g.lineTo(78+k*16.5,208+gap);g.fill();}
  R(8,90+sh,30,100,'#2b2e35');R(218,90-sh,30,100,'#2b2e35');
  return c;
}
/* внешность героя: выбор в save.ch {s,h,o}; поле a — id достижения, которое открывает предмет */
const SKINS=[{n:'Светлая',c:'#f0c59a'},{n:'Загорелая',c:'#d9a066'},{n:'Смуглая',c:'#a8714a'},{n:'Тёмная',c:'#6f4a33'},{n:'Бумажная',c:'#efe3c4',a:'k100'},{n:'Зелёная',c:'#9ccf7a',a:'w10'},{n:'Золотая',c:'#e8c547',a:'win'}];
const HATS=[{n:'Каска',k:'helm'},{n:'Кепка',k:'cap'},{n:'Без шапки',k:'none'},{n:'Шапка',k:'beanie',a:'first'},{n:'Ковбойская',k:'cowboy',a:'k100'},{n:'Цилиндр',k:'top',a:'streak'},{n:'Корона',k:'crown',a:'win'}];
const OUTFITS=[
  {n:'Зелёная форма',o:{body:'#3f7a68',pants:'#2f5a4d',hat:'#5c8f55',scarf:'#c23b2a'}},
  {n:'Пустынная',a:'w5',o:{body:'#b8975a',pants:'#8a6f3f',hat:'#a08048',scarf:'#7a4327'}},
  {n:'Зимняя',a:'w10',o:{body:'#d9dde0',pants:'#8a97a3',hat:'#aab6c0',scarf:'#3f6a80'}},
  {n:'Лесной камуфляж',a:'trip',o:{body:'#4f5f2f',pants:'#3a4624',hat:'#59633a',scarf:'#8a4a2a',belt:1}},
  {n:'Командир',a:'k500',o:{body:'#a8432f',pants:'#4a2a22',hat:'#7a2f22',scarf:'#e8c547'}},
  {n:'Спецназ',a:'streak',o:{body:'#2b2f38',pants:'#1f2228',hat:'#3a3f4b',scarf:'#c23b2a'}},
  {n:'Золотой генерал',a:'win',o:{body:'#c8a43a',pants:'#5a4a2a',hat:'#e8c547',scarf:'#8a1f1f',medals:1}}
];
function applyLook(){
  const c=save.ch||{},ok=it=>!it.a||!!(save.ach&&save.ach[it.a]),pk=(L,i)=>{const it=L[i|0];return it&&ok(it)?it:L[0];};
  const sk=pk(SKINS,c.s),h=pk(HATS,c.h),o=pk(OUTFITS,c.o);
  OPT.player=Object.assign({gun:'hold',pack:'#8a6a3f',hair:'#4a2f1e',pads:1},o.o,{skin:sk.c,hs:h.k});
}
const OPT={
  player:{body:'#3f7a68',pants:'#2f5a4d',hat:'#5c8f55',scarf:'#c23b2a',pack:'#8a6a3f',gun:'hold'},
  inf:{body:'#a5683c',pants:'#7d4d2c',hat:'#7a4327',gun:'rifle',angry:1},
  runner:{body:'#b8862f',pants:'#6d5323',hat:'#c23b2a',gun:'knife',angry:1,hs:'beanie',boot:'#5a3a22'},
  shield:{body:'#6f6a5c',pants:'#4f4b40',hat:'#565347',shield:1,angry:1,gun:'hold',pads:1,boot:'#2b2b2b'},
  sniper:{body:'#6d5a7a',pants:'#4e3f58',hat:'#3f3348',gun:'long',band:'#c23b2a',hs:'cap',glasses:1,hair:'#2b2018'},
  bomber:{body:'#8c3428',pants:'#4a2a22',hat:'#2b2b2b',gun:'bomb',angry:1,hs:'none',hair:'#1a1a1a',stache:'#1a1a1a'},
  medic:{body:'#e8e2d0',pants:'#a5683c',hat:'#f4f0e4',cross:1,pack:'#eeeeee',hs:'cap',glasses:1,hair:'#8a6a3a'},
  general:{body:'#5a2a2a',pants:'#38201f',hat:'#7a2020',cap:1,medals:1,gun:'rifle',angry:1,scarf:'#e8c547',hs:'cap',beard:'#cfcfcf',boot:'#1a1210'},
  grenadier:{body:'#4f6b8a',pants:'#384d63',hat:'#2f4256',belt:1,gun:'nade',angry:1,vest:'#2f4256',pads:1},
  gunner:{body:'#8a5a44',pants:'#5d3b2c',hat:'#3b3b3b',pack:'#555555',gun:'mini',angry:1,band:'#e8c547',hs:'none',hair:'#2a2a2a',fat:1,beard:'#3a2a1c',boot:'#222222'},
  ninja:{body:'#2c2c38',pants:'#1f1f28',hat:'#2c2c38',mask:'#2c2c38',gun:'katana',scarf:'#8d2bd1'},
  engineer:{body:'#c9772f',pants:'#5b4a34',hat:'#f2c21a',pack:'#777777',gun:'wrench',goggles:1,stache:'#5a3a1c'},
  splitter:{body:'#c59b68',pants:'#8a5a2a',hat:'#c59b68',fold:1,angry:1},
  mini:{body:'#e8c98a',pants:'#8a5a2a',hat:'#8a5a2a',gun:'knife',angry:1}
};
applyLook();
const BIG={tank:{fn:tankArt,n:4,atk:-1,col:'#8b5a36'},turret:{fn:turretArt,n:2,atk:1,col:'#8b3b2b'},heli:{fn:heliArt,n:4,atk:-1,col:'#6d7a44'},shredder:{fn:shredderArt,n:4,atk:-1,col:'#4a4e57'}};
function buildArt(k){
  const B=BIG[k],cvs=[];
  if(B){for(let i=0;i<B.n;i++)cvs.push(B.fn(i));return pack(cvs,B.atk,B.col);}
  const o=OPT[k];for(let i=0;i<8;i++)cvs.push(figure(o,i/8*Math.PI*2,false));cvs.push(figure(o,.9,true));
  return pack(cvs,8,o.body);
}
const ART={};
for(const k of Object.keys(OPT).concat(Object.keys(BIG)))Object.defineProperty(ART,k,{configurable:true,enumerable:true,get(){const v=buildArt(k);Object.defineProperty(ART,k,{value:v,enumerable:true});return v;}});
/* оружие игрока: отдельный спрайт, поворачивается по прицелу */
function gunArt(i){
  const c=cv(144,56),g=c.getContext('2d');
  const R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  const D='#2b2b2b',M='#4a4a4a',W='#7a5230';
  if(i===0){R(24,20,60,13,M);R(24,20,60,3,'#8a8a8a');R(78,22,6,8,D);R(28,30,16,22,W);R(44,33,8,3,D);}
  if(i===1){R(8,22,26,15,W);R(30,20,60,12,D);R(90,22,26,9,W);R(116,23,20,5,M);R(54,32,11,22,D);R(40,15,22,5,M);R(30,32,12,16,D);}
  if(i===2){R(6,22,28,15,W);R(30,20,34,13,D);R(62,21,78,6,M);R(62,28,62,6,D);R(78,26,26,11,W);R(30,32,12,14,W);}
  if(i===3){R(6,21,30,17,W);R(32,22,54,10,D);R(86,24,54,5,M);R(44,12,40,9,D);R(80,13,5,7,'#7fd8ff');R(46,12,5,9,'#7fd8ff');R(104,29,3,12,D);R(112,29,3,12,D);R(32,32,10,14,W);}
  if(i===4){R(6,14,26,28,'#b9b9b9');R(6,24,26,5,'#c23b2a');R(30,20,40,14,'#8a3b2b');R(70,22,40,8,M);R(108,19,12,14,'#ff8a1a');R(118,23,4,6,'#ffe27a');R(40,34,10,14,D);}
  return c;
}
const MUZ=[.475,.95,.99,1.0,.82];
const GUNTEX=[0,1,2,3,4].map(i=>{const o=outlined(gunArt(i));return [tex(o),tex(mirrored(o))];});
const FLASHTEX=(()=>{const c=cv(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,2,32,32,30);gr.addColorStop(0,'#ffffff');gr.addColorStop(.3,'#ffe27a');gr.addColorStop(1,'rgba(255,120,20,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);g.fillStyle='#fff3b0';for(let i=0;i<4;i++){g.save();g.translate(32,32);g.rotate(i*Math.PI/4);g.fillRect(-30,-2,60,4);g.restore();}return new THREE.CanvasTexture(c);})();

