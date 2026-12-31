// ---------- the stage: screens take turns, one at a time ----------
// The run opens and closes screens by setting `hidden` on them, often two at once (the reveal of an omen and the act map behind
// it, a reward while the war council is open). turn() lets only the first open one of STAGE show (.on); the others wait behind it
// and come up by themselves when it closes. So screens never lie on top of each other, whatever opened them.
const STAGE=['omFx','ovKeep','ovStart','ovPause','ovEnd','ovCn','ovPick','ovReward','ovRoom','ovMap'];
let STG=null,STGT=0,SCRT=0;
// the light of each screen: [hue, strength]; the rest take the run's own sky
const ROOMLIT={deity:[228,.75],oracle:[262,.75],omen:[236,.6],rest:[26,.95],merchant:[198,.9],treasure:[44,1],chest:[44,1],event:[288,.7],forge:[18,.95],gate:[272,.95],devour:[282,1]};
function sceneLit(id){if(id==='ovRoom'&&R&&R.room)return ROOMLIT[R.room.t];if(id==='ovReward')return R&&R.spoils&&R.spoils.node==='elite'?[16,.95]:[43,1];if(id==='ovCn')return[232,.78];if(id==='ovEnd')return $('ovEnd').dataset.win==='1'?[43,1]:[352,.42];
  if(id==='ovPick'&&R&&R.picks&&RELIC[R.picks[0]])return[[212,.7],[212,.7],[43,1],[286,.85],[12,.95]][RELIC[R.picks[0]].t]||[43,1];return null}
// a screen covers the board completely, so nobody draws the board behind it (the menu's first tab is the exception)
const covered=()=>DOM&&!!STG&&(STG!=='ovStart'||$('ovStart').dataset.tab!=='tPlay');
const atMenu=()=>DOM&&STG==='ovStart';
function turn(){if(!DOM)return;let on=null;for(const id of STAGE){const e=$(id);if(e&&!e.hidden&&!e.dataset.shut){on=id;break}}const was=STG,B=document.body.classList;
  if(on){const e=$(on),q=sceneLit(on)||[SK[0],SK[1]];if(on!=='omFx')litEl(e,q[0],q[1]);litEl($('scrim'),q[0],q[1])}
  if(on!==was){STG=on;STGT=performance.now();for(const id of STAGE){const e=$(id);if(e)e.classList.toggle('on',id===on)}
    B.toggle('atmenu',on==='ovStart');B.toggle('scene',!!on&&on!=='ovStart');if(!$('toast').hidden)requestAnimationFrame(()=>toastSpot(1));
    // panels over the field close when a screen comes up; so does a half-finished drag
    if(on&&!was){if(!$('info').hidden)uiInfo(null);$('traitP').hidden=true;remOff();SEL=null;DRAG=null;VALID=null;PAN=null;uiSellHint(0);UI.expand=false;
      // words that were floating over the board when it was covered would only finish their sentence minutes later
      if(BANNER&&BANNER.life<1.9)BANNER=null;TXT.length=0}
    if((on==='ovStart')!==(was==='ovStart')){measure();resize();fitTop(true)}}
  const need=covered();const s=$('scrim');clearTimeout(SCRT);const air=on==='ovMap';if(need){if(s.hidden||s.classList.contains('bye')||air!==s.classList.contains('air')){if(air&&scrimSky())s.classList.add('air');else if(s.hidden||s.classList.contains('air')){s.classList.remove('air');scrimSnap()}s.classList.remove('bye');s.hidden=false}}else if(!s.hidden){s.classList.add('bye');SCRT=setTimeout(()=>{if(!covered()){s.hidden=true;s.classList.remove('bye')}},170)}
  moteTheme()}
// the frosted picture behind a screen: the board as it was, shrunk to a few pixels and blown up again
function scrimSnap(){const c=$('scrimC');if(!c||!cv||!cv.width)return;if(CVNEW&&R)try{render(.001)}catch(e){}
  const w=Math.max(20,Math.round(W/17)),h=Math.max(20,Math.round(H/17)),a=mk(w*4,h*4),b=mk(w,h),g=a&&a.getContext('2d'),q=b&&b.getContext('2d');c.width=w*4;c.height=h*4;const o=c.getContext('2d');if(!g||!q||!o||!g.drawImage)return;
  try{g.imageSmoothingQuality='high';g.drawImage(cv,0,0,w*4,h*4);q.imageSmoothingQuality='high';q.drawImage(a,0,0,w,h);o.imageSmoothingQuality='high';o.drawImage(b,0,0,w*4,h*4);
    // a few shifted copies take the squares out of it
    o.globalAlpha=.34;for(const [x,y] of [[3,0],[-3,0],[0,3],[0,-3],[2,2],[-2,-2]])o.drawImage(b,x,y,w*4,h*4);o.globalAlpha=1}catch(e){}}
// the phone was turned (or the window resized) while a screen is open: pictures and the map are laid out for the new shape
function turned(){if(!STG||!R)return;if(STG==='ovMap')showMap();else if(STG==='ovRoom'&&!$('roomArt').hidden)drawRoomArt();else if(STG==='omFx')omenResize();if(!$('toast').hidden)toastSpot(1)}
function bindStage(){if(!DOM||typeof MutationObserver==='undefined')return;const mo=new MutationObserver(turn);for(const id of STAGE){const e=$(id);if(e)mo.observe(e,{attributes:true,attributeFilter:['hidden','data-tab']})}
  // a panel over the field opens: a message standing there moves over at once, or waits
  const po=new MutationObserver(()=>toastSpot());for(const id of['info','traitP','dmgP']){const e=$(id);if(e)po.observe(e,{attributes:true,attributeFilter:['hidden'],childList:true})}turn()}
