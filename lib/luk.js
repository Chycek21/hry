// Mobil jako šíp na tětivě: horní hrana míří na televizi. Držením tlačítka se uchopí tětiva, tah k sobě ji natahuje,
// natočení mobilu míří (vždy vůči poloze při stisku, takže se nic nesrovnává a čidlo nestihne ujet). Potřebuje raketa.js (raketaM).
'use strict';
let lukDrz=false,lukZ=null,lukV=[0,0,0],lukS=0,lukN=0,lukT=0,lukT0=0,lukKlid=0,lukX=0,lukY=0,lukHist=[];
const lukJe=()=>!!raketaM&&raketaJe();
// kam mobil míří: horní hrana, a když ho někdo drží svisle, tak záda
const lukOsa=sv=>{const m=raketaM;return sv?[-m[2],-m[5],-m[8]]:[m[1],m[4],m[7]];};
function lukStart(){const sv=raketaM[7]>.8,o=lukOsa(sv);lukZ={sv,o,h:Math.atan2(o[0],o[1]),e:Math.asin(Math.max(-1,Math.min(1,o[2])))};
  lukDrz=true;lukV=[0,0,0];lukS=lukN=lukX=lukY=0;lukT0=performance.now();lukHist=[];}
addEventListener('devicemotion',e=>{
  const t=performance.now(),dt=Math.min(.05,(t-lukT)/1000);lukT=t;if(!lukDrz||!raketaM)return;
  const o=lukOsa(lukZ.sv),st=180/Math.PI;
  lukX+=(raketaUhel(Math.atan2(o[0],o[1]),lukZ.h)*st-lukX)*.35;lukY+=((Math.asin(Math.max(-1,Math.min(1,o[2])))-lukZ.e)*st-lukY)*.35;
  // tah k sobě: dráha ze zrychlení, v klidu se rychlost vynuluje
  const a=e.acceleration,m=raketaM;
  if(a&&a.x!==null){const w=[m[0]*a.x+m[1]*a.y+m[2]*a.z,m[3]*a.x+m[4]*a.y+m[5]*a.z,m[6]*a.x+m[7]*a.y+m[8]*a.z],u=Math.exp(-dt/.6);
    lukKlid=Math.hypot(...w)<.35?lukKlid+dt:0;lukV=lukKlid>.12?[0,0,0]:lukV.map((v,i)=>v*u+w[i]*dt);
    lukS=Math.max(0,lukS-(lukV[0]*lukZ.o[0]+lukV[1]*lukZ.o[1]+lukV[2]*lukZ.o[2])*dt);}
  lukN=Math.max(lukN,Math.min(1,Math.max(lukS/.2,(t-lukT0-300)/2400))); // kdo netáhne, tomu se luk pomalu dotáhne sám
  lukHist.push([t,lukX,lukY]);if(lukHist.length>30)lukHist.shift();
});
const lukStav=()=>[Math.round(lukX*10)/10,Math.round(lukY*10)/10,Math.round(lukN*100)/100];
// puštění: míří se tam, kam mobil ukazoval těsně předtím, aby ránu nestrhl pohyb palce
function lukPust(){lukDrz=false;const t=performance.now()-90,q=lukHist.filter(q=>q[0]<=t).pop();if(q)[,lukX,lukY]=q;return lukStav();}
