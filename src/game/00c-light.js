// ---------- light: every colour in the interface comes from one hue, the sky over the run ----------
// The stylesheets work their colours out from three numbers: --h (the hue of the light), --s (how strong it is, 0..1) and
// --g (the hue of the dark glass). skin() sets them on the page from the omen or the act; an element that carries its own
// --h (a god, a rarity, a relic) is lit by its own colour. Warm lights get plum or indigo glass, because dark orange is brown.
const HSC={};
function hsOf(hex){if(HSC[hex])return HSC[hex];const n=parseInt(hex.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;let h=0;
  if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}return HSC[hex]=[Math.round(h),+(d?Math.min(1,d/(1-Math.abs(2*l-1))):0).toFixed(2)]}
const glassOf=h=>h<18||h>=350?342:h<44?318:h<76?262:h<150?178:h;
const litHS=(h,s)=>`--h:${h};--s:${s};--g:${glassOf(h)}`;
const lit=hex=>{const q=hsOf(hex);return litHS(q[0],q[1])};
function litEl(el,h,s){if(!el||!el.style||!el.style.setProperty)return el;if(typeof h==='string')[h,s]=hsOf(h);el.style.setProperty('--h',h);el.style.setProperty('--s',s);el.style.setProperty('--g',glassOf(h));return el}
// the light of each backdrop (crypts, wildwood, ember, bog, frost, dunes, the Rift) when no omen hangs over it
const BKLIT=[[214,.72],[146,.6],[12,.95],[162,.55],[206,.85],[36,.9],[268,.95]];
let SK=[206,.85,206];
function skinOf(){if(!R)return[206,.85];const o=typeof OM==='function'?OM():null;if(o)return hsOf(o.col);const A=actD(R.act);return BKLIT[A.obs??R.act]||BKLIT[0]}
function skin(){const q=skinOf();if(SK[0]===q[0]&&SK[1]===q[1]&&skin.done)return;SK=[q[0],q[1],glassOf(q[0])];skin.done=1;if(typeof document!=='undefined'&&document.documentElement){litEl(document.documentElement,q[0],q[1]);
  // the browser's own bars take the colour of the sky too
  const m=document.querySelector&&document.querySelector('meta[name=theme-color]');if(m)m.content=`hsl(${SK[2]}, ${Math.round(50*q[1])}%, 8%)`}}
// the same colours for the canvas: hsk = the light, hsg = the dark glass
const hsk=(l,a,s)=>`hsla(${SK[0]},${Math.round((s==null?90:s)*SK[1])}%,${l}%,${a==null?1:a})`,hsg=(l,a,s)=>`hsla(${SK[2]},${Math.round((s==null?46:s)*Math.max(.35,SK[1]))}%,${l}%,${a==null?1:a})`;
// one typeface everywhere, also on the canvas
const FN=(px,w,nar)=>`${w||800} ${nar?'condensed ':'semi-condensed '}${px}px Brico,system-ui,sans-serif`;
// words on the field: a soft dark edge in the glass colour instead of a hard black outline
function ink(t,x,y,px,col,o){o=o||{};ctx.font=FN(px,o.w,o.nar);ctx.textAlign=o.al||'center';ctx.textBaseline=o.bl||'middle';ctx.lineJoin='round';ctx.strokeStyle=hsg(6,.32);ctx.lineWidth=Math.max(4,px*.42);if(!o.thin)ctx.strokeText(t,x,y);ctx.strokeStyle=hsg(7,.85);ctx.lineWidth=Math.max(2,px*.17);ctx.strokeText(t,x,y);ctx.fillStyle=col||'#fff';ctx.fillText(t,x,y)}
// a small hexagon, the shape everything countable wears
function hexI(x,y,r){ctx.beginPath();for(let i=0;i<6;i++){const a=(-90+60*i)*Math.PI/180;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}ctx.closePath()}
