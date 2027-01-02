// Mobil jako raketa: švih se pozná sám, bez tlačítka. Síla je podle rychlosti ruky, směr podle toho, kam švih míří vůči televizi.
// Na úchopu nezáleží: zrychlení se podle natočení mobilu přepočítá do prostoru (x, y vodorovně, z nahoru).
'use strict';
let raketaZap=false,raketaRef=null,raketaHod=null,raketaOk=false; // ref: kterým směrem je televize (radiány)
let raketaTyp=3.2; // obvyklá rychlost švihu tohohle hráče, síla se počítá vůči ní (dítě i dospělý dají plnou ránu)
function raketaNacti(){raketaTyp=3.2;try{const t=+localStorage.getItem(hostKlic('rvacka.svih'));if(t>=1.4&&t<=8)raketaTyp=t;}catch(e){}}
raketaNacti();
let raketaM=null,raketaT=0,raketaV=[0,0,0],raketaMax=0,raketaMaxT=0,raketaS=null,raketaKlid=0,raketaG={x:0,y:0,z:0};
const raketaUhel=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;};
addEventListener('deviceorientation',e=>{
  if(e.alpha===null||e.beta===null||e.gamma===null)return;const r=Math.PI/180,[a,b,g]=[e.alpha*r,e.beta*r,e.gamma*r];
  const cA=Math.cos(a),sA=Math.sin(a),cB=Math.cos(b),sB=Math.sin(b),cG=Math.cos(g),sG=Math.sin(g);
  raketaM=[cA*cG-sA*sB*sG,-cB*sA,cG*sA*sB+cA*sG, cG*sA+cA*sB*sG,cA*cB,sA*sG-cA*cG*sB, -cB*sG,sB,cB*cG];
});
const raketaJe=()=>raketaOk;
// hráč stojí čelem k televizi a drží mobil normálně před sebou: dopředu míří horní hrana a záda telefonu
function raketaMir(){const m=raketaM;if(!m)return false;const x=m[1]-m[2],y=m[4]-m[5];if(Math.hypot(x,y)<.25)return false;raketaRef=Math.atan2(x,y);return true;}
addEventListener('devicemotion',e=>{
  const g=e.accelerationIncludingGravity,a0=e.acceleration;let a=a0&&a0.x!==null?a0:null;
  if(!a){if(!g||g.x===null)return;const k=.06;for(const q of['x','y','z'])raketaG[q]+=(g[q]-raketaG[q])*k;a={x:g.x-raketaG.x,y:g.y-raketaG.y,z:g.z-raketaG.z};}
  raketaOk=true;const t=performance.now(),dt=Math.min(.05,(t-raketaT)/1000);raketaT=t;
  if(!raketaZap||t<raketaKlid){raketaV=[0,0,0];raketaMax=0;return;}
  const m=raketaM,w=m?[m[0]*a.x+m[1]*a.y+m[2]*a.z,m[3]*a.x+m[4]*a.y+m[5]*a.z,m[6]*a.x+m[7]*a.y+m[8]*a.z]:[a.x,a.y,a.z],u=Math.exp(-dt/.4);
  raketaV=raketaV.map((v,i)=>v*u+w[i]*dt); // pozvolné zapomínání, ať se chyba čidla nesčítá
  const[x,y,z]=raketaV,v=Math.hypot(x,y,z),h=Math.hypot(x,y),smer=Math.atan2(x,y),vod=!m||h>=.45*v;
  const vpred=!m||(vod?raketaRef===null||Math.abs(raketaUhel(smer,raketaRef))<1.5:z<0); // nápřah dozadu ani zvednutí ruky není úder
  if(vpred&&v>Math.max(.9,raketaTyp*.38)&&v>raketaMax){raketaMax=v;raketaMaxT=t;raketaS=m&&vod&&raketaRef!==null?smer:null;}
  if(raketaMax&&(v<raketaMax*.9||t-raketaMaxT>60)){ // těsně za nejvyšší rychlostí: ruka právě „trefila míček"
    const d=raketaS===null?null:raketaUhel(raketaS,raketaRef)*180/Math.PI,s=Math.min(1,raketaMax/(raketaTyp*1.8));
    raketaTyp=Math.max(1.4,Math.min(8,raketaTyp+(raketaMax-raketaTyp)*.08));try{localStorage.setItem(hostKlic('rvacka.svih'),raketaTyp.toFixed(2));}catch(e){}
    if(d!==null&&Math.abs(d)<35)raketaRef+=d*.05*Math.PI/180; // pomalu dorovnává posun čidla
    raketaKlid=t+380;raketaMax=0;
    if(raketaHod)raketaHod({s:Math.round(s*100)/100,d:d===null?null:Math.round(d),y:d===null?null:Math.abs(d)<6?0:Math.max(-1,Math.min(1,(d-Math.sign(d)*6)/32))});
  }
});
