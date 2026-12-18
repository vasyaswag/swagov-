/* ---------- управление ---------- */
addEventListener('keydown',e=>{
  if(e.code==='Escape'){
    if(state==='play')pause();else if(state==='pause')setState('play');else if(state==='how'||state==='settings')setState(prev);else if(state==='fsetup'||state==='chars')setState('menu');
    return;
  }
  if(state!=='play')return;
  keys[e.code]=true;
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)dash();}
  if(e.code==='KeyG'&&!e.repeat)throwNade();
  if(e.code==='KeyR')reload();
  if(/^Digit[1-5]$/.test(e.code))setWeapon(+e.code.slice(5)-1);
});
addEventListener('keyup',e=>{delete keys[e.code];});
addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;});
addEventListener('mousedown',e=>{mouse.x=e.clientX;mouse.y=e.clientY;if(e.button===0&&state==='play'&&!isTouch)mouse.down=true;});
addEventListener('mouseup',e=>{if(e.button===0)mouse.down=false;});
addEventListener('wheel',e=>{if(state==='play')cycle(e.deltaY>0?1:-1);},{passive:true});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>{releaseInput();pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();if(AC)AC.suspend();}else if(AC)AC.resume();});

let moveId=null,aimId=null;const org={};
const T=$('touch');
T.addEventListener('pointerdown',e=>{
  if(e.target.tagName==='BUTTON')return;
  e.preventDefault();audioInit();
  const left=e.clientX<innerWidth/2;
  if(left&&moveId===null)moveId=e.pointerId;else if(!left&&aimId===null)aimId=e.pointerId;else return;
  const el=$(left?'sl':'sr');org[e.pointerId]=[e.clientX,e.clientY];
  el.hidden=false;el.style.left=e.clientX+'px';el.style.top=e.clientY+'px';el.firstElementChild.style.transform='';
});
addEventListener('pointermove',e=>{
  const o=org[e.pointerId];if(!o||(e.pointerId!==moveId&&e.pointerId!==aimId))return;
  let x=(e.clientX-o[0])/50,y=(e.clientY-o[1])/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}
  const left=e.pointerId===moveId;
  if(left){stick.mx=x;stick.my=y;}else{stick.ax=x;stick.ay=y;}
  $(left?'sl':'sr').firstElementChild.style.transform=`translate(${x*40}px,${y*40}px)`;
});
function lift(e){
  delete org[e.pointerId];
  if(e.pointerId===moveId){moveId=null;stick.mx=stick.my=0;$('sl').hidden=true;}
  if(e.pointerId===aimId){aimId=null;stick.ax=stick.ay=0;$('sr').hidden=true;}
}
addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
for(const [id,fn] of [['bdash',dash],['bnade',throwNade],['bswap',()=>cycle(1)],['brel',()=>reload()],['bpause',pause]])
  $(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fn();});

