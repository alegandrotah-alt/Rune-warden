// ---------- staged onboarding: systems arrive over the first runs, each with a one-time hint ----------
// stage 0: first run (shop, traits, maze, runes, items, recruits, a simple map)
// stage 1: from the second run (events, merchant, potions, the oracle, omens)
// stage 2: after reaching act II or three runs (keep guardians)
function stage(){if(SET.allSys||R&&R.daily)return 3;let s=0;if((META.runs||0)>=1)s=1;if((META.best||0)>=10||(META.runs||0)>=3)s=2;return s}
// Hints never open over anything. The ones with `in` stand in the head of the screen they are about, the first time it opens
// (hintIn); the others show on the field, one small card at a time between fights, two a floor at most (hintTick).
const TIPS={
  relic:{in:1,d:'The chart button at the top lists the relics you hold. Boss relics are the strongest, and most have a price.'},
  boss:{in:1,d:'The keep has repaired half of its missing health, and a new act begins after this.'},
  recruit:{in:1,d:'After every fight one hero may join you for free. Pick one that shares a trait with your team, or a copy towards a two-star.'},
  rest:{in:1,d:'A veteran deals 25% more damage and has 25% more health. A hero can train twice.'},
  treasure:{in:1,d:'Rooms without monsters pay base income but no interest, so fights still matter.'},
  event:{in:1,d:'Unknown rooms hold a gamble, a bargain, a curse or a gift. Read the price before you choose.'},
  merchant:{in:1,d:'Gold spent here earns no interest, so buy what changes your run.'},
  forge:{in:1,d:'Each artifact bends one rule for the rest of the run and makes a build possible. You can carry three.'},
  skies:{in:1,d:'The sky over an act bends its rules. Tap its name at the top left to read it again.'},
  stars:{icn:'star',t:'A star to place',d:'You have a point to spend: the star button at the top opens the Constellation. Every level and every boss gives another.'},
  pacts:{icn:'skull',t:'Pacts',d:'Before a fight you can sign up to two pacts (star button, Pacts). They make it harder and pay when the keep still stands.'},
  marked:{icn:'star',t:'A marked hero',d:'Gilded pays gold, Savage and Fleet hit harder and faster, Arcane casts sooner, and a Hollow hero takes no place on the field.'},
  attuned:{icn:'rune',t:'An attuned rune',d:'It multiplies like any rune and also changes every shot that crosses it. Tap a rune on the field to read what it does.'},
  elite:{icn:'skull',t:'Elite champions',d:'Champions carry a twist, such as Vampiric, Shielded or Undying. Beat them for an item, gold, a recruit and a relic.'},
  potion:{icn:'flask',t:'A potion',d:'It sits below the field, beside your items. Tap it to drink it: most work during a fight.'},
  guards:{icn:'shield',t:'Keep guardians',d:'Your keep fights too. Tap it to see who mans the walls, and train them in the Keep tab between runs.'},
  hunt:{icn:'swords',t:'Hunters',d:'Some of these monsters stop to fight any hero in reach. Frontline heroes with lots of health hold them.'},
  rush:{icn:'arrow',t:'Runners',d:'They ignore your heroes and dash for the keep, dealing double damage. Slow them or kill them on the way.'},
  gates:{icn:'eye',t:'More than one gate',d:'Each glowing gate shows how many monsters it sends, and a dashed road where they walk. No gate can be walled off.'},
  terrain:{icn:'leaf',t:'Terrain',d:'High ground gives shooters +1 range and melee heroes +20% damage. Mud slows monsters, thorns make them bleed. Tap a hex to read it.'},
  rifts:{icn:'eye',t:'Rifts in the sky',d:'Raise land onto a rift to open it: more monsters every fight, and shards for every fight won without a leak. Tap a rift to read it.'},
  omen:{icn:'moon',t:'An omen',d:'The sky over an act bends its rules. Tap its name at the top left to read it again; after each boss you choose the next.'},
  bond:{icn:'link',t:'A bond',d:'Two of your heroes know each other. On touching hexes, once both have cast, they strike together.'},
  lord:{icn:'crown',t:'A Rift Lord',d:'At 5 heat a boss from another realm notices you. It walks in two floors from now. Slay it for shards, a star point, an item part and gold.'},
  grudge:{icn:'skull',t:'A grudge',d:'What broke your keep last time waits in this act, in the red room on the map. Slay it for gems, an item and gold, or go around.'},
  act:{icn:'flag',t:'A new act',d:'New monsters, a new map and a new island. Rune stones you placed come with you; heroes on blocked hexes are back on the bench.'},
};
let TIPQ=[],HINTON=null,HINTC={w:0,n:0},HINTT=0;
const noTips=()=>typeof location!=='undefined'&&/notips/.test(location.search);
const tipSeen=id=>!!(META.tips&&META.tips[id]);
function tipMark(id){META.tips=META.tips||{};META.tips[id]=1;saveMeta()}
function tip(id){if(!DOM||!TIPS[id]||TIPS[id].in||tipSeen(id)||TIPQ.includes(id)||HINTON===id)return;TIPQ.push(id)}
// a hint in the head of a screen: it stays as long as that screen does, and the next one of its kind has none
function hintIn(slot,id,key){const e=$(slot);if(!e)return;const k=id+'|'+(key==null?R.wave:key);if(e.dataset.k===k&&!e.hidden)return;const show=TIPS[id]&&!tipSeen(id)&&!TUT&&!noTips();e.dataset.k=k;e.hidden=!show;if(show){e.textContent=TIPS[id].d;tipMark(id)}}
// a hint on the field: between fights, when nothing else asks for attention
function hintTick(){if(!DOM||!R)return;const box=$('hint');if(R.phase!=='plan'||TUT){if(HINTON)hintOff();return}if(HINTON){hintAway();return}if(!TIPQ.length||noTips())return;
  if(STG||DRAG||UI.expand||CUTON()||reading()||!$('toast').hidden||performance.now()-STGT<700)return;if(HINTC.w!==R.wave)HINTC={w:R.wave,n:0};if(HINTC.n>=2)return;
  // (one that waited so long that it speaks of something no longer there goes back; tipWatch asks for it again when it is)
  const id=TIPQ.shift();if(tipSeen(id)||id==='omen'&&!R.omen||id==='lord'&&!R.lord||id==='guards'&&!(R.guards&&R.guards.length)||id==='potion'&&!R.potions.length)return;const T_=TIPS[id];HINTON=id;HINTC.n++;HINTT=performance.now();$('hintI').innerHTML=icon(T_.icn);$('hintT').textContent=T_.t;$('hintD').textContent=T_.d;box.hidden=false;sfx('pick',.3)}
// it makes room for whatever the player opens, and comes back afterwards
function hintAway(){if(HINTON)$('hint').hidden=reading()}
// closed by its button, the back button or the start of a fight; a hint that was barely up comes back another time
function hintOff(){if(!DOM||!HINTON)return;const id=HINTON;HINTON=null;$('hint').hidden=true;if(performance.now()-HINTT>1500||R.phase==='plan')tipMark(id);else TIPQ.unshift(id)}
function bindTips(){if(!DOM)return;$('hintOk').addEventListener('click',hintOff)}
// what the current state should introduce
function tipWatch(){if(!DOM||!R||!R.live)return;
  if(R.potions.length)tip('potion');if(R.guards&&R.guards.length&&R.wave>1)tip('guards');if(R.act>0)tip('act');if(R.omen)tip('omen');if(R.lord)tip('lord');if(R.phase==='plan'&&!tipSeen('bond')&&bondPairs().length)tip('bond');if(R.map&&grudge()&&!R.grDone&&R.map.nodes&&R.map.nodes.some(row=>row.some(n=>n&&n.gr)))tip('grudge');
  if(R.phase==='plan'&&R.nextQ){if(R.node==='elite'||R.nextQ.some(e=>e.elite))tip('elite');if(R.nextQ.some(e=>MON[e.k].beh==='hunt'))tip('hunt');if(R.nextQ.some(e=>MON[e.k].beh==='rush'))tip('rush');if(R.nextQ.some(e=>e.g))tip('gates');if(R.field.ter&&R.field.ter.some(t=>t))tip('terrain');if(R.wave>=3&&(R.field.sky||[]).some(q=>!q.got))tip('rifts')}}
