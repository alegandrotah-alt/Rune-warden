// ---------- staged onboarding: systems arrive over the first runs, each with a one-time card ----------
// stage 0: first run (shop, traits, maze, runes, items, recruits, a simple map)
// stage 1: from the second run (events, merchant, potions, the oracle, omens)
// stage 2: after reaching act II or three runs (keep guardians)
function stage(){if(SET.allSys||R&&R.daily)return 3;let s=0;if((META.runs||0)>=1)s=1;if((META.best||0)>=10||(META.runs||0)>=3)s=2;return s}
const TIPS={
  stars:{icn:'star',t:'The Constellation',d:'You have a point to spend. The star button at the top opens the Constellation: every level and every boss gives a point, and each star you take must touch one you own. The six outer stars are keystones: great power at a price.'},
  pacts:{icn:'skull',t:'Pacts',d:'Before any fight you can sign up to two pacts (star button, Pacts tab). A pact makes the coming fight harder and pays out when it ends with the keep standing.'},
  marked:{icn:'star',t:'Marked heroes',d:'Now and then the shop offers a hero with a mark: Gilded pays gold, Savage and Fleet hit harder and faster, Arcane casts sooner, and a Hollow hero takes no place on the field. When heroes merge, one mark is kept.'},
  attuned:{icn:'rune',t:'Attuned runes',d:'A coloured rune stone is attuned: it multiplies like any rune and also changes every shot that crosses it. Bosses drop one. Tap a rune on the field to read what it does.'},
  recruit:{icn:'star',t:'Recruits',d:'After every fight you may pick one hero to join you for free. Pick heroes that share traits with your team, or a copy towards a ★2.'},
  elite:{icn:'skull',t:'Elite champions',d:'Elite fights bring champions with a twist: Vampiric, Shielded, Swift, Thorned or Undying. Beat them for an item, gold, a recruit and a relic.'},
  relic:{icn:'gem',t:'Relics',d:'Relics last the whole run. The ◈ button at the top lists yours. Boss relics are the strongest, and most have a price.'},
  rest:{icn:'fire',t:'Campfires',d:'Rest to repair the keep, or train a hero into a veteran: +25% damage and health, up to two ranks. Veterans show chevrons on their plinth.'},
  treasure:{icn:'chest',t:'Treasure',d:'A chest holds gold and a choice of two relics. Rooms without monsters pay base income but no interest, so fights still matter.'},
  potion:{icn:'flask',t:'Potions',d:'Potions sit at the top of the screen. Tap one to drink it. Most work during a wave: freeze everything, burn everything, fill every mana bar.'},
  event:{icn:'question',t:'Unknown rooms',d:'Unknown rooms hold events: a gamble, a bargain, a curse, a gift. Read the price before you choose.'},
  merchant:{icn:'scales',t:'The Merchant',d:'Spend gold on items, potions, relics and training. Gold spent here does not earn interest, so buy what changes your run.'},
  guards:{icn:'shield',t:'Keep guardians',d:'Your keep now fights too. Keep Archers man the walls from the start. Unlock and train more guardians in the Keep tab between runs. Tap the keep in a fight to see them.'},
  hunt:{icn:'swords',t:'Hunters',d:'Some monsters stop to fight any hero in reach. Frontline heroes with lots of health hold them; they also hit back hard.'},
  rush:{icn:'arrow',t:'Runners',d:'Runners ignore your heroes and dash for the keep, dealing double damage if they arrive. Slow them, or kill them before they reach the gate.'},
  boss:{icn:'crown',t:'Act bosses',d:'The last floor of each act is a boss. Beat it for a boss relic, and the keep repairs half of its missing health before the next act.'},
  gates:{icn:'eye',t:'More than one gate',d:'Monsters now come through several gates. Each glowing gate shows how many monsters it will send, and a dashed road shows where they walk. Every gate must keep a road to the keep, so you cannot wall one off.'},
  terrain:{icn:'leaf',t:'Terrain',d:'High ground gives shooters +1 range and melee heroes +20% damage. Monsters wade slowly through mud and bleed in thorns. Nothing can cross water, but arrows fly over it. Tap a hex to see what it is.'},
  rifts:{icn:'eye',t:'Rifts in the sky',d:'Rifts float a hex or three off the island. Raise land onto one (Expand, then tap the rift twice) and it opens: more monsters every fight until the act ends, and every fight won without a leak pays rift shards plus its reward. Further out means a higher tier: more danger, more pay. Tap a rift to read it.'},
  forge:{icn:'hammer',t:'The Artifact Forge',d:'Rift shards forge unique artifacts. Each bends one rule for the rest of the run and makes a build possible. You can carry three, so pick the ones your board can use.'},
  omen:{icn:'moon',t:'Omens',d:'The sky over an act bends its rules: where gold comes from, how the shop works, what the monsters do. Act I\'s omen is fate; after each act boss you read the sky and choose the next one. Tap the omen\'s name at the top left to read it again.'},
  bond:{icn:'link',t:'Bonds',d:'Two of your heroes know each other. Put them on touching hexes: a thread of light joins them, and once both have cast their spell they strike together with a joint attack of their own. A link on a shop card means you already lead that hero\'s partner.'},
  lord:{icn:'crown',t:'A Rift Lord',d:'You opened rifts worth 5 heat, and a boss from another realm has noticed. It walks in with the fight in two floors. Slay it for 6 rift shards, a star point, an item part and gold. Remember that every point of heat also makes all monsters tougher.'},
  grudge:{icn:'skull',t:'A grudge',d:'The monster that broke your keep last time has earned a name, and it waits in this act. Its room on the map wears its portrait. Slay it for gems, a finished item and gold, or take another road.'},
  act:{icn:'flag',t:'A new act',d:'New monsters, a new map and a new field. Rune stones you placed come with you; heroes on tiles that are now blocked go back to the bench.'},
};
let TIPQ=[];
function tip(id){if(!DOM||!TIPS[id])return;META.tips=META.tips||{};if(META.tips[id]||TIPQ.includes(id))return;TIPQ.push(id)}
// cards wait until nothing else is on screen and no wave is running
function tipTick(){if(!DOM||!TIPQ.length||!R||R.phase==='wave'||TUT||typeof location!=='undefined'&&/notips/.test(location.search))return;const busy=['ovStart','ovEnd','ovPause','ovTip'].some(k=>!$(k).hidden);if(busy)return;
  const id=TIPQ.shift();META.tips=META.tips||{};if(META.tips[id])return;META.tips[id]=1;saveMeta();const T_=TIPS[id];
  $('tipI').innerHTML=icon(T_.icn);$('tipT').textContent=T_.t;$('tipD').textContent=T_.d;$('ovTip').hidden=false;sfx('pick',.4)}
function bindTips(){if(!DOM)return;$('tipOk').addEventListener('click',()=>{$('ovTip').hidden=true})}
// what the current state should introduce
function tipWatch(){if(!DOM||!R)return;
  if(R.phase==='reward')tip('recruit');if(R.phase==='pick')tip(R.pickSrc==='boss'?'boss':'relic');if(R.room&&TIPS[R.room.t])tip(R.room.t);
  if(R.potions.length)tip('potion');if(R.guards&&R.guards.length&&R.wave>1)tip('guards');if(R.act>0)tip('act');if(R.omen)tip('omen');if(R.lord)tip('lord');if(R.phase==='plan'&&!META.tips?.bond&&bondPairs().length)tip('bond');if(R.map&&grudge()&&!R.grDone&&R.map.nodes&&R.map.nodes.some(row=>row.some(n=>n&&n.gr)))tip('grudge');
  if(R.phase==='plan'&&R.nextQ){if(R.node==='elite'||R.nextQ.some(e=>e.elite))tip('elite');if(R.nextQ.some(e=>MON[e.k].beh==='hunt'))tip('hunt');if(R.nextQ.some(e=>MON[e.k].beh==='rush'))tip('rush');if(R.wave%10===0&&R.wave<=30)tip('boss');if(R.nextQ.some(e=>e.g))tip('gates');if(R.field.ter&&R.field.ter.some(t=>t))tip('terrain');if(R.wave>=3&&(R.field.sky||[]).some(q=>!q.got))tip('rifts')}}
