/* ---------- меню и настройка свободного режима ---------- */
const iconCache={};
function iconURL(k){return iconCache[k]||(iconCache[k]=ART[k].cv.toDataURL());}
function bindSeg(){
  document.querySelectorAll('.seg[data-seg]').forEach(el=>{
    const k=el.dataset.seg;
    el._p=()=>el.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.v===(+save[k]||0)));
    el.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      save[k]=+b.dataset.v;store();audioInit();snd('block');
      document.querySelectorAll('.seg[data-seg="'+k+'"]').forEach(x=>x._p());
    });
    el._p();
  });
}
function buildFree(){
  const repaint=h=>h.querySelectorAll('.chip').forEach(b=>b._p());
  const chips=(host,items,arr)=>{
    host.innerHTML='';
    items.forEach(it=>{
      const b=document.createElement('button');b.type='button';b.className='chip';
      b.innerHTML=(it.img?`<img alt="" src="${it.img}">`:`<span class="ci">${it.ic}</span>`)+`<span>${it.label}</span>`;
      b._p=()=>b.classList.toggle('on',FC[arr].includes(it.k));
      b.addEventListener('click',()=>{const a=FC[arr],i=a.indexOf(it.k);if(i<0)a.push(it.k);else a.splice(i,1);b._p();saveFree();snd('block');});
      b._p();host.appendChild(b);
    });
  };
  chips($('chE'),REG.map(k=>({k,label:NAMES[k],img:iconURL(k)})),'types');
  chips($('chB'),BOSSES.map(k=>({k,label:NAMES[k],img:iconURL(k)})),'bosses');
  chips($('chW'),WEAP.map((w,i)=>({k:i,label:w.name,ic:w.ic})),'weapons');
  document.querySelectorAll('[data-fq]').forEach(b=>b.addEventListener('click',()=>{
    const q=b.dataset.fq;
    if(q==='all')FC.types=REG.slice();else if(q==='none')FC.types=[];
    else FC.types=REG.slice().sort(()=>Math.random()-.5).slice(0,2+(Math.random()*4|0));
    repaint($('chE'));saveFree();
  }));
  [['fboss','bossRate'],['fwl','wl'],['fup','up'],['frate','rate']].forEach(([id,k])=>{$(id).value=FC[k];$(id).addEventListener('change',e=>{FC[k]=+e.target.value;saveFree();});});
  const note=()=>{$('fnote').textContent=FC.max>90&&isTouch?'Много врагов на телефоне может тормозить.':'';};
  $('fmax').value=FC.max;$('fmaxv').textContent=FC.max;
  $('fmax').addEventListener('input',e=>{FC.max=+e.target.value;$('fmaxv').textContent=FC.max;saveFree();note();});
  [['finf','inf'],['fgod','god'],['felite','elite'],['fcards','cards']].forEach(([id,k])=>{$(id).checked=!!FC[k];$(id).addEventListener('change',e=>{FC[k]=e.target.checked?1:0;saveFree();});});
}
function initMenuUI(){
  $('ic1').src=$('icc').src=$('ic3').src=iconURL('player');
  const hc=cv(150,84),g=hc.getContext('2d');
  [['gunner',0],['inf',46],['ninja',92]].forEach(([k,x])=>g.drawImage(ART[k].cv,x,2,64,80));
  $('ic2').src=hc.toDataURL();
  const L=['inf','ninja','gunner','shield','tank','heli','shredder'],rot=[-4,3,-2,4,-3,2,-5];
  $('roster').innerHTML=L.map((k,i)=>`<div class="pol" style="--r:${rot[i]}deg"><img alt="" src="${iconURL(k)}">${NAMES[k]}</div>`).join('');
  buildFree();bindSeg();
}


/* ---------- редактор персонажа ---------- */
const lookOpen=it=>!it.a||!!(save.ach&&save.ach[it.a]);
const achName=id=>(ACH.find(a=>a.id===id)||{}).n||id;
function refreshPlayerArt(){
  const d=Object.getOwnPropertyDescriptor(ART,'player');
  if(d&&d.value)d.value.f.forEach(a=>a.forEach(t=>t.dispose()));
  delete iconCache.player; applyLook();
  Object.defineProperty(ART,'player',{configurable:true,enumerable:true,get(){const v=buildArt('player');Object.defineProperty(ART,'player',{value:v,enumerable:true});return v;}});
  const u=iconURL('player');['ic1','icc','ic3'].forEach(id=>{const e=$(id);if(e)e.src=u;});
}
function chipRow(host,list,key){
  host.innerHTML='';
  list.forEach((it,i)=>{
    const open=lookOpen(it),b=document.createElement('button');b.type='button';
    b.className='chip'+(open?'':' lock')+(((save.ch||{})[key]|0)===i?' on':'');
    b.innerHTML='<span>'+(open?'':'🔒 ')+it.n+'</span>';
    b.onclick=()=>{
      if(!open){toast('🔒 «'+it.n+'»: достижение «'+achName(it.a)+'»');snd('block');return;}
      save.ch=Object.assign({s:0,h:0,o:0},save.ch); save.ch[key]=i; store(); refreshPlayerArt(); renderChars(); snd('block');
    };
    host.appendChild(b);
  });
}
function renderChars(){
  save.ch=Object.assign({s:0,h:0,o:0},save.ch);
  chipRow($('chS'),SKINS,'s'); chipRow($('chH'),HATS,'h'); chipRow($('chO'),OUTFITS,'o');
  const g=$('chprev').getContext('2d'); g.clearRect(0,0,128,160); g.drawImage(ART.player.cv,0,0);
  const host=$('chAll'); host.innerHTML=''; let n=0;
  ACH.forEach(a=>{
    const done=!!(save.ach&&save.ach[a.id]); if(done)n++;
    const b=document.createElement('button');b.type='button';b.className='chip'+(done?' on':' lock');
    b.innerHTML='<span>'+(done?'🏅 ':'🔒 ')+a.n+'</span>'; b.onclick=()=>toast(a.n+': '+a.d); host.appendChild(b);
  });
  $('chA').textContent=n+' / '+ACH.length;
}
