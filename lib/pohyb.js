// Mávnutí mobilem jako hod: držet tlačítko, švihnout, pustit. Společné pro ovladač i hru na mobilu.
// Úchop praváka: ruka dolů, displej doprava, dopředu míří LEVÁ hrana telefonu (osa −x), do strany kouká displej (osa z).
// Levák zrcadlově: displej doleva, dopředu míří pravá hrana.
'use strict';
let pohybVz=[],pohybDrzi=false,pohybOk=false,pohybG={x:0,y:0,z:9.8},pohybLevak=false;
try{pohybLevak=localStorage.getItem('rvacka.levak')==='1';}catch(e){}
// nastavení hodu podle hráče: u = o kolik stupňů míří jeho rovný hod vedle, lo = nejslabší hod, m = plná síla
const POHYB0={u:0,lo:5,m:29};let pohybNast=POHYB0,pohybKal=null; // pohybKal: zkušební hody při nastavování
function pohybNacti(){pohybNast=POHYB0;try{const q=JSON.parse(localStorage.getItem(hostKlic('rvacka.hod')));if(q&&isFinite(q.u+q.lo+q.m)&&q.m>q.lo)pohybNast=q;}catch(e){}}
pohybNacti();
function pohybUloz(q){pohybNast=q||POHYB0;try{if(q)localStorage.setItem(hostKlic('rvacka.hod'),JSON.stringify(q));else localStorage.removeItem(hostKlic('rvacka.hod'));}catch(e){}}
const pohybMuj=()=>pohybNast!==POHYB0;
function pohybKalibruj(ano){pohybKal=ano?[]:null;}
function pohybRuka(l){if(l!==pohybLevak)pohybUloz(null);pohybLevak=l;try{localStorage.setItem('rvacka.levak',l?'1':'0');}catch(e){}}
addEventListener('devicemotion',e=>{
  const g=e.accelerationIncludingGravity,a0=e.acceleration,r=e.rotationRate||{};
  if(!g||g.x===null)return;
  const k=.06;pohybG={x:pohybG.x+(g.x-pohybG.x)*k,y:pohybG.y+(g.y-pohybG.y)*k,z:pohybG.z+(g.z-pohybG.z)*k};
  const a=a0&&a0.x!==null?a0:{x:g.x-pohybG.x,y:g.y-pohybG.y,z:g.z-pohybG.z};
  pohybOk=true;
  pohybVz.push({t:performance.now(),a:Math.hypot(a.x,a.y,a.z),x:a.x,z:a.z,
    tw:r.gamma||0,ro:Math.hypot(r.alpha||0,r.beta||0)}); // tw: otočení zápěstí kolem podélné osy = faleš
  if(pohybVz.length>200)pohybVz.shift();
});
const pohybJe=()=>pohybOk;
function pohybPovol(){try{if(window.DeviceMotionEvent&&DeviceMotionEvent.requestPermission)DeviceMotionEvent.requestPermission().catch(()=>{});}catch(e){}}
function pohybStart(){pohybDrzi=true;pohybVz=[];}
function pohybZrus(){pohybDrzi=false;}
const pohybSila=a=>Math.max(0,Math.min(1,(a-pohybNast.lo)/(pohybNast.m-pohybNast.lo)));
// síla právě teď, při držení tlačítka (ukazatel v tréninku)
function pohybZive(){if(!pohybDrzi)return 0;const t=performance.now();return pohybSila(Math.max(0,...pohybVz.filter(q=>t-q.t<120).map(q=>q.a)));}
// vrací {s: síla 0–1, f: faleš −1..1, y: odchylka doleva/doprava −1..1, d: odchylka ve stupních, k: kolikátý zkušební hod}, nebo null, když to nebylo mávnutí
function pohybKonec(){
  if(!pohybDrzi)return null;pohybDrzi=false;
  const t=performance.now(),v=pohybVz.filter(q=>t-q.t<550),p=pohybVz.filter(q=>t-q.t<200);
  if(!v.length)return null;
  const top=v.map(q=>q.a).sort((a,b)=>b-a).slice(0,3),sp=top.reduce((a,b)=>a+b,0)/top.length; // průměr tří špiček, ať nerozhodne jedno cuknutí
  if(sp<(pohybKal?2.5:pohybNast.lo))return null;
  const mez=(x,d,m)=>Math.abs(x)<d?0:Math.max(-1,Math.min(1,(x-Math.sign(x)*d)/m)),pr=k=>p.length?p.reduce((a,q)=>a+q[k],0)/p.length:0;
  const u=pohybSmer(t);let k=0;
  if(pohybKal){pohybKal.push({sp,u});k=pohybKal.length;
    if(k===3){ // prostřední ze tří hodů: jeho směr je „rovně" a jeho síla 70 %
      const st=q=>pohybKal.map(v=>v[q]).sort((a,b)=>a-b)[1],s=st('sp'),lo=Math.max(2.5,Math.min(5,s*.3));
      pohybUloz({u:Math.max(-25,Math.min(25,st('u'))),lo,m:lo+(s-lo)/.7});pohybKal=null;}}
  const d=u-pohybNast.u;
  return {s:pohybSila(sp),d:Math.round(d),k,f:mez(pr('tw'),Math.max(90,pr('ro')*.3),340),y:mez(d,7,30)};
}
// Kam švih šel vůči hraně telefonu, ve stupních (+ doprava). Sečte zrychlení od konce nápřahu po nejvyšší rychlost dopředu.
function pohybSmer(t){
  const z=pohybLevak?-1:1;let d=0,s=0,c=0,nej=0,strana=0,cel=0;
  for(let i=1;i<pohybVz.length;i++){const q=pohybVz[i],dt=Math.min(.05,(q.t-pohybVz[i-1].t)/1000);
    d+=-q.x*z*dt;s+=q.z*z*dt;c+=q.a*dt;
    if(d<=0){d=s=c=0;}                       // nápřah dozadu se nepočítá
    if(d>nej&&t-q.t<450){nej=d;strana=s;cel=c;}}
  if(nej<.35||nej<cel*.4)return 0;           // telefon držený jinak: směr se nepozná, koule letí rovně
  return Math.atan2(strana,nej)*180/Math.PI;
}
