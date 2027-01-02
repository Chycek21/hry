// Přečte herní ovladač (Gamepad API) – společné pro hru i mobil.
// f = mávnutí, t = automatické mávání
function padState(g){
  const b=n=>{const q=g.buttons[n];return !!q&&(q.pressed||q.value>.5);},x=g.axes[0]||0,y=g.axes[1]||0;
  const std=g.mapping==='standard';let hx=0,hy=0;
  // nestandardní mapování: křížek bývá na osách 6/7 nebo jako „hat" na ose 9
  if(!std&&g.axes.length===8){if(Math.abs(g.axes[6])>.5)hx=g.axes[6];if(Math.abs(g.axes[7])>.5)hy=g.axes[7];}
  if(!std&&g.axes.length>9&&Math.abs(g.axes[9])<=1.01){const a=Math.round((g.axes[9]+1)*3.5);hx=a>=1&&a<=3?1:a>=5&&a<=7?-1:0;hy=a===7||a<=1?-1:a>=3&&a<=5?1:0;}
  return {l:x<-.35||hx<0||(std&&b(14)),r:x>.35||hx>0||(std&&b(15)),u:y<-.5||hy<0||(std&&b(12)),d:y>.5||hy>0||(std&&b(13)),
    f:b(0)||b(1),t:b(2)||b(3)||b(5)||b(7),start:b(9),back:b(8)};
}
function padRumble(g,ms){try{const v=g&&g.vibrationActuator;if(v&&v.playEffect){const p=v.playEffect('dual-rumble',{duration:ms,strongMagnitude:.8,weakMagnitude:.6});if(p&&p.catch)p.catch(()=>{});}}catch(e){}}

// ───────── Host: majitel půjčil mobil někomu jinému ─────────
// Dokud hraje host, nic se nepočítá do účtu majitele a jeho nastavení hodu a švihu zůstane, jak je. Samo se vypne po 3 hodinách bez hraní.
function hostuje(){try{const t=+localStorage.getItem('rvacka.host');if(!t)return false;const d=Date.now()-t;if(d>108e5){localStorage.removeItem('rvacka.host');return false;}
  if(d>6e4)localStorage.setItem('rvacka.host',Date.now());return true;}catch(e){return false;}}
function hostZmen(v){try{for(const k of['rvacka.hod.host','rvacka.svih.host'])localStorage.removeItem(k);if(v)localStorage.setItem('rvacka.host',Date.now());else localStorage.removeItem('rvacka.host');}catch(e){}
  if(typeof pohybNacti==='function')pohybNacti();if(typeof raketaNacti==='function')raketaNacti();}
const hostKlic=k=>k+(hostuje()?'.host':'');
