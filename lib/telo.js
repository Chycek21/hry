// Pohyb celým tělem: kroky (běh na místě, třesení mobilem), jak moc se hráč hýbe a náklon mobilu (lžíce s vajíčkem).
'use strict';
let teloKrok=0,teloM=0,teloA=0,teloHore=false,teloG=null,teloT=0,teloPrah=3.4,teloPosl=0,teloMez=0; // prah: jak silný otřes už je krok
addEventListener('devicemotion',e=>{
  const g=e.accelerationIncludingGravity,a0=e.acceleration;if(!g||g.x===null)return;
  const t=performance.now(),dt=Math.min(.1,(t-teloT)/1000);teloT=t;
  if(!teloG)teloG={x:g.x,y:g.y,z:g.z};const k=1-Math.exp(-dt/.13);for(const q of['x','y','z'])teloG[q]+=(g[q]-teloG[q])*k;
  const a=a0&&a0.x!==null?Math.hypot(a0.x,a0.y,a0.z):Math.hypot(g.x-teloG.x,g.y-teloG.y,g.z-teloG.z);
  teloA+=(a-teloA)*.5;teloM=Math.max(teloA,teloM*Math.exp(-dt/.15));
  // krok = vlna nahoru a dolů vůči předchozí špičce, takže se počítá slabé i hodně prudké třesení
  if(teloHore){teloMez=Math.max(teloMez,teloA);if(teloA<teloMez*.7){teloHore=false;teloMez=teloA;}}
  else{teloMez=Math.min(teloMez,teloA);if(teloA>Math.max(teloPrah,teloMez*1.35)&&t-teloPosl>130){teloHore=true;teloMez=teloA;teloKrok++;teloPosl=t;}}
});
const teloJe=()=>!!teloG;
// k: kroky od začátku, m: síla pohybu (m/s²), n: náklon – kam by se kutálelo vajíčko (+ doprava, + dopředu)
const teloStav=()=>({k:teloKrok,m:Math.round(teloM*10)/10,n:teloG?[-teloG.x/9.8,-teloG.y/9.8].map(v=>Math.round(v*1000)/1000):[0,0]});
