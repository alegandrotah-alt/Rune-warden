// ---------- rooms without monsters, spoils after fights, potions ----------
// R.room = {t, ...}: the oracle at the start, a campfire, the merchant, a chest or an event.
// roomView() describes it (title, text, options) so the same logic drives the screen and the test bot.
const potionCap=()=>2+(has('belt')?1:0)+(rank('potion')>=2?1:0);
function gainPotion(id){if(has('sozu')||stage()<1)return false;if(R.potions.length>=potionCap()){toast('Potion slots are full');return false}R.potions.push(id||rndS(POTKEYS));if(DOM)uiPots();return true}
const canAdd=k=>R.bench.includes(null)||allHeroes().filter(h=>h.k===k&&h.star===1).length>=2;
function trainable(){return allHeroes().filter(h=>(h.vet||0)<2)}
function train(h){h.vet=(h.vet||0)+1;fxStar(h);sfx('level',.6);toast(h.vet>1?`${HEROES[h.k].n} is a veteran of the second rank`:`${HEROES[h.k].n} is now a veteran`);if(h.vet>=2)award('vet2')}
const cost=n=>Math.max(1,Math.round(n*(has('membership')?.7:1)*(1-.15*rank('merchant'))));
function relicPool(t){const own=new Set(R.relics),slot=relicSlots()>=1;return RELICS.filter(r=>r.t===t&&!own.has(r.id)&&!(t<4&&r.id==='belt'&&has('sozu'))&&!(slot&&SLOTREL.includes(r.id)))}
function randomRelic(t){const p=relicPool(t);return p.length?rndS(p).id:null}
// the forge takes the shards and the artifact joins the run
function forgeTake(u,c){R.shards=Math.max(0,R.shards-c);R.uniqN=(R.uniqN||0)+1;R.stats.forged=(R.stats.forged||0)+1;calcTraits();modsDirty();sfx('level',.7,.8);if(R.uniq.length>=UNIQ_MAX)award('uniq3')}
// (quiet: the player just picked it, so there is no need to say which one it is)
function gainRelic(id,quiet){if(!id)return;R.relics.push(id);applyRelic(id);calcTraits();if(!quiet)toast('Relic: '+RELIC[id].n);if(R.relics.filter(r=>RELIC[r].t===4).length>=2)award('boss4')}
function heroLine(h){return HEROES[h.k].n+(h.star>1?(DOM?' '+starsH(h.star):' '+h.star+'*'):'')+(h.vet?', veteran':'')}
function enterRoom(t){
  const o={t};
  if(t==='merchant'){const st=[];for(let i=0;i<2;i++)st.push({k:'item',id:rndS(COMPS),c:cost(7)});st.push({k:'item',id:randomFinished(),c:cost(17)});
    for(let i=0;i<2;i++)st.push({k:'potion',id:rndS(POTKEYS),c:cost(6)});const r1=randomRelic(1),r2=randomRelic(2);if(r1)st.push({k:'relic',id:r1,c:cost(15)});if(r2)st.push({k:'relic',id:r2,c:cost(24)});st.push({k:'train',c:cost(12)});o.stock=st}
  if(t==='treasure'){o.gold=8+R.act*5;const a=randomRelic(R.act>=1&&rng()<.5?2:1);let b=randomRelic(R.act>=2?2:1);if(b===a)b=randomRelic(2);o.relics=[a,b].filter(Boolean)}
  if(t==='event'){const id=rndS(EVKEYS.filter(k=>!R.map||!R.map.evSeen||!R.map.evSeen.includes(k))),E=EVENTS[id];Object.assign(o,{id},E.mk?E.mk():{});if(R.map){R.map.evSeen=R.map.evSeen||[];R.map.evSeen.push(id)}}
  R.room=o;R.phase='room';saveRun();showRoom()}
function leaveRoom(){const t=R.room&&R.room.t;R.room=null;if(DOM)$('ovRoom').hidden=true;if(t==='oracle'){enterPlan();omenReveal(R.omen,'fate');return}
  R.calm=(R.calm||0)+1;if(R.calm>=4)award('nofight');finishFloor()}
// a floor with no monsters still counts as a round: income, XP and a fresh shop
function finishFloor(){const inc={base:isO('goldrush')?0:4,int:0,st:0,ex:has('tithe')?1:0};R.gold+=inc.base+inc.ex;gainXP(2+(has('scholar')?2:0)+rank('xp'));if(R.egg>0){R.egg--;if(R.egg===0){R.gold+=35;R.egg=-1;toast('The golden egg hatches: +35 gold')}}
  if(STONE_AT[R.wave])R.stones.push(2);ghostNote(R.wave);R.wave++;omenFloor();rollShop(true);R.freeRoll=rank('reroll')+mods().free;R.node=null;R.nextQ=waveList(R.wave);
  floatText(FW/2,FH*.45,`+${inc.base+inc.ex} gold (no interest without a fight)`,'#ffcf2e',1.1);autoNode();enterPlan()}
function enterPlan(){R.phase='plan';R.queue=null;saveRun();uiRefresh();if(DOM){if(needMap())showMap();else $('ovMap').hidden=true}}
function roomView(){const o=R.room;if(!o)return null;const done=()=>leaveRoom(),V={ic:'?',t:'',d:'',opts:[]};
  if(o.t==='deity'){const tn=a=>a.map(t=>TRAITS[t].n).join(' and ');
    Object.assign(V,o.swap?{ic:icon('dice'),t:'Which god should step aside?',d:'Tap the god to replace. The other two stay on offer.'}:{ic:icon('star'),t:'Choose your god',d:'Each favours two traits and forbids two others, whose heroes never come up in your shop this run.'});
    // in swap mode tapping a god replaces just that one with a god not on offer; otherwise it chooses
    V.opts=o.opts.map((k,i)=>{const D=DEITIES[k];return{deity:k,n:`${D.n}, ${D.t}`,d:`Blesses ${tn(D.bless)}. Forbids ${tn(D.ban)}. ${D.syn.n}: ${D.syn.d} Power: ${D.pw.n}, ${D.pw.d.charAt(0).toLowerCase()+D.pw.d.slice(1)}`,
      act:()=>{if(o.swap){const left=DKEYS.filter(q=>!o.opts.includes(q)&&!(o.seen||[]).includes(q));const nk=rndS(left.length?left:DKEYS.filter(q=>!o.opts.includes(q)));(o.seen=o.seen||[]).push(k);o.opts[i]=nk;o.swap=0;o.rr--;o.fresh=i;sfx('coin',.5,.8);return}
        chooseDeity(k);R.room=o.next?{t:'oracle',opts:o.next}:null;if(!R.room){if(DOM)$('ovRoom').hidden=true;enterPlan()}}}});
    if(o.swap)V.opts.push({n:'Keep all three',d:'Changed your mind: keep the reroll for now.',reroll:1,act:()=>{o.swap=0}});
    else if(o.rr>0)V.opts.push({n:'Reroll one god',d:'Pick one of the three to replace with another god; the other two stay. Once per run.',reroll:1,act:()=>{o.swap=1}})}
  if(o.t==='oracle'){Object.assign(V,{ic:icon('eye'),t:'The oracle at the gate',d:'"Every warden walks the road alone. Take a gift for the journey."'});
    V.opts=o.opts.map(k=>({n:ORACLE[k].n,d:ORACLE[k].d,ic:ORAIC[k],risk:ORACLE[k].risk,act:()=>{oracleGift(k);done()}}))}
  else if(o.t==='rest'){Object.assign(V,{ic:NODES.rest.ic,t:'Campfire',d:'The fire crackles. The night is short: choose one.'});
    if(o.step==='train'){V.d='Who trains tonight? A veteran deals 25% more damage and has 25% more health (two ranks at most).';V.opts=trainable().map(h=>({n:heroLine(h),d:`Rank ${(h.vet||0)+1}`,hero:h.k,act:()=>{train(h);done()}}));V.opts.push({n:'Back',d:'',back:1,act:()=>{o.step=null}})}
    else{const heal=Math.max(0,Math.min(R.hpMax-R.hp,Math.round(R.hpMax*(rank('hearth')?.45:.3))));
      V.opts=[{n:'Rest',ic:'heart',d:has('coffee')?'The Coffee Dripper keeps you awake.':heal?`Repair ${heal} keep health.`:'The keep is already whole.',dis:has('coffee')||!heal,act:()=>{R.hp+=heal;sfx('taken',.5);done()}},
        {n:'Train',ic:'swords',d:has('fusion')?'The Fusion Hammer forbids it.':'A hero becomes a veteran: +25% damage and health.',dis:has('fusion')||!trainable().length,act:()=>{o.step='train'}}];
      if(R.tree&&R.tree.length)V.opts.push({n:'Read the stars',ic:'star',d:`Take back all ${R.tree.length} of your stars and spend the points again.`,act:()=>{starReset();sfx('level',.5);toast('Your stars are yours to place again');done()}});
      if(has('shovel'))V.opts.push({n:'Dig',ic:'hammer',d:'Dig up a random relic.',act:()=>{gainRelic(randomRelic(rng()<.3?2:1));done()}});
      V.opts.push({n:'Move on',d:'Leave the fire behind.',leave:1,act:done})}}
  else if(o.t==='merchant'){Object.assign(V,{ic:NODES.merchant.ic,t:'The merchant',d:'"Gold for goods, warden. Everything here works, mostly."',shop:1});
    for(const s of o.stock){if(s.k==='item')V.opts.push({n:ITEMS[s.id].n,d:ITEMS[s.id].d,cost:s.c,sold:s.sold,dis:R.items.length>=ITEM_MAX,item:s.id,act:()=>{R.gold-=s.c;s.sold=1;dropItem(s.id)}});
      if(s.k==='potion')V.opts.push({n:POTIONS[s.id].n,d:POTIONS[s.id].d,cost:s.c,sold:s.sold||has('sozu'),dis:R.potions.length>=potionCap(),pot:s.id,act:()=>{if(gainPotion(s.id)){R.gold-=s.c;s.sold=1}}});
      if(s.k==='relic')V.opts.push({n:RELIC[s.id].n,d:RELIC[s.id].d,cost:s.c,sold:s.sold,relic:s.id,act:()=>{R.gold-=s.c;s.sold=1;gainRelic(s.id)}});
      if(s.k==='train')V.opts.push({n:'Training',d:'A hero becomes a veteran.',cost:s.c,sold:s.sold||!trainable().length,act:()=>{o.back='merchant';o.step='train'}})}
    if(o.step==='train'){V.shop=0;V.d='Who gets the lessons?';V.opts=trainable().map(h=>({n:heroLine(h),d:`Rank ${(h.vet||0)+1}`,hero:h.k,act:()=>{const s=o.stock.find(q=>q.k==='train');R.gold-=s.c;s.sold=1;train(h);o.step=null}}));V.opts.push({n:'Back',d:'',back:1,act:()=>{o.step=null}})}
    else V.opts.push({n:'Leave',d:'',leave:1,act:done})}
  else if(o.t==='forge'){const c=forgeCost(),out=()=>{R.room=null;if(DOM)$('ovRoom').hidden=true;advance()};
    if(o.swap){const nu=UNIQUES[o.swap];Object.assign(V,{row:1,ic:icon('hammer'),t:'Which artifact gives way?',d:`You can carry ${UNIQ_MAX} artifacts. Shatter one to make room for ${nu.n}.`});
      V.opts=R.uniq.map((u,i)=>({n:'Shatter '+UNIQUES[u].n,d:UNIQUES[u].d,uniq:u,act:()=>{R.uniq[i]=o.swap;forgeTake(o.swap,c);out()}}));
      V.opts.push({n:'Back',d:'',back:1,act:()=>{o.swap=null}})}
    else{Object.assign(V,{row:1,ic:icon('hammer'),t:'The artifact forge',d:`Your ${R.shards} rift shards glow in the forge. ${c} of them make one unique artifact (the next one takes ${c+3}). An artifact bends one rule for the rest of the run; you can carry ${UNIQ_MAX}.`});
      V.opts=o.opts.map(u=>({n:UNIQUES[u].n,d:UNIQUES[u].d,tag:UNIQUES[u].tag,uniq:u,act:()=>{if(R.uniq.length>=UNIQ_MAX){o.swap=u;return}R.uniq.push(u);forgeTake(u,c);out()}}));
      // always worth something, also with three artifacts in hand: raw strength for the whole team, for the rest of the run
      V.opts.push({n:'Temper your weapons',d:`Melt the shards into every hero's weapon and armour: +${TEMPER}% damage and health for the rest of the run.${R.temper?` (You have +${TEMPER*R.temper}% so far.)`:''}`,temper:1,act:()=>{R.shards=Math.max(0,R.shards-c);R.uniqN=(R.uniqN||0)+1;R.temper=(R.temper||0)+1;R.stats.temper=R.temper;modsDirty();for(const h of R.board){h.hpMax=heroMaxHp(h);h.hp=h.hpMax}sfx('level',.7,.9);if(DOM)toast(`Your team is tempered: +${TEMPER*R.temper}% damage and health`);if(R.temper>=3)award('temper3');out()}});
      V.opts.push({n:'Keep the shards',d:'Save them for a later forge.',leave:1,act:out})}}
  else if(o.t==='omen'){Object.assign(V,{ic:icon('moon'),t:'Read the sky',d:R.endless?'The sky turns again. Choose the omen for the next ten floors.':`A new sky rises over act ${['I','II','III'][R.act]}. Choose its omen: it bends the rules until the boss falls.`});
    V.opts=o.opts.map(k=>({n:OMENS[k].n,d:OMENS[k].d,omen:k,act:()=>{R.room=null;if(DOM)$('ovRoom').hidden=true;takeOmen(k);advance()}}))}
  else if(o.t==='chest'){const v=chestNow(),n=chestNext(),foe=chestFoe(),out=()=>{R.room=null;if(DOM)$('ovRoom').hidden=true;advance()};
    Object.assign(V,{row:1,ic:icon('chest'),t:R.chest.n?'The chest you sealed':'The boss’s chest',d:`${R.chest.n?`Its guard is dead, and it has grown: ${gemI}<b>${v}</b> inside.`:`It guarded this: ${gemI}<b>${v}</b> inside.`} Open it now, or seal it and dare the next one.`});
    V.opts=[{n:`Open it for ${gemI}${v}`,ic:'chest',d:'The gems are yours, whatever happens to the keep.',act:()=>{const g=chestTake();sfx('coin',.7);if(DOM)toast(`+${g} gems`);out()}},
      {n:`Seal it for ${gemI}${n}`,ic:'link',risk:1,seal:1,d:`${foe} drags it along and has ${Math.round(SEALHP*(R.chest.n+1)*100)}% more health. Slay it and the chest holds ${n}. If the keep falls first, all of it is lost.${R.won&&!R.rift?' Go home instead of into the Rift, and it opens as it is.':''}`,act:()=>{chestSeal();sfx('block',.6);out()}}]}
  else if(o.t==='gate'){Object.assign(V,{ic:icon('eye'),t:'The Rift opens',d:`${MON[actD(2).boss].n} is dead, and the realm is saved. But beneath the ${actD(2).n.split(' ').pop()} the ground has torn open, and something vast is waking down there: the Rune Devourer. The way to it runs through the Rift: ${RIFTN} floors of void-born monsters that silence, drain and feed on your heroes, where every champion carries two twists, and the Rift Herald waits on the last. Your victory is already counted. Go down, or go home a hero.`});
    V.opts=[{n:'Enter the Rift',d:`Act IV: ${RIFTN} more floors, then the Devourer itself. The keep repairs half of its missing health first.`,risk:1,act:()=>{R.room=null;if(DOM)$('ovRoom').hidden=true;startRift()}},
      {n:'Return home victorious',d:'End the run as a victory.',act:()=>{R.room=null;if(DOM)$('ovRoom').hidden=true;runOver(true)}}]}
  else if(o.t==='devour'){Object.assign(V,{ic:icon('eye'),t:'The hunger beneath',d:'The Herald is silent, and the Rift has gone still. At the bottom of it the Rune Devourer turns to look at you. It takes at most a sliver of its health each second and regrows the rest, its heartbeat grows deadlier every time, it seizes your strongest hero, eats your runes and tears rifts open. A long road, healers and steady damage are the only way.'});
    V.opts=[{n:'Face the Devourer',d:'The last fight. Win or lose, your victory stands.',risk:1,act:()=>{R.room=null;if(DOM)$('ovRoom').hidden=true;enterFinal()}},
      {n:'Climb back out',d:'End the run as a victory.',act:()=>{R.room=null;if(DOM)$('ovRoom').hidden=true;runOver(true)}}]}
  else if(o.t==='treasure'){Object.assign(V,{ic:NODES.treasure.ic,t:'Treasure',d:`An old chest, unguarded. Inside: ${o.gold} gold and two relics. You can only carry one.`});
    V.opts=o.relics.map(id=>({n:RELIC[id].n,d:RELIC[id].d,relic:id,act:()=>{R.gold+=o.gold;gainRelic(id,1);done()}}));if(!V.opts.length)V.opts=[{n:'Take the gold',d:'',act:()=>{R.gold+=o.gold;done()}}]}
  else if(o.t==='event'){const E=EVENTS[o.id];Object.assign(V,{ic:E.ic||icon('question'),t:E.t,d:o.say||E.d});
    if(o.step==='heroes'){V.opts=o.pick.map(k=>({n:HEROES[k].n,d:canAdd(k)?HEROES[k].tr.map(t=>TRAITS[t].n).join(', ')+`, ${HEROES[k].c} gold`:'Your bench is full',dis:!canAdd(k),hero:k,act:()=>{if(!addHero(k,1)){toast('Your bench is full');return}done()}}));V.opts.push({n:'Take nothing',d:'',back:1,act:done})}
    else V.opts=E.opts(o).map(q=>Object.assign({},q,{act:()=>{const r=q.run(o);if(r!=='stay')done()}}))}
  // never a dead end: if nothing can be chosen, offer a way out
  if(!V.opts.some(q=>!q.dis&&!q.sold&&!(q.cost>R.gold)&&!(q.ok&&!q.ok())))V.opts.push({n:'Move on',d:'',leave:1,act:o.t==='oracle'||o.t==='gate'||o.t==='devour'?done:()=>{if(o.step){o.step=null;return}done()}});
  return V}
function roomAct(i){const V=roomView();const q=V&&V.opts[i];if(!q||q.dis||q.sold||q.cost>R.gold||q.ok&&!q.ok())return false;q.act();calcTraits();if(R.room){saveRun();showRoom()}uiRefresh();return true}
const ORAIC={gold:'coin',comp:'sword',potion:'flask',relic:'gem',lvl:'star',stone:'rune',vet:'hero',risk:'drop',risk2:'coin'};
function oracleGift(k){
  if(k==='gold')R.gold+=15;if(k==='comp'){dropItem(rndS(COMPS));dropItem(rndS(COMPS))}if(k==='potion'){gainPotion();gainPotion()}
  if(k==='relic')gainRelic(randomRelic(1));if(k==='lvl'){R.lvl=3;R.xp=0}if(k==='stone')R.stones.push(3);
  if(k==='vet'){const h=allHeroes()[0];if(h)h.vet=1}if(k==='risk'){R.hp-=15;gainRelic(randomRelic(2))}if(k==='risk2'){R.hpMax-=20;R.hp=Math.min(R.hp,R.hpMax);R.gold+=30}}
// ---------- events: little stories with choices ----------
const EVENTS={
  armory:{ic:'⚔',t:'An abandoned armory',d:'Racks of old gear, most of it rusted. A few pieces are still good. Take one.',mk:()=>({c:[rndS(COMPS),rndS(COMPS),rndS(COMPS)]}),opts:e=>e.c.map(c=>({n:'Take the '+ITEMS[c].n,d:ITEMS[c].d,item:c,run:()=>dropItem(c)}))},
  well:{ic:'◌',t:'A cursed well',d:'Something glints at the bottom of the well. The water whispers your name.',opts:()=>[{n:'Reach in',d:'Lose 15 keep health. Gain two item components.',ok:()=>R.hp>15,run:()=>{R.hp-=15;dropItem(rndS(COMPS));dropItem(rndS(COMPS))}},{n:'Walk away',d:'Nothing happens.',run:()=>{}}]},
  gambler:{ic:'⚂',t:'A goblin gambler',d:'"Double or nothing, warden? Well, more or less double."',opts:()=>[{n:'Bet 10 gold',d:'Half the time you win 25 gold back.',ok:()=>R.gold>=10,run:()=>{R.gold-=10;if(rng()<.5){R.gold+=25;toast('You win 25 gold!');sfx('coin',.6)}else toast('The goblin cackles and pockets your gold')}},{n:'Leave',d:'Keep your gold.',run:()=>{}}]},
  pilgrim:{ic:'ᚱ',t:'A rune pilgrim',d:'An old woman covered in glowing tattoos offers you a blessing.',opts:()=>[{n:'A rune stone',d:'Gain a ×2 rune stone.',run:()=>R.stones.push(2)},{n:'Bless the runes',d:'Every rune on the field multiplies by 1 more for the rest of this act.',run:()=>{for(const q of R.field.runes)q.v++}}]},
  drill:{ic:'⚑',t:'A veteran drillmaster',d:'"Your recruits are soft. Give me an afternoon."',opts:()=>[{n:'Drills',d:'Gain 6 XP.',run:()=>gainXP(6)},{n:'Private lessons',d:'Pay 8 gold: your strongest fielded hero becomes a veteran.',ok:()=>R.gold>=8&&R.board.some(h=>(h.vet||0)<2),run:()=>{R.gold-=8;train(R.board.filter(h=>(h.vet||0)<2).sort((a,b)=>HEROES[b.k].c*b.star-HEROES[a.k].c*a.star)[0])}}]},
  altar:{ic:'✝',t:'The forgotten altar',d:'A cracked altar, still warm. It asks for a sacrifice.',opts:()=>[{n:'Offer a hero',d:'Your cheapest hero is gone for good. Gain a random gold relic.',ok:()=>allHeroes().length>1,run:()=>{const h=allHeroes().sort((a,b)=>HEROES[a.k].c*a.star-HEROES[b.k].c*b.star)[0];removeHero(h);for(const it of h.it||[])stashItem(it);gainRelic(randomRelic(2))}},{n:'Pray',d:'Repair 8 keep health.',run:()=>{R.hp=Math.min(R.hpMax,R.hp+8)}},{n:'Leave',d:'',run:()=>{}}]},
  bard:{ic:'♫',t:'A wandering bard',d:'"A song for the road? Or a song for the fight? Both cost the same, which is to say: something."',opts:()=>[{n:'A song for the road',d:'Repair 12 keep health.',run:()=>{R.hp=Math.min(R.hpMax,R.hp+12)}},{n:'A battle hymn',d:'Pay 6 gold: heroes start the next fight with full mana.',ok:()=>R.gold>=6,run:()=>{R.gold-=6;R.hymn=1}},{n:'Leave',d:'',run:()=>{}}]},
  fey:{ic:'❀',t:'A ring of mushrooms',d:'Tiny lights dance in a perfect circle of mushrooms. Stepping in feels... changeable.',opts:()=>[{n:'Dance',d:'A random one-star hero you own turns into a random hero that costs 1 more.',ok:()=>allHeroes().some(h=>h.star===1&&HEROES[h.k].c<5),run:()=>{const h=rndS(allHeroes().filter(h=>h.star===1&&HEROES[h.k].c<5));transmute(h)}},{n:'Pick mushrooms',d:'Gain a random potion.',run:()=>gainPotion()},{n:'Leave',d:'',run:()=>{}}]},
  hoard:{ic:'◆',t:'A sleeping dragon\'s hoard',d:'A mountain of gold, and something huge breathing on top of it.',opts:()=>[{n:'Fill your pockets',d:'+35 gold. Your next fight has two more elite champions.',run:()=>{R.gold+=35;R.hoard=1}},{n:'Take one gem',d:'+10 gold.',run:()=>{R.gold+=10}},{n:'Tiptoe away',d:'',run:()=>{}}]},
  library:{ic:'❑',t:'The sunken library',d:'Water drips onto shelves of old war journals.',opts:e=>[{n:'Study tactics',d:'Choose a free hero from three, one cost above what your shop usually offers.',run:()=>{e.step='heroes';e.pick=rollRecruits(3,1);return 'stay'}},{n:'Read the runes',d:'Gain a ×2 rune stone.',run:()=>R.stones.push(2)}]},
  smithy:{ic:'⚒',t:'A dwarven smithy',d:'"Bring me scrap, I\'ll bring you steel. Bring me gold, I\'ll bring you better."',opts:()=>[{n:'Reforge',d:'Pay 6 gold: a component on your item rack becomes a random finished item.',ok:()=>R.gold>=6&&R.items.some(isComp),run:()=>{R.gold-=6;const i=R.items.findIndex(isComp);R.items.splice(i,1);dropItem(randomFinished())}},{n:'Buy scrap',d:'Pay 5 gold: a random item component.',ok:()=>R.gold>=5,run:()=>{R.gold-=5;dropItem(rndS(COMPS))}},{n:'Leave',d:'',run:()=>{}}]},
  mirror:{ic:'◐',t:'A cursed mirror',d:'Your reflection is a little late, and it is holding someone else.',opts:()=>[{n:'Reach through',d:'Lose 10 keep health. Copy a random hero you own, as a one-star.',ok:()=>R.hp>10&&allHeroes().length>0,run:()=>{R.hp-=10;const h=rndS(allHeroes());if(!addHero(h.k,1,true))toast('Your bench is full')}},{n:'Smash it',d:'Gain 6 gold from the silver frame.',run:()=>{R.gold+=6}}]},
  merchant2:{ic:'⚖',t:'A peddler with one cart',d:'"Only one thing left, friend. Fair price."',mk:()=>({it:randomFinished()}),opts:e=>[{n:'Buy the '+ITEMS[e.it].n,d:ITEMS[e.it].d+' (12 gold)',item:e.it,ok:()=>R.gold>=12,run:()=>{R.gold-=12;dropItem(e.it)}},{n:'Leave',d:'',run:()=>{}}]},
};
Object.assign(EVENTS,{
  beastmaster:{ic:'ᛒ',t:'A beastmaster\'s camp',d:'Cages, straw and a great many eyes in the dark. "They only bite monsters. Mostly."',mk:()=>({k:rndS(HKEYS.filter(k=>HEROES[k].tr.includes('beast')&&HEROES[k].c<=3))}),opts:e=>[{n:'Take the '+HEROES[e.k].n,d:'It joins your bench. '+HEROES[e.k].d,hero:e.k,ok:()=>canAdd(e.k),run:()=>addHero(e.k,1,true)},{n:'Watch them train',d:'Gain 5 XP.',run:()=>gainXP(5)}]},
  surveyor:{ic:'▲',t:'A royal surveyor',d:'"Give me a morning and a few coins and I will move the earth for you."',opts:()=>[{n:'Raise the ground',d:'Pay 6 gold: three empty hexes become high ground.',ok:()=>R.gold>=6,run:()=>{R.gold-=6;terraform(1,3)}},{n:'Plant brambles',d:'Three hexes of the road grow thorns.',run:()=>terraform(3,3,1)},{n:'Send him away',d:'Nothing happens.',run:()=>{}}]},
  sealedgate:{ic:'ᚱ',t:'A half-sealed gate',d:'Old wards still cling to the stones. With the right word they would hold a while longer.',opts:()=>[{n:'Speak the word',d:'One fewer gate opens for the next 3 fights.',run:()=>{R.seal=3;R.nextQ=waveList(R.wave)}},{n:'Pry out the wardstones',d:'Gain 12 gold.',run:()=>{R.gold+=12}}]},
  moonshrine:{ic:'☾',t:'A moonlit shrine',d:'The pool is perfectly still. Something old is listening.',opts:()=>[{n:'Pray',d:'The keep repairs 15 health.',run:()=>{R.hp=Math.min(R.hpMax,R.hp+15)}},{n:'Offer blood',d:'Lose 12 keep health: your cheapest one-star hero on the field becomes a two-star.',ok:()=>R.hp>12&&R.board.some(h=>h.star===1),run:()=>{R.hp-=12;const h=R.board.filter(h=>h.star===1).sort((a,b)=>HEROES[a.k].c-HEROES[b.k].c)[0];h.star=2;fxStar(h);calcTraits()}}]},
});
// change a few hexes of terrain: free ones anywhere, or ones on the road
function terraform(t,n,road){const F=R.field,ok=(c,r)=>!F.blk[r*COLS+c]&&!F.ter[r*COLS+c]&&!runeAt(c,r)&&!portalAt(c,r)&&!isGate(c,r)&&c>0&&c<COLS-1;let cells=[];
  if(road)cells=(F.route||[]).filter(([c,r])=>ok(c,r));else for(let r=0;r<ROWS;r++)for(let c=2;c<COLS-2;c++)if(ok(c,r))cells.push([c,r]);
  for(let i=0;i<n&&cells.length;i++){const [c,r]=cells.splice((rng()*cells.length)|0,1)[0];F.ter[r*COLS+c]=t}calcTraits();if(typeof bgDirty!=='undefined')bgDirty=1}
// longer stories: several steps, and the choice at each one changes what comes next
Object.assign(EVENTS,{
  tower:{ic:'▲',t:'The leaning tower',d:'A watchtower sags over the road, its stairs half gone. Things glint on every landing.',mk:()=>({fl:0,gold:0,comp:0,rel:0}),
    opts:e=>{const risk=[10,30,50][e.fl],find=['12 gold','an item component','a gold relic'][e.fl],have=[e.gold?e.gold+' gold':'',e.comp?'an item component':'',e.rel?'a gold relic':''].filter(Boolean).join(', ');
      const take=()=>{R.gold+=e.gold;if(e.comp)dropItem(rndS(COMPS));if(e.rel)gainRelic(randomRelic(2))};
      return[{n:e.fl?'Climb higher':'Climb the stairs',d:`${find[0].toUpperCase()+find.slice(1)} on the next landing. ${risk}% chance the stairs give way: lose 8 keep health and everything you found here.`,ok:()=>R.hp>8,
        run:()=>{if(rng()*100<risk){R.hp-=8;toast('The stairs give way! You crawl out with nothing.');sfx('lose',.4);return}if(e.fl===0)e.gold=12;if(e.fl===1)e.comp=1;if(e.fl===2)e.rel=1;e.fl++;if(e.fl>=3){take();toast('You reach the top and carry it all down');return}e.say=`Landing ${e.fl} of 3. So far you carry ${have?have+' and ':''}${find}. The stairs above look worse.`;return'stay'}},
        {n:e.fl?'Climb down with what you have':'Leave it be',d:have?'Keep '+have+'.':'',run:take}]}},
  duel:{ic:'⚔',t:'A champion at the crossroads',d:'A knight in battered plate bars the way. "One of yours against me. No blood, just honour, and a purse on it."',
    opts:e=>{if(!e.on)return[{n:'Accept the duel',d:'Choose a hero to fight. Win: that hero becomes a veteran and you gain 15 gold. Lose: you pay 8 gold.',ok:()=>R.board.length>0,run:()=>{e.on=1;e.say='"Good. Choose your champion." Stronger heroes win more often.';return'stay'}},{n:'Pay the toll',d:'Lose 4 gold and walk on.',ok:()=>R.gold>=4,run:()=>{R.gold-=4}},{n:'Take the long way round',d:'',run:()=>{}}];
      return R.board.slice().sort((a,b)=>HEROES[b.k].c*b.star-HEROES[a.k].c*a.star).slice(0,4).map(h=>{const p=Math.round(clamp(.2+.11*HEROES[h.k].c*h.star+.1*(h.vet||0),.25,.92)*100);return{n:heroLine(h),d:`${p}% to win.`,hero:h.k,run:()=>{if(rng()*100<p){if((h.vet||0)<2)train(h);R.gold+=15;toast(`${HEROES[h.k].n} wins the duel!`);sfx('level',.6)}else{R.gold=Math.max(0,R.gold-8);toast(`${HEROES[h.k].n} is knocked flat. The knight takes his purse.`)}}}})}},
  sphinx:{ic:'◐',t:'The riddling statue',d:'A stone face in the cliff opens one eye. "Two answers right, and I give. One wrong, and I take."',mk:()=>({n:0,q:(rng()*RIDDLES.length)|0,ord:rng()<.5?[0,1,2]:rng()<.5?[1,0,2]:[2,1,0]}),
    opts:e=>{const Q=RIDDLES[e.q%RIDDLES.length];if(!e.say)e.say=`A stone face in the cliff opens one eye. "Two answers right, and I give. One wrong, and I take." It asks: "${Q.q}"`;
      return e.ord.map(i=>({n:Q.a[i],d:'',run:()=>{if(i!==0){R.gold=Math.max(0,R.gold-8);toast('"Wrong." The eye closes. You are 8 gold lighter.');return}e.n++;if(e.n>=2){gainRelic(randomRelic(1));toast('"Right again." The statue spits out a relic.');sfx('level',.6);return}e.q++;e.ord=rng()<.5?[1,2,0]:[2,0,1];e.say=`"Right. One more." It asks: "${RIDDLES[e.q%RIDDLES.length].q}"`;return'stay'}})).concat([{n:'Walk away',d:'',run:()=>{}}])}},
});
// the first answer of each riddle is the right one; the statue shuffles them
const RIDDLES=[{q:'Cross me and an arrow grows; walk through me and a monster does. Name us both.',a:['A rune and a portal','A hill and a bog','A gate and a breach']},
  {q:'Three of me make one of me, only better.',a:['A hero','A relic','A potion']},
  {q:'I pay you for sitting still: one coin for every ten you keep.',a:['Interest','A win streak','The merchant']},
  {q:'I never swing a blade, yet where I stand the road must bend.',a:['Any hero on the field','A rune stone','The keep']},
  {q:'I wake when a fight runs long, and then no stun or shove will hold me.',a:['Frenzy','A boss','An elite']}];
const EVKEYS=Object.keys(EVENTS);
applyIcons();
function transmute(h){const c=Math.min(5,HEROES[h.k].c+1),opts=HKEYS.filter(k=>HEROES[k].c===c&&(unlocked(k)||R.daily)&&k!==h.k);if(!opts.length)return;const k=rndS(opts);toast(`${HEROES[h.k].n} becomes ${HEROES[k].n}!`);h.k=k;if(h.c>=0)fxStar(h);merge(h)}
// ---------- spoils after a fight: pick a recruit (like a card reward), plus gold, items and potions ----------
function rollRecruits(n,bonus){const out=[];for(let i=0;i<n;i++){const lv=Math.min(10,R.lvl+(bonus||0));const o=ODDS[lv];let x=rng()*100,t=1;for(let q=0;q<5;q++){x-=o[q];if(x<0){t=q+1;break}}
    let opts=[];for(;t>=1;t--){opts=HKEYS.filter(k=>HEROES[k].c===t&&(R.pool[k]>0)&&!out.includes(k));if(opts.length)break}if(opts.length)out.push(rndS(opts))}return out}
function makeSpoils(node,won,gold,rp){const S={node,won,lines:gold?[['gold',`+${gold} gold`]]:[],heroes:[]};
  if(rp)S.lines.push(['shard',`+${rp.sh} rift shard${rp.sh>1?'s':''} (${R.shards}/${forgeCost()} for an artifact)`+(rp.gold?`, +${rp.gold} rift gold`:'')]);
  const elite=node==='elite',boss=node==='boss';
  if(isO('draft')){S.heroes=draftHeroes(5);S.picks=3}
  else S.heroes=rollRecruits(3+(rank('recruit')?1:0)+(has('prayer')&&node==='battle'?1:0),elite||boss||has('prayer')&&rng()<.35?1:0);
  if(node==='battle'){R.gold+=2;S.lines.push(['gold','+2 spoils'])}
  if(elite){const c=rndS(COMPS);dropItem(c);R.gold+=4;S.lines.push(['item',`${ITEMS[c].n} and 4 gold from the elite`]);R.stats.elites=(R.stats.elites||0)+1;if(R.stats.elites>=5)award('elite5')}
  if((elite||boss)&&has('toolbox')){const c=rndS(COMPS);dropItem(c);S.lines.push(['item',`${ITEMS[c].n} from the Toolbox`])}
  if(!has('sozu')&&stage()>=1&&rng()<(elite?.6:boss?0:.4)&&R.potions.length<potionCap()){const p=rndS(POTKEYS);gainPotion(p);S.lines.push(['potion',`${POTIONS[p].n} found`])}
  if(has('bloodvial')){R.hp=Math.min(R.hpMax,R.hp+2)}
  return S}
function takeRecruit(i){const S=R.spoils;if(!S)return false;if(i<0)R.gold+=2;else{const k=S.heroes[i];if(!k||!addHero(k,1)){toast('Your bench is full: tap Make room, or skip');return false}sfx('pick',.55);
    // the draft: stay on the screen until three are picked
    if(S.picks>1){S.picks--;S.heroes.splice(i,1);if(S.heroes.length){saveRun();showSpoils();if(DOM)uiRefresh();return true}}}
  R.spoils=null;if(DOM)$('ovReward').hidden=true;advance();return true}
// after a fight, the queued screens play one after another, then you are back on the map
function advance(){const q=R.queue||[];const s=q.shift();if(!s){enterPlan();return}
  if(s==='spoils'){if(!R.spoils){advance();return}R.phase='reward';saveRun();showSpoils();return}
  if(s==='relic'){offerRelics(rng()<.6?1:2,'elite');return}
  if(s==='boss'){offerRelics(4,'boss');return}
  if(s==='gate'||s==='devour'){R.room={t:s};R.phase='room';saveRun();showRoom();return}
  if(s==='chest'){if(!R.chest){advance();return}R.room={t:'chest'};R.phase='room';saveRun();showRoom();return}
  if(s==='forge'){if(R.shards<forgeCost()){advance();return}const own=new Set(R.uniq),pool=UKEYS.filter(k=>!own.has(k)),opts=[];while(opts.length<3&&pool.length)opts.push(pool.splice((rng()*pool.length)|0,1)[0]);if(!opts.length){advance();return}
    R.room={t:'forge',opts,swap:null};R.phase='room';saveRun();showRoom();return}
  if(s==='omen'){const o=stage()<1?[]:omenOffer(3);if(!o.length){advance();return}R.room={t:'omen',opts:o};R.phase='room';saveRun();showRoom();return}
  if(s==='endless'){offerRelics(rng()<.3?3:2,'endless');return}
  advance()}
// ---------- act IV ----------
// down into the Rift: a new field, a short map, void-born monsters; the Herald on the last floor
function startRift(){endOmen();R.rift=1;R.act=3;R.leakAct=0;R.calm=0;award('gate');const fix=Math.ceil((R.hpMax-R.hp)*.5);R.hp+=fix;genField();if(guardLv('oracle')>=3)R.stones.push(2);if(!R.daily&&stage()>=2)giftGuard();
  genMap();R.nextQ=waveList(R.wave);autoNode();bgDirty=1;banner('Act IV, the Rift','#d6a8ff');if(fix>0)floatText(FW+T*.2,FH/2-T*1.2,'+'+fix,'#7dff9a',1.3);enterPlan()}
// the Devourer itself, with an escort from the Rift
function enterFinal(){R.final=1;R.node='final';R.map=null;R.nextQ=tagGates([{k:'devourer'}].concat(Array.from({length:16},(_,i)=>({k:rndS(actD(R.act).roster),elite:i%4===3?1:0}))),30);enterPlan()}
// ---------- room pictures: a small scene at the top of every room, on an isle of the act's own land ----------
// each piece: [what, x, depth, size, flip]. x and depth in hexes from the middle of the isle (a negative depth lies further back). 'H:key' is a hero,
// 'M:key' a monster, 'TEAM' your two strongest heroes, 'KEEP' your castle, 'GATE' the monsters' gate, 'L:n' something that grows or stands on this land
// ('bog:0' on another one), everything else a piece of furniture (tools/land/marks.py)
const SCENES={
  oracle:[['orb',.5,.05,1.2],['H:hexwitch',-.6,.0,1.1],['urn',1.45,-.3,.8],['L:4',-1.5,-.4]],
  rest:[['tent',.95,-.34,1.1],['fire',.05,.22,.75],['TEAM',-.72,.0],['pack',1.55,.30,.6]],
  merchant:[['stall',.45,-.15,1.15],['H:tinker',-.75,.1],['chest',-1.5,-.15,.65]],
  treasure:[['chest',.0,.05,1.25],['gem',1.15,.0,.75],['urn',-1.2,-.12,.8],['L:0',1.75,-.5]],
  chest:[['chest',.35,.0,1.35],['TEAM',-.9,.12],['L:0',1.7,-.45]],
  omen:[['orb',0,0,1.2],['TEAM',-1.1,.1]],
  gate:[['GATE',.45,-.30,1.15],['TEAM',-.70,.20],['L:3',1.6,-.1],['L:1',-1.6,-.4]],
  devour:[['M:devourer',.55,.05,1.55,1],['TEAM',-.85,.22,.95]],
  armory:[['rack',.15,-.18,1.3],['chest',1.35,.12,.75],['anvil',-1.2,.08,.85]],
  well:[['well',.1,.0,1.35],['urn',-1.1,.1,.65],['L:4',1.3,-.35]],
  gambler:[['dice',.25,.12,1.1],['H:cutpurse',-.6,.0,1.05],['chest',1.25,-.12,.7]],
  pilgrim:[['H:druid',-.25,.0,1.12,1],['pack',.75,.18,.85],['shrine',-1.35,-.30,.95],['L:4',1.55,-.4]],
  drill:[['H:squire',-.95,.08],['H:berserker',.08,.0,1.08,1],['rack',1.18,-.28,.95]],
  altar:[['altar',.0,.0,1.25],['L:3',-1.35,-.35],['L:0',1.4,-.35]],
  bard:[['fire',.55,.18,.75],['H:archer',-.35,.0,1.05],['tent',1.22,-.40,.82]],
  fey:[['bog:0',-.62,.0,.62],['bog:0',-.28,-.36,.52],['bog:0',.30,-.38,.55],['bog:0',.68,-.04,.64],['bog:0',.36,.26,.55],['bog:0',-.24,.30,.6],['wood:2',-1.55,-.45],['wood:0',1.55,-.45]],
  hoard:[['M:dragon',.50,.18,1.45,1],['chest',-.85,.15,.95],['gem',-1.62,-.05,.6],['urn',1.65,.18,.6]],
  library:[['books',.40,.05,1.2],['H:apprentice',-.65,.0,1.05],['urn',1.45,-.22,.7]],
  smithy:[['anvil',.22,.15,1.05],['H:berserker',-.72,.0,1.08],['rack',1.18,-.28,.95]],
  forge:[['anvil',.05,.12,1.3],['gem',1.15,.0,.8],['cauldron',-1.15,-.08,.95]],
  mirror:[['mirror',.05,.0,1.4],['L:3',-1.3,-.3],['L:0',1.35,-.3]],
  merchant2:[['stall',.95,-.30,1.0],['H:cutpurse',-.10,.05,1.05,1],['chest',-1.05,.12,.7]],
  beastmaster:[['tent',1.15,-.38,1.0],['H:wolf',-1.15,.12,.95],['H:fox',-.45,.28,.8],['H:scout',.20,.0,1.05,1]],
  surveyor:[['H:scout',-.35,.05,1.05],['pack',.75,.16,.9],['L:2',1.55,-.35],['L:0',-1.5,-.35]],
  sealedgate:[['GATE',.0,-.25,1.25],['L:4',-1.45,-.1],['L:3',1.45,-.1]],
  moonshrine:[['shrine',.0,.0,1.35],['L:4',-1.25,-.35],['L:2',1.3,-.3]],
  tower:[['KEEP',.45,-.18,.80],['chest',-1.1,.15,.75]],
  duel:[['TEAM',-.70,.05],['H:blackknight',.75,.0,1.45,1]],
  sphinx:[['face',.05,.0,1.45],['L:0',-1.65,-.35],['L:4',1.65,-.35]],
};
// lights of their own: [x, height, size, colour]
const SCLIT={rest:[.05,.25,1.5,'255,140,60'],bard:[.55,.25,1.5,'255,140,60'],smithy:[.22,.55,1.0,'255,120,40'],forge:[.05,.65,1.2,'255,120,40'],altar:[0,.65,1.3,'170,90,255'],oracle:[.5,.8,1.2,'160,120,255'],moonshrine:[0,.75,1.2,'140,200,255'],sphinx:[.2,.6,.9,'255,170,60'],well:[.1,.4,1.0,'90,180,255'],mirror:[.05,.7,1.2,'90,130,255'],treasure:[0,.4,1.2,'255,200,90'],chest:[.35,.4,1.2,'255,200,90'],hoard:[-.85,.4,1.0,'255,200,90'],gate:[.45,.6,1.3,'180,80,255'],sealedgate:[0,.6,1.2,'150,90,255'],devour:[.45,.8,1.7,'190,70,255'],fey:[0,.35,1.2,'90,255,220']};
// (upright the picture is nearly square and fills the top of the screen; sideways it stands tall on the left)
function drawRoomArt(tries){if(!DOM||!R||!R.room)return;const cvs=$('roomArt');if(!cvs||!cvs.getContext||cvs.hidden)return;const o=R.room,key=o.t==='event'?o.id:o.t,S=SCENES[key];if(!S)return;
  const dpr=Math.min(3,window.devicePixelRatio||1),w=Math.round(Math.max(200,cvs.clientWidth)*dpr),h=Math.round(Math.max(120,cvs.clientHeight)*dpr);if(cvs.width!==w||cvs.height!==h){cvs.width=w;cvs.height=h}const g=cvs.getContext('2d');if(!g||!g.createLinearGradient)return;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.imageSmoothingQuality='high';
  // u: a hex on this picture; the middle of the isle lies at (cx, base)
  const b=landOf(R.act),u=Math.min(w*.262,h*(ROT?.40:.34)),cx=w*(ROT?.5:.46),base=h*(ROT?.555:.70),hz=base-u*(ROT?.72:.95),D=Math.max(w*1.3,hz/.30,(h-hz)/.66),q=u/PPT,sh=landSh(),sd=(R.seed||0)+R.wave*13;let missing=skyOn(g,w,h,D,(w-D)/2-D*.04,hz-D*.325,0,0)?0:1;
  const K_={},cut=(s,k,z,op)=>{const id=s+k+z.toFixed(4);if(!K_[id])K_[id]=cutOut(s,k,z,1,op);if(!K_[id])missing++;return K_[id]},put=(c,x,y)=>{if(c)g.drawImage(c.c,Math.round(x-c.ax),Math.round(y-c.ay))},hz_=hexRGB(hazeOf());
  // the isle: hexes of the land, from back to front, their cliffs lost in the haze
  if(LANDOK()){const L=[];for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const x=ROT?i*.866:i+(j&1?.5:0),y=ROT?j+(i&1?.5:0):j*.866,e=(x/2.35)**2+(y/1.35)**2+((hh(i+5,j+7,sd)%100)/100-.5)*.35;if(e<1.12)L.push([x,y,i,j])}L.sort((a,b)=>a[1]-b[1]);for(const [x,y,i,j] of L)put(cut(sh,'g'+hh(i+9,j+3,sd)%6,q,{hz:hz_,haze:.55,from:.42}),cx+x*u,base+y*u*VY)}
  const TM=R.board.concat(R.bench.filter(Boolean)).sort((a,b)=>HEROES[b.k].c*b.star-HEROES[a.k].c*a.star).slice(0,2),P=[];
  for(const [k,x,d,z,f] of S){if(k==='TEAM')TM.forEach((t,i)=>P.push(['H:'+t.k,x-.55*i,d-.16*i,(z||1)*(HEROES[t.k].sz||1),f]));else P.push([k,x,d,z||1,f])}P.sort((a,b)=>a[2]-b[2]);
  const soft=glow('0,0,0'),dark=(x,y,r)=>{if(soft){g.globalAlpha=.55;g.drawImage(soft,x-r*.85,y-r*.34,r*2,r*.72);g.globalAlpha=1}};
  for(const [k,x,d,z,f] of P){const X=cx+x*u,Y=base+d*u*VY;if(k[1]===':'&&(k[0]==='H'||k[0]==='M')){const s=u*1.62*z,im=frame((k[0]==='H'?'h_':'m_')+k.slice(2),160,0,s);if(!im){missing++;continue}dark(X,Y,s*.24);g.save();g.translate(X,Y);if(f)g.scale(-1,1);g.drawImage(im,-s/2,-s*.86,s,s);g.restore();continue}
    if(k==='KEEP'){dark(X,Y,u*z*.95);put(cut(sheet('keep_'+SET.skin)?'keep_'+SET.skin:'keep_blue','k',q*z,{}),X,Y);continue}
    if(k==='GATE'){put(cut('works','gate_'+(ROT?'P':'L'),q*z,{}),X,Y);const e=u*z,gl=glow('150,70,255');if(gl){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.55;g.drawImage(gl,X-e*.62,Y-e*1.15,e*1.24,e*1.3);g.restore()}continue}
    const m=/^(L|bog|wood|crypt|frost|ember|dunes|rift):(\d)$/.exec(k);if(m){const l='obs_'+(m[1]==='L'?b:m[1]);put(cut(l,'s'+m[2],q*z,{}),X,Y);put(cut(l,m[2],q*z,{}),X,Y);continue}
    dark(X,Y,u*z*.5);put(cut('rooms',k,q*z,{}),X,Y)}
  const lt=SCLIT[key],gl=lt&&glow(lt[3]);if(gl){g.save();g.globalCompositeOperation='lighter';const r=u*lt[2],X=cx+lt[0]*u,Y=base-lt[1]*u;g.globalAlpha=.30;g.drawImage(gl,X-r,Y-r,r*2,r*2);g.globalAlpha=.24;g.drawImage(gl,X-r*2,Y-r*1.7,r*4,r*3.6);g.restore()}
  // mist at the foot of the isle
  {const mc=OM()?hexRGB(mixHex(OM().sky[1],'#ffffff',.35)):MISTC[b];for(let i=0;i<3;i++){const pf=puff(mc,i);if(!pf)break;const z=w*(.55+.12*i);g.globalAlpha=.6;g.drawImage(pf,cx+(i-1)*w*.32-z/2,base+u*(1.05+.12*i)-z*.25,z,z*.5)}g.globalAlpha=1}
  // sprites still loading: paint again shortly (onSheet does it too, the moment one arrives)
  if(missing&&(tries||0)<16)setTimeout(()=>{if(R&&R.room===o&&!$('ovRoom').hidden)drawRoomArt((tries||0)+1)},260)}
// ---------- potions ----------
function usePotion(i){const id=R.potions[i],P=POTIONS[id];if(!P)return false;
  if(P.wave&&R.phase!=='wave'){toast(`${P.n}: drink it during a wave`);return false}if(P.plan&&R.phase!=='plan'){toast(`${P.n}: drink it between waves`);return false}
  R.potions.splice(i,1);R.stats.pots=(R.stats.pots||0)+1;if(R.stats.pots>=5)award('potion5');sfx('item',.6,.8);const B=R.b;
  if(id==='fire'){for(const m of B.mons)if(m.hp>0){dealRaw(m,m.max*(m.boss?.06:.2),null,0,{big:1});fx({k:'fire',x:m.x,y:m.y,r:T*.5,dur:.5,col:'#ff7a2a'})}shake(6)}
  if(id==='frost'){for(const m of B.mons){m.stunT=Math.max(m.stunT,3);}fx({k:'ice',x:FW/2,y:FH/2,r:FW*.45,dur:.8,col:'#8ad8ff'})}
  if(id==='heal'){R.hp=Math.min(R.hpMax,R.hp+25)}
  if(id==='rage'){B.rageT=8}
  if(id==='mana'){for(const h of R.board)if(!h.ko)h.mana=HEROES[h.k].mana}
  if(id==='phoenix'){for(const h of R.board){if(h.ko){h.ko=0;h.hp=h.hpMax*.5}else healHero(h,h.hpMax*.5)}}
  if(id==='gold')R.gold+=12;if(id==='ink')R.ink=1;if(id==='insight')gainXP(6);
  toast(P.n+': '+P.d);uiRefresh();if(R.phase==='plan')saveRun();return true}
// ---------- room, spoils and potion screens ----------
// roomView() says what a room offers; here it becomes pictures and choices. Ways out (leave, back, reroll) stand in the foot of
// the screen, so they are always in sight, however long the list above them is
function showRoom(){if(!DOM)return;const V=roomView(),ov=$('ovRoom');if(!V){ov.hidden=true;return}const o=R.room,t=o.t,key=t==='event'?o.id:t,box=$('roomList'),foot=$('roomFoot'),wide=['deity','omen','merchant'].includes(t)&&!o.step;
  $('roomI').innerHTML=V.ic;$('roomT').textContent=V.t;$('roomD').innerHTML=V.shop?`<span class="qt">${V.d}</span> You carry <b class="pays" style="color:var(--gold)">${coin}${R.gold}</b>.`:V.d;hintIn('roomH',t==='omen'?'skies':t,R.wave+key);
  still('ovRoom',R.wave+key+(o.step||'')+(o.swap||'')+(o.say||''));const art=!!SCENES[key]&&!wide;ov.classList.toggle('art',art);$('roomArt').hidden=!art;ov.classList.toggle('wide',wide);
  box.className='opts'+(V.shop?' wares':t==='omen'?' skies':t==='deity'?' gods':'');box.innerHTML='';foot.innerHTML='';
  V.opts.forEach((q,i)=>{const off=!!(q.dis||q.sold||q.cost>R.gold||q.ok&&!q.ok()),go=()=>{if(box.dataset.busy)return;box.dataset.busy=1;roomAct(i);delete box.dataset.busy};let b;
    if(q.leave||q.back||q.reroll||t==='event'&&!q.d&&!q.item&&!q.hero&&V.opts.length>1&&i===V.opts.length-1){b=document.createElement('button');b.type='button';b.className='btn'+(V.opts.length===1?' pri':'');b.innerHTML=(q.reroll&&!o.swap?icon('dice'):'')+`<span>${q.n}</span>`;foot.appendChild(b)}
    else{const P=q.uniq?{col:UCOL,pic:hx_(icon(UNIQUES[q.uniq].ic))}:q.temper?{col:'#ffb070',pic:hx_(icon('hammer'))}:q.item?{col:ITEMS[q.item].col,pic:hx_(isComp(q.item)?ITEMS[q.item].ic:ITEMS[ITEMS[q.item].c[0]].ic)}:q.pot?{col:POTIONS[q.pot].col,pic:hx_(POTIONS[q.pot].ic)}:q.relic?{col:RELCOL[RELIC[q.relic].t],pic:hx_(relIc(RELIC[q.relic]))}:q.hero?{col:TIERCOL[HEROES[q.hero].c],hero:q.hero}:q.cost?{col:'#9ad0ff',pic:hx_(icon('sword'))}:{col:q.risk?'#ff6a5a':null,pic:q.ic?hx_(icon(q.ic)):''};
      const pay=q.cost?payH(q.sold?'sold':q.cost,q.sold||q.cost>R.gold?'no':''):'';if(q.sold)b=optBtn(Object.assign({n:q.n,d:q.d,payTop:'<span class="pay no">sold</span>'},P));else b=optBtn(Object.assign({n:q.n,s:q.tag?'For '+q.tag:'',d:q.d,payTop:pay},P));if(!P.col)for(const v of ['--h','--s','--g'])b.style.removeProperty(v);
      if(q.omen){const O=OMENS[q.omen];litEl(b,O.col);b.classList.remove('noart');b.classList.add('omcard')}
      if(q.deity){const D=DEITIES[q.deity],ch=a=>a.map(trChip).join('');litEl(b,D.col);b.classList.remove('noart');b.dataset.dy=q.deity;b.innerHTML=`<span class="pic"><canvas class="mo"></canvas>${hx_(icon(D.ic))}</span><span class="tx"><b class="n">${D.n}</b><span class="s">${D.t[0].toUpperCase()+D.t.slice(1)}</span><span class="bf"><span><i class="w">Blesses</i>${ch(D.bless)}</span><span class="no"><i class="w">Forbids</i>${ch(D.ban)}</span></span><span class="d"><b>${D.syn.n}</b>: ${D.syn.d}</span><span class="d"><b>${D.pw.n}</b>, once per fight: ${D.pw.d}</span></span>`;moteAdd(b.querySelector('.mo'),DSTY[q.deity]);if(o.swap)b.classList.add('swapme');if(o.fresh===i)b.classList.add('fresh')}
      box.appendChild(b)}
    b.disabled=off;b.addEventListener('click',go)});
  ov.hidden=false;turn();if(!ov.classList.contains('still'))box.scrollTop=0;
  // pictures that fill their card need its size, so they come after the layout
  if(t==='omen')box.querySelectorAll('.omcard').forEach((b,i)=>{const q=V.opts[i],p=omenPic(q.omen,Math.max(120,b.clientWidth),Math.max(100,b.clientHeight),Math.min(2,window.devicePixelRatio||1),ROT?.74:.5,ROT?.46:.36);if(p)b.prepend(p)});
  if(art)drawRoomArt()}
function showSpoils(){if(!DOM||!R.spoils)return;const S=R.spoils,dr=S.picks>0;$('rwT').textContent=S.node==='boss'?'The boss falls':S.node==='elite'?'Elite defeated':'Victory';still('ovReward',R.wave+S.node);hintIn('rwHi','recruit');
  const LI={gold:coin,shard:`<span style="color:var(--heat)">${icon('gem')}</span>`,ghost:icon('flag'),item:icon('sword'),potion:icon('flask')};$('rwL').innerHTML=S.lines.map(([k,t])=>`<li>${LI[k]||''}${t}</li>`).join('');
  const box=$('rwHeroes'),own={};for(const h of allHeroes())if(h.star===1)own[h.k]=(own[h.k]||0)+1;box.innerHTML='';S.heroes.forEach((k,i)=>{const D=HEROES[k],bo=bondOwned(k),n=own[k]||0,b=optBtn({col:TIERCOL[D.c],hero:k,cls:'rc',n:D.n,s:`<span class="pays">${coin}${D.c}</span>${D.tr.map(trChip).join('')}`,d:`<b>${D.ab.n}</b>: ${D.ab.s}${bo?` <span class="bl" style="--m:${bo.col}">${icon('link')} Bond with your ${HEROES[bondMate(bo,k)].n}.</span>`:''}${n?` <span style="color:var(--gold)">${n===2?'Completes a two-star!':'You have one.'}</span>`:''}`});b.addEventListener('click',()=>takeRecruit(i));box.appendChild(b)});
  $('rwRoom').hidden=R.bench.includes(null);$('rwSub').textContent=dr?`The shop is shut: draft ${S.picks} more hero${S.picks>1?'es':''} for free.`:'One of them joins you for free.';
  $('rwSkip').innerHTML=`${dr&&S.picks<3?'Done':'Skip'} for ${coin}2`;$('ovReward').hidden=false;turn()}
function uiPots(){if(!DOM||!R)return;const box=$('pots'),cap=has('sozu')||stage()<1?0:potionCap(),sig=R.potions.join()+'|'+cap+'|'+R.phase;if(box.dataset.sig===sig)return;box.dataset.sig=sig;box.innerHTML='';
  for(let i=0;i<cap;i++){const id=R.potions[i],b=document.createElement('button');b.type='button';b.className='pot'+(id?'':' empty');b.setAttribute('aria-label',id?POTIONS[id].n:'Empty potion slot');
    if(id){const P=POTIONS[id];litEl(b,P.col);b.innerHTML=P.ic;b.title=P.n+': '+P.d;b.classList.toggle('ready',!(P.wave&&R.phase!=='wave')&&!(P.plan&&R.phase!=='plan'));b.addEventListener('click',()=>usePotion(i))}else b.disabled=true;box.appendChild(b)}}
function bindRooms(){if(!DOM)return;$('rwRoom').addEventListener('click',()=>{$('ovReward').hidden=true;turn();uiRefresh();toast('Drag heroes onto the field, or onto the shop to sell them. Then tap Recruits.',1)});$('rwSkip').addEventListener('click',()=>takeRecruit(-1))}
