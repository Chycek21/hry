// Mávnutí mobilem jako hod: držet tlačítko, švihnout, pustit. Společné pro ovladač i hru na mobilu.
'use strict';
let pohybVz=[],pohybDrzi=false,pohybOk=false,pohybG={x:0,y:0,z:9.8};
addEventListener('devicemotion',e=>{
  const g=e.accelerationIncludingGravity,a0=e.acceleration,r=e.rotationRate||{};
  if(!g||g.x===null)return;
  const k=.06;pohybG={x:pohybG.x+(g.x-pohybG.x)*k,y:pohybG.y+(g.y-pohybG.y)*k,z:pohybG.z+(g.z-pohybG.z)*k};
  const a=a0&&a0.x!==null?a0:{x:g.x-pohybG.x,y:g.y-pohybG.y,z:g.z-pohybG.z};
  pohybOk=true;
  const n=Math.hypot(pohybG.x,pohybG.y,pohybG.z)||1;
  pohybVz.push({t:performance.now(),a:Math.hypot(a.x,a.y,a.z),
    tw:r.gamma||0,                                                        // otočení kolem podélné osy = faleš
    yaw:((r.beta||0)*pohybG.x+(r.gamma||0)*pohybG.y+(r.alpha||0)*pohybG.z)/n}); // stočení kolem svislice = směr
  if(pohybVz.length>160)pohybVz.shift();
});
const pohybJe=()=>pohybOk;
function pohybPovol(){try{if(window.DeviceMotionEvent&&DeviceMotionEvent.requestPermission)DeviceMotionEvent.requestPermission().catch(()=>{});}catch(e){}}
function pohybStart(){pohybDrzi=true;pohybVz=[];}
// vrací {s: síla 0–1, f: faleš −1..1, y: odchylka −1..1}, nebo null, když to nebylo mávnutí
function pohybKonec(){
  if(!pohybDrzi)return null;pohybDrzi=false;
  const t=performance.now(),v=pohybVz.filter(q=>t-q.t<550),p=pohybVz.filter(q=>t-q.t<260);
  if(!v.length)return null;
  const top=v.map(q=>q.a).sort((a,b)=>b-a).slice(0,3),sp=top.reduce((a,b)=>a+b,0)/top.length; // průměr tří špiček, ať nerozhodne jedno cuknutí
  if(sp<5)return null;
  const pr=k=>p.length?p.reduce((a,q)=>a+q[k],0)/p.length:0,mez=(x,d,m)=>Math.abs(x)<d?0:Math.max(-1,Math.min(1,(x-Math.sign(x)*d)/m));
  return {s:Math.max(0,Math.min(1,(sp-5)/24)),f:mez(pr('tw'),60,340),y:-mez(pr('yaw'),45,260)};
}
