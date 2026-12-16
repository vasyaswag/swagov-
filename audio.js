/* ---------- звук ---------- */
let AC=null,noise=null,sfxG,musG,musT=0,musI=0;
function audioInit(){
  if(AC){if(AC.state!=='running')AC.resume();return;} // iOS после звонка даёт состояние interrupted
  const C=window.AudioContext||window.webkitAudioContext; if(!C)return;
  AC=new C(); sfxG=AC.createGain(); musG=AC.createGain(); sfxG.connect(AC.destination); musG.connect(AC.destination);
  noise=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);
  const d=noise.getChannelData(0); for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  volumes(); musT=AC.currentTime+.1; setInterval(music,100);
}
function volumes(){if(AC){sfxG.gain.value=save.sfx/100*.5;musG.gain.value=save.mus/100*.22;}}
function tone(f,dur,type,vol,to,when,out){
  if(!AC)return; const t=when||AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
  o.type=type; o.frequency.setValueAtTime(f,t); if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g); g.connect(out||sfxG); o.start(t); o.stop(t+dur);
}
function hiss(dur,freq,vol,when,out){
  if(!AC)return; const t=when||AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=noise; f.type='lowpass'; f.frequency.value=freq; g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(f); f.connect(g); g.connect(out||sfxG); s.start(t); s.stop(t+dur);
}
const lastS={};
function snd(n){
  if(!AC)return; const t=AC.currentTime; if(t-(lastS[n]||0)<.04)return; lastS[n]=t;
  if(n==='pistol'){hiss(.1,2500,.6);tone(320,.08,'square',.2,90);}
  else if(n==='rifle'){hiss(.07,3500,.45);tone(220,.05,'square',.15,80);}
  else if(n==='shotgun'){hiss(.25,1500,1);tone(120,.2,'sawtooth',.4,40);}
  else if(n==='sniper'){hiss(.35,5000,.8);tone(700,.3,'sawtooth',.25,60);}
  else if(n==='flamer')hiss(.12,700,.35);
  else if(n==='boom'){hiss(.5,600,1.2);tone(90,.45,'sine',.8,30);}
  else if(n==='hit')tone(180,.05,'triangle',.25,90);
  else if(n==='block')tone(900,.06,'square',.12,700);
  else if(n==='coin')tone(900,.09,'square',.12,1500);
  else if(n==='hurt')tone(200,.18,'sawtooth',.35,60);
  else if(n==='reload'){tone(500,.04,'square',.15);tone(700,.05,'square',.15,null,t+.12);}
  else if(n==='pick'){tone(500,.1,'triangle',.3,800);tone(800,.12,'triangle',.25,1200,t+.08);}
  else if(n==='wave'){[330,440,550,660].forEach((f,i)=>tone(f,.18,'square',.18,null,t+i*.11));}
  else if(n==='dash')hiss(.18,1200,.4);
}
const bass=[110,110,165,110,98,98,147,98],lead=[440,0,523,0,494,440,0,330,392,0,440,0,370,392,0,294];
function music(){
  if(!AC||AC.state!=='running'){if(AC)musT=AC.currentTime+.1;return;}
  if(musT<AC.currentTime)musT=AC.currentTime;
  while(musT<AC.currentTime+.25){
    const i=musI++%16;
    if(i%2===0)tone(bass[i/2],.2,'triangle',.7,null,musT,musG);
    if(lead[i]&&(musI>>4)%2)tone(lead[i],.16,'square',.14,null,musT,musG);
    if(i%4===2)hiss(.08,4000,.35,musT,musG);
    if(i%8===0)tone(70,.14,'sine',1,35,musT,musG);
    musT+=.19;
  }
}

