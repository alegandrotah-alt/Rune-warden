// ---------- guided first run: coach bubbles that point at what to do next ----------
let TUT=null;
const rectOf=el=>{const e=$(el);if(!e||!e.getBoundingClientRect)return null;const r=e.getBoundingClientRect();return{l:r.left,t:r.top,r:r.right,b:r.bottom}};
const fieldRect=()=>fieldBox();
const tileRect=(c,r)=>{const [X,Y]=scr(hx(c,r),hy(r)),h=ss(T)*.5;return{l:X-h-4,t:Y-h*VY-ss(T)*.55,r:X+h+4,b:Y+h*VY+4}};
function tutTile(){const rt=R.field.route||[];for(let i=Math.floor(rt.length*.35);i<rt.length;i++){const [c,r]=rt[i];for(const [cc,rr] of nbrs(c,r)){if(rr!==r&&canPlace(cc,rr)&&!heroAt(cc,rr))return[cc,rr]}}return[5,2]}
const TUTS=[
  {id:'buy',txt:'Welcome, Warden! Monsters will march from the portal to your castle. First, <b>tap a hero card</b> in the shop to see what it does, then <b>tap it again</b> (or press Buy) to buy it. It goes to your bench under the field.',tg:()=>rectOf('cards'),done:()=>allHeroes().length>=2},
  {id:'place',txt:'Now <b>drag a hero from your bench onto the field</b>. At level 2 you can field 2 heroes, so place both.',tg:()=>{const i=R.bench.findIndex(Boolean);if(i<0)return fieldRect();const b=benchSlot(i);return{l:b.x-b.w*.5,t:b.y-b.w*.6,r:b.x+b.w*.5,b:b.y+b.w*.5}},hand:1,done:()=>R.board.length>=Math.min(2,boardMax())||!R.bench.some(Boolean)},
  {id:'road',txt:'Heroes block their tile, so <b>your heroes are the maze</b>. The dashed line is the road monsters will take: bend it so they walk past your heroes for longer. You can never close it completely.',tg:fieldRect,ok:1},
  {id:'fight',txt:'Ready? Press <b>Fight</b> to send the first wave. The same button speeds the battle up.',tg:()=>rectOf('fightB'),done:()=>R.phase==='wave'},
  {id:'mana',txt:'Heroes attack on their own. Under each hero, the <b>blue bar</b> is mana: when it fills, the hero casts a spell. The <b>green bar</b> is health: monsters hit heroes they pass, and a knocked-out hero sits out until the wave ends.',tg:fieldRect,wave:1,auto:9},
  {id:'income',txt:'Every wave pays gold, plus <b>1 interest for every 10 gold you keep</b> (up to 4). <b>Buy XP</b> to level up: you field more heroes and find rarer ones.',tg:()=>rectOf('goldT'),ok:1,plan:1},
  {id:'map',txt:'Each act is a <b>map of branching roads</b>. Battles and elites send monsters; campfires, merchants, chests and unknown rooms do not. Elites drop items and relics. Plan your route to the boss.',tg:()=>rectOf('mapB'),ok:1,plan:1},
  {id:'items',txt:'Items land in the <b>tray</b> by your bench. Drag one onto a hero to equip it. Two components on the same hero forge a finished item.',tg:()=>{const a=itemSlot(0),b=itemSlot(ITEM_MAX-1);return{l:Math.min(a.x,b.x)-a.s,t:Math.min(a.y,b.y)-a.s*1.4,r:Math.max(a.x,b.x)+a.s,b:Math.max(a.y,b.y)+a.s}},ok:1,plan:1},
  {id:'roles',txt:'<b>Frontline</b> heroes (short range) are tough, slow monsters near them, and many buff the heroes beside them, taunt, or put monsters to sleep. <b>Backline</b> heroes deal the damage. While you drag a hero, the hexes it reaches light up.',tg:()=>rectOf('cards'),ok:1,plan:1},
  {id:'merge',txt:'<b>Three copies</b> of the same hero merge into a much stronger <b>two-star</b>, and three of those into a three-star. A glowing card in the shop completes a set.',tg:()=>rectOf('cards'),ok:1,plan:1},
  {id:'runes',txt:'Shots that fly over a blue <b>× rune</b> are multiplied. Monsters that walk through a purple <b>× portal</b> split into copies, and every copy drops gold. Route them through for profit, or around for safety.',tg:()=>{const q=R.field.runes[0];return q?tileRect(q.c,q.r):fieldRect()},ok:1,plan:1},
  {id:'traits',txt:'Different heroes that share a <b>trait</b> power it up. Tap the hexagon of a trait to see what it does and who has it. The <b>chart</b> at the top shows how much damage each hero dealt. Good luck!',tg:()=>rectOf('traits'),ok:1,plan:1},
];
function tutStart(){if(!DOM||META.tut)return;TUT={i:0,t:0};uiWave();uiDmg();$('coach').hidden=false;tutShow()}
function tutEnd(skip){TUT=null;META.tut=1;saveMeta();if(DOM){$('coach').hidden=true;$('coachRing').hidden=true}if(!skip)toast('Tutorial complete')}
function tutShow(){const s=TUTS[TUT.i];$('coachT').innerHTML=s.txt;$('coachOk').hidden=!s.ok;TUT.t=0;TUT.tile=s.hand?tutTile():null}
function tutNext(){TUT.i++;if(TUT.i>=TUTS.length){tutEnd();return}tutShow()}
function tutTick(dt){if(!TUT||!DOM)return;const s=TUTS[TUT.i],co=$('coach'),ring=$('coachRing');
  const blocked=!!STG||PAUSED,wrongPhase=s.wave&&R.phase!=='wave'||s.plan&&R.phase!=='plan';
  if(s.wave&&R.phase!=='wave'&&TUT.t>0){tutNext();return}
  // (while a panel is open the guide waits: it stood on the very panel it had asked for)
  co.hidden=blocked||wrongPhase||reading();ring.hidden=blocked||wrongPhase;if(ring.hidden)return;
  TUT.t+=dt;if(s.done&&s.done()){tutNext();return}if(s.auto&&TUT.t>s.auto){tutNext();return}
  const r=s.tg();if(!r){ring.hidden=true;return}
  const key=[r.l,r.t,r.r,r.b].map(Math.round).join();if(key!==TUT.rk){TUT.rk=key;Object.assign(ring.style,{left:(r.l-6)+'px',top:(r.t-6)+'px',width:(r.r-r.l+12)+'px',height:(r.b-r.t+12)+'px'})}
  // bubble beside the target, kept on screen
  const bw=co.offsetWidth||300,bh=co.offsetHeight||120;const y0=(UI.topB||44)+8;let x=clamp((r.l+r.r)/2-bw/2,8,W-bw-8),y=r.t-bh-22;if(r.t>H*.55&&s.hand)y=y0;if(y<y0)y=r.b+16;if(y+bh>H-4)y=clamp(H/2-bh/2,y0,H-bh-4);
  if(r.b-r.t>H*.5){y=y0+(ROT?40:6);x=clamp(r.r-bw-10,8,W-bw-8)}
  // upright, a bubble about the shop would stand on the castle it speaks of: then it moves up onto the field
  if(ROT&&r.t>H*.55&&!s.hand){const k=scr(FW+T*.62,FH/2)[1],a=k-ss(T*1.55),b=k+ss(T*1.3)+13;if(y<b&&y+bh>a&&a-bh-8>=y0)y=a-bh-8}
  // sideways phone: the shop is a column on the right, so the bubble sits to its left, and to the left of the castle too
  if(UI.shopW&&r.l>W-UI.shopW-20){x=Math.max(8,Math.min(r.l-bw-16,scr(FW+T*.62,FH/2)[0]-ss(T)-bw));y=clamp((r.t+r.b)/2-bh/2,y0,H-bh-4)}
  const k2=Math.round(x)+','+Math.round(y);if(k2!==TUT.ck){TUT.ck=k2;co.style.left=x+'px';co.style.top=y+'px'}}
// a ghost hand that shows the drag from bench to field
function drawTutHand(){if(!TUT||!TUTS[TUT.i].hand||!TUT.tile||R.phase!=='plan')return;const i=R.bench.findIndex(Boolean);if(i<0)return;const a=benchSlot(i),c=TUT.tile,[bx,by]=scr(hx(c[0],c[1]),hy(c[1]));
  const p=(TIME*.6)%1,e=p<.15?0:p>.85?1:(p-.15)/.7,x=a.x+(bx-a.x)*e,y=a.y+(by-a.y)*e;
  ctx.save();ctx.globalAlpha=p>.9?(1-p)*10:1;ctx.strokeStyle=hsk(84);ctx.lineWidth=3.5;ctx.lineCap='round';ctx.setLineDash([.1,9]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(bx,by);ctx.stroke();ctx.setLineDash([]);
  hexPath(ctx,c[0],c[1],.9);ctx.stroke();
  // a fingertip: a white dot in a soft ring
  ctx.fillStyle='rgba(255,255,255,.28)';ctx.beginPath();ctx.arc(x,y,20,0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,10,0,6.283);ctx.fill();ctx.restore()}
function bindTut(){if(!DOM)return;$('coachOk').addEventListener('click',()=>{if(TUT)tutNext()});$('coachSkip').addEventListener('click',()=>tutEnd(true))}
