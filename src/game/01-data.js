// ---------- game data: traits, heroes, monsters, acts, relics, research, achievements ----------
// Traits: every hero has one origin and one class. Breakpoints work like an auto-battler: field more of a trait to power it up.
// trait numbers, by tier: the trait texts below and the combat code both read these, so they always agree
// (every array must have as many entries as that trait's bp)
const TV={kingAs:[.05,.08,.11,.15],wwSlow:[.15,.25,.35,.5],wwDmg:[.06,.08,.1,.13],wwHp:[.03,.04,.05,.06],wwMax:[4,6,8,10],
  shBonus:[.2,.4,.7,1.2],shExec:[.06,.09,.12,.18],shShade:[0,5,6,8],shCap:[0,2,3,5],gdHold:[1.5,2.5,3.5],gdCap:[2,3,4],gdStun:[.3,.5,.7],mkRng:[1,1.5,2],mkHex:[.05,.08,.12],
  asCrit:[.25,.35,.5],asCm:[2,2.5,3],asBig:[.35,.7,1.1],brKb:[.25,.5,.75,1],brHp:[.25,.5,.8,1.6],brSlam:[.01,.015,.02,.03],
  vgAs:[.04,.07,.1],vgDr:[.05,.12,.2],arRng:[.25,.5,1],arSplash:[.15,.25,.4]};
const pc=v=>Math.round(v*1000)/10;// .085 -> 8.5
const TROPHY_MAX=30;
const TRAITS={
  kingdom:{n:'Kingdom',ic:'♛',col:'#6fb6ff',bp:[2,4,6,8],goal:'Bank your gold: the fuller the treasury, the faster they strike.',d:t=>`Kingdom heroes attack ${pc(TV.kingAs[t])}% faster for every 10 gold you hold (up to 50 gold).${t>=1?' Interest can go 1 gold higher.':''}${t>=2?' Every won fight pays 1 gold for every two Kingdom heroes.':''}${t>=3?' The whole court shares the treasury: every hero gets the bonus.':''}`},
  wildwood:{n:'Wildwood',ic:'♣',col:'#7ddc6a',bp:[2,4,6,8],goal:'Plant them and leave them: heroes that never move grow deep roots.',d:t=>`Wildwood hits slow monsters ${pc(TV.wwSlow[t])}% for 1.5s. After every fight a Wildwood hero that stayed on its hex grows a root ring: +${pc(TV.wwDmg[t])}% damage and +${pc(TV.wwHp[t])}% health each, up to ${TV.wwMax[t]} rings. Moving it tears them up.${t>=3?' Every 5th hit roots for 1s.':''}`},
  shadow:{n:'Shadow',ic:'☾',col:'#b48cff',bp:[2,4,6,8],goal:'Finish what others start: let the Shadows execute the wounded and raise them as shades.',d:t=>`Shadow heroes deal +${pc(TV.shBonus[t])}% damage to monsters below half health and execute anything but a boss below ${pc(TV.shExec[t])}% health. Every execution lets them strike again at once.${t>=1?` Executed monsters${t>=3?', elites too,':''} rise as shades that turn back and fight their own kind for ${TV.shShade[t]}s (${TV.shCap[t]} at a time).`:''}`},
  guardian:{n:'Guardian',ic:'⛨',col:'#ffcf6a',bp:[2,4,6],goal:'Hold the line: pin monsters in place so the rest of your heroes can work.',d:t=>`Guardians hold the line: a monster that walks up to one must stop and fight it for ${TV.gdHold[t]}s (bosses a third as long). Each Guardian holds ${TV.gdCap[t]} at a time. Every 3rd Guardian hit stuns for ${TV.gdStun[t]}s.${t>=2?' Guardians take 35% less damage.':''}`},
  marksman:{n:'Marksman',ic:'➶',col:'#ff9a5a',bp:[2,4,6],goal:'Stand far back: the longer the shot, the harder it lands.',d:t=>`Marksmen gain +${TV.mkRng[t]} range, and their shots hit ${pc(TV.mkHex[t])}% harder for every hex they fly, but 30% softer at monsters within a hex.${t>=2?' Every 4th shot splits into three.':''}`},
  sorcerer:{n:'Sorcerer',ic:'✦',col:'#5fe1ff',bp:[2,4,6,8,10],goal:'Cast, cast again: mana for everyone, and spells that grow until they echo.',d:t=>`All heroes gain ${[2,5,10,18,30][t]} mana per second. Sorcerer spells hit ${[30,70,140,260,500][t]}% harder.${t>=3?` Sorcerer spells echo ${t>=4?'every time':'half the time'}: they cast again a moment later.`:''}`},
  assassin:{n:'Assassin',ic:'✕',col:'#ff6a8a',bp:[2,4,6],goal:'Hunt the big ones: elites and bosses fall, and every trophy makes the next hunt easier.',d:t=>`Assassins go for the strongest monster in reach, crit ${pc(TV.asCrit[t])}% of the time for ${TV.asCm[t]}× damage and deal ${pc(TV.asBig[t])}% more to elites and bosses. Every elite or boss an Assassin finishes is a trophy: +2% Assassin damage for the rest of the run, up to ${TROPHY_MAX} trophies${typeof R!=='undefined'&&R&&R.cnt&&R.cnt.troph?` (${R.cnt.troph} so far)`:''}.`},
  beast:{n:'Beast',ic:'ᛒ',col:'#e0a050',bp:[2,4,6,8],goal:'Hunt as a pack: Beasts get stronger for every Beast beside them.',d:t=>`Beasts deal +${[10,20,35,70][t]}% damage, plus +${[15,30,45,80][t]}% for every Beast on a touching hex.${t>=1?` Beast hits heal them ${[0,2,4,7][t]}% health.`:''}`},
  bruiser:{n:'Bruiser',ic:'ᚢ',col:'#ff8a5a',bp:[2,3,4,6],goal:'Turn health into damage: every knockback slams with the Bruiser\'s own bulk.',d:t=>`Bruiser hits knock monsters back ${['a quarter of a hex','half a hex','three quarters of a hex','a whole hex'][t]} (bosses a third as far), and Bruisers have +${pc(TV.brHp[t])}% health. Every Bruiser knockback slams for ${pc(TV.brSlam[t])}% of the Bruiser's health.${t>=3?' Their knockbacks also stun for 0.5s.':''}`},
  vanguard:{n:'Vanguard',ic:'⚔',col:'#ffb070',bp:[2,4,6],auto:1,goal:'Into the thick of it: close fighters speed up the more monsters crowd them.',d:t=>`Every hero that fights up close (strikes, swipes, shoves and auras) attacks ${pc(TV.vgAs[t])}% faster for each monster within 1.5 hexes (up to 5) and takes ${pc(TV.vgDr[t])}% less damage.${t>=2?' Their attacks also burst around the monster they hit for 30%.':''}`},
  artillery:{n:'Artillery',ic:'➹',col:'#9cc4ff',bp:[2,4,6],auto:1,goal:'Bombard the crowd: long-range attacks splash, so bunch the monsters up.',d:t=>`Every hero that hits from 2.75 hexes or more gains ${TV.arRng[t]} range, and its attacks splash ${pc(TV.arSplash[t])}% of their damage onto monsters within 0.6 hex of the target.`},
  plague:{n:'Plaguebringer',ic:'☣',col:'#a6e04a',bp:[2,3,4,6],goal:'Let it spread: poison stacks build on every hit and jump from the dead.',d:t=>['Plaguebringer hits add a poison stack. Each stack eats 12% of the hero\'s damage every second for 4s (up to 12 stacks).','Poison stacks deal double damage, and when a poisoned monster dies half its stacks jump to monsters nearby.','Poison stacks deal triple damage, and half of a dying monster\'s stacks jump on.','Poison stacks deal four times the damage and pile up to 30; dying monsters pass on all their stacks.'][t]},
};
const TRAIT_ORDER=['kingdom','wildwood','shadow','plague','beast','guardian','marksman','sorcerer','assassin','bruiser','vanguard','artillery'];
// range in tiles, as = attacks per second, mana = cast threshold. Projectile kinds: melee, arrow, bolt, orb, fire, holy, claw.
// ab: snd the sound, n the ability's name, m its damage multiplier (one full hit), s a short line for recruit cards; d the full text. What it does lives in SPELL (04h-spells.js).
const HEROES={
  squire:{n:'Squire',c:1,fl:{k:'rally',n:'Rally',d:'Neighbouring heroes attack 15% faster.'},tr:['kingdom','guardian'],dmg:14,as:.9,rng:1.25,mana:60,dt:'p',proj:'melee',ab:{snd:'sp_slash',n:'Shield Oath',m:1,s:'shields himself, stuns and draws monsters to him'},d:'Raises his shield: it soaks damage worth 25% of his health, and 5% more for every 10 gold you hold. Monsters around him are stunned for 0.8s and turn on him.'},
  archer:{n:'Archer',c:1,tr:['wildwood','marksman'],dmg:10,as:1,rng:3,mana:70,dt:'p',proj:'arrow',ab:{snd:'sp_volley',n:'Volley',m:1.6,s:'5 arrows, plus one per root ring'},d:'Looses 5 arrows at monsters in range, and one more for every root ring she has grown.'},
  apprentice:{n:'Apprentice',c:1,tr:['kingdom','sorcerer'],dmg:9,as:.8,rng:2.75,mana:50,dt:'m',proj:'orb',ab:{snd:'sp_fire',n:'Gilded Fireball',m:1.3,s:'a burning blast that grows with your gold'},d:'A fireball bursts on the thickest group and leaves it burning. Every 10 gold you hold makes it 8% wider and 8% stronger.'},
  cutpurse:{n:'Cutpurse',c:1,fl:{k:'hamstring',n:'Hamstring',d:'Attacks slow monsters by 35% for 2s.'},tr:['shadow','assassin'],dmg:12,as:1.2,rng:1.25,mana:60,dt:'p',proj:'melee',ab:{snd:'sp_slash',n:'Pilfer',m:4,s:'a 4× stab, then vanishes; kills steal gold'},d:'Stabs one monster for 4× damage and vanishes for 1.5s, so nothing can attack him. A kill steals a gold coin.'},
  tinker:{n:'Tinker',c:1,tr:['kingdom','marksman'],dmg:11,as:.9,rng:2.75,mana:80,dt:'p',proj:'bolt',ab:{snd:'sp_volley',n:'Clockwork Turret',m:1,s:'builds turrets that shoot on their own'},d:'Builds a clockwork turret beside him for 8s. It shoots on its own, and he can keep two running.'},
  berserker:{n:'Berserker',c:2,fl:{k:'warcry',n:'War Cry',d:'Neighbouring heroes deal 15% more damage.'},tr:['wildwood','guardian'],dmg:22,as:.75,rng:1.25,mana:60,dt:'p',proj:'melee',ab:{snd:'sp_slash',n:'Whirlwind',m:2.2,s:'spins; double damage to held monsters'},d:'Spins with his axe through every monster around him. The ones a Guardian is holding take double damage.'},
  hexwitch:{n:'Hexwitch',c:2,tr:['shadow','sorcerer'],dmg:10,as:.8,rng:3,mana:60,dt:'m',proj:'orb',ab:{snd:'sp_hex',n:'Death Hex',m:0.6,s:'the hexed burst when they die, in chains'},d:'Hexes a group for 4s: they rot, and any that die hexed burst for 12% of their full health on the monsters around them.'},
  scout:{n:'Scout',c:2,tr:['wildwood','marksman'],dmg:16,as:.8,rng:3.25,mana:70,dt:'p',proj:'bolt',ab:{snd:'sp_root',n:'Snare',m:2,s:'a road snare that roots 3, plus one per ring'},d:'Sets a snare on the road ahead. The first 3 monsters through are rooted for 2s, and every root ring lets it catch one more.'},
  nightblade:{n:'Nightblade',c:2,tr:['shadow','marksman'],dmg:15,as:.95,rng:3,mana:70,dt:'p',proj:'bolt',ab:{snd:'sp_dark',n:'Shadow Bolt',m:2.2,s:'leaps between 4 monsters, further on kills'},d:'A bolt that leaps between 4 monsters, 20% harder each time. Every kill lets it leap 2 more.'},
  paladin:{n:'Paladin',c:3,fl:{k:'ward',n:'Holy Ward',d:'Neighbouring heroes take 20% less damage and heal 2% health every second.'},tr:['kingdom','guardian'],dmg:30,as:.8,rng:1.35,mana:70,dt:'m',proj:'melee',ab:{snd:'sp_holy',n:'Consecrate',m:0.5,s:'holy ground: burns monsters, heals heroes'},d:'Hallows the ground around him for 5s: monsters on it burn, heroes on it heal 4% every second, and the keep repairs 1.'},
  druid:{n:'Druid',c:3,tr:['wildwood','sorcerer'],dmg:18,as:.75,rng:3,mana:70,dt:'m',proj:'orb',ab:{snd:'sp_root',n:'Overgrowth',m:1.6,s:'roots a group, and everyone\'s rings grow'},d:'Roots every monster in a wide circle for 1.6s. Until the fight ends, all Wildwood heroes count one more root ring (3 at most).'},
  ninja:{n:'Ninja',c:3,fl:{k:'sleep',n:'Sleep Dart',d:'Every 4th attack puts the target to sleep for 2.5s. Big hits wake it.'},tr:['shadow','assassin'],dmg:28,as:1.1,rng:1.35,mana:60,dt:'p',proj:'melee',ab:{snd:'sp_volley',n:'Shadow Dance',m:1.5,s:'6 strikes at the most wounded, anywhere'},d:'Vanishes and strikes 6 times in a blink, always at the most wounded monsters, anywhere on the field.'},
  werewolf:{n:'Werewolf',c:4,fl:{k:'howl',n:'Howl',d:'Neighbouring heroes attack 20% faster.'},tr:['wildwood','assassin'],dmg:40,as:1.1,rng:1.35,mana:80,dt:'p',proj:'claw',ab:{snd:'sp_dark',n:'Frenzy',m:0,s:'attacks twice as fast; kills keep it going'},d:'Goes into a frenzy: attacks twice as fast for 4s, and every kill adds another second.'},
  tiefling:{n:'Tiefling',c:4,tr:['shadow','sorcerer'],dmg:30,as:.8,rng:3.25,mana:80,dt:'m',proj:'fire',ab:{snd:'sp_boom',n:'Soulfire',m:2.6,s:'hellfire; every soul gives mana back'},d:'Hellfire falls on the thickest group and burns on. Every soul it takes gives her 12 mana back.'},
  blackknight:{n:'Black Knight',c:4,fl:{k:'dread',n:'Dread',d:'Monsters within 1.5 hexes take 20% more damage from everyone.'},tr:['shadow','guardian'],dmg:55,as:.7,rng:1.35,mana:70,dt:'p',proj:'melee',ab:{snd:'sp_slash',n:'Doom',m:8,s:'an 8× blow; what it kills rises for him'},d:'Brings his sword down on the strongest monster in reach for 8× damage. If it dies, it rises and fights for him for 7s.'},
  templar:{n:'Templar',c:5,lg:{n:'Sanctuary',d:'Hexes within 2 of him are holy ground: monsters there lose 3% of their health every second, and heroes there take 25% less damage.'},tr:['kingdom','sorcerer'],dmg:45,as:.75,rng:3.5,mana:90,dt:'m',proj:'holy',ab:{snd:'sp_holy',n:'Judgement',m:4,s:'a beam of light across the whole row'},d:'A column of holy light sweeps the whole row of the board through his target. With 50 gold in the treasury it sweeps twice.'},
  vampire:{n:'Vampire Lord',c:5,fl:{k:'thirst',n:'Thirst',d:'Monsters within 1.5 hexes are slowed 25%; he heals 15% of the damage he deals.'},lg:{n:'Dominate',d:'Each Blood Feast also charms the strongest monster in reach (not bosses) for 6s: it turns back towards the portal and fights its own kind.'},tr:['shadow','assassin'],dmg:70,as:1,rng:1.5,mana:80,dt:'m',proj:'claw',ab:{snd:'sp_dark',n:'Blood Feast',m:2.6,s:'drains all around him and charms the strongest'},d:'Drains every monster around him and heals himself 30%. The keep heals 2.'},
  wyrm:{n:'Wyrmling',c:5,sz:1.4,lg:{n:'Hoard',d:'Every kill adds a permanent hoard stack (+0.5% damage each, kept all run). At 60 stacks Dragonfire scorches the whole row.'},tr:['wildwood','sorcerer'],dmg:50,as:.8,rng:3,mana:80,dt:'m',proj:'fire',ab:{snd:'sp_breath',n:'Dragonfire',m:4,s:'a cone of fire through everything'},d:'Breathes a cone of fire through everything in front of it.'},
  alchemist:{n:'Alchemist',c:1,tr:['plague','marksman'],dmg:9,as:.85,rng:2.75,mana:60,dt:'m',proj:'flask',ab:{snd:'sp_poison',n:'Acid Flask',m:1,s:'poison that eats armour and plating'},d:'Acid splashes a group with 3 poison stacks and eats their armour: no armour and no plating for 5s.'},
  bogwitch:{n:'Bog Witch',c:2,tr:['plague','sorcerer'],dmg:11,as:.8,rng:3,mana:70,dt:'m',proj:'orb',ab:{snd:'sp_hex',n:'Toad Curse',m:2.2,s:'turns the strongest monster into a toad'},d:'Turns the strongest monster in reach into a toad for 4s: slow, helpless, poisoned (5 stacks) and hurt 30% more by every hit. Bosses are only slowed.'},
  duelist:{n:'Duelist',c:2,fl:{k:'taunt',n:'Challenge',d:'Monsters within 1.5 hexes can only attack him, and he parries 30% of their damage.'},tr:['kingdom','assassin'],dmg:20,as:1.1,rng:1.25,mana:50,dt:'p',proj:'melee',ab:{snd:'sp_slash',n:'Duel',m:2,s:'duels the strongest walker one on one'},d:'Challenges the strongest walker in reach. For 4s it stands and fights only him, he hits it for double, and he parries most of its blows.'},
  plague:{n:'Plague Doctor',c:3,fl:{k:'tend',n:'Tend',d:'Neighbouring heroes heal 3% health every second.'},tr:['plague','guardian'],dmg:22,as:.8,rng:1.6,mana:70,dt:'m',proj:'flask',ab:{snd:'sp_poison',n:'Miasma',m:0,s:'a poison cloud on the road, and healing'},d:'Leaves a cloud of miasma on the road for 5s that poisons monsters every second. Heroes near him heal 20%.'},
  frostmage:{n:'Frost Mage',c:3,tr:['kingdom','sorcerer'],dmg:20,as:.75,rng:3,mana:80,dt:'m',proj:'ice',ab:{snd:'sp_ice',n:'Blizzard',m:1.5,s:'freezes a group; the next hit on each doubles'},d:'Freezes every monster in a wide circle for 0.9s and leaves them brittle: the next hit on each lands for double.'},
  warlord:{n:'Warlord',c:4,sz:1.1,fl:{k:'bulwark',n:'Bulwark',d:'Neighbouring heroes have 30% more health. Hits stun for 0.5s.'},tr:['wildwood','guardian'],dmg:48,as:.7,rng:1.35,mana:80,dt:'p',proj:'melee',ab:{snd:'m_slam',n:'Earthshatter',m:2.8,s:'stuns all around, draws them in, shields up'},d:'Slams the ground: monsters around him are stunned for 1.2s and attack only him for 4s. Each one he stuns gives him a shield worth 5% of his health.'},
  necromancer:{n:'Necromancer',c:4,tr:['plague','sorcerer'],dmg:30,as:.8,rng:3.25,mana:80,dt:'m',proj:'orb',ab:{snd:'sp_hex',n:'Raise the Dead',m:0.8,s:'raises the last 3 fallen as rotting shades'},d:'Curses a group with poison and raises the last 3 monsters that fell as rotting shades for 7s. Their blows spread more poison.'},
  alpaca:{sz:.92,n:'Crystal Alpaca',c:1,tr:['beast','marksman'],dmg:9,as:.95,rng:3,mana:60,dt:'p',proj:'orb',ab:{snd:'sp_root',n:'Gob',m:1.2,s:'slows a group; Beasts hit the gobbed harder'},d:'Hawks a huge gob at a group: it slows them by 40% for 3s, and Beasts hit the gobbed 25% harder.'},
  doe:{sz:.9,n:'Moon Doe',c:2,tr:['beast','sorcerer'],dmg:11,as:.8,rng:2.75,mana:70,dt:'m',proj:'holy',ab:{snd:'sp_holy',n:'Moonlight',m:1.4,s:'burns monsters, heals heroes, mana for Beasts'},d:'Moonlight burns the monsters in a wide circle, heals every hero near her by 15% and gives the Beasts among them 15 mana.'},
  destrier:{n:'Winged Destrier',c:3,fl:{k:'mount',n:'Cavalry',d:'Neighbouring heroes deal 12% more damage.'},tr:['kingdom','bruiser'],dmg:30,as:.8,rng:1.35,mana:70,dt:'p',proj:'melee',ab:{snd:'m_slam',n:'Gallop',m:3,s:'charges a lane, trampling and throwing back'},d:'Gallops through the line: every monster in a 4 hex lane is trampled, stunned for 0.4s and thrown back a hex.'},
  fenrir:{n:'Fenrir',c:5,sz:1.35,lg:{n:'Blood Moon',d:'Every kill by a Beast makes all Beasts attack 4% faster for the rest of the wave (up to +100%). Fenrir\'s bite makes monsters bleed 2% of their health a second for 4s, and Devour kills outright anything but a boss below 20% health.'},tr:['beast','assassin'],dmg:75,as:1.15,rng:1.5,mana:70,dt:'p',proj:'claw',ab:{snd:'sp_slash',n:'Devour',m:5,s:'devours the weakest monster'},d:'Devours the weakest monster in reach for 5× damage and heals a quarter of his health.'},
  wolf:{sz:.88,n:'Dire Wolf',c:1,tr:['beast','assassin'],dmg:13,as:1.15,rng:1.25,mana:60,dt:'p',proj:'claw',ab:{snd:'sp_slash',n:'Pounce',m:3.2,s:'pounces, and Beasts beside it bite along'},d:'Pounces for 3.2× damage, and every Beast beside it leaps in and bites the same monster.'},
  fox:{sz:.88,n:'Ember Fox',c:2,tr:['beast','sorcerer'],dmg:13,as:.85,rng:2.75,mana:60,dt:'m',proj:'fire',ab:{snd:'sp_fire',n:'Foxfire',m:1.4,s:'leaping fire, one leap more per Beast'},d:'Foxfire leaps between 3 monsters and sets them alight. Every other Beast on the field adds one more leap.'},
  husky:{sz:.88,n:'Frost Hound',c:2,fl:{k:'coat',n:'Thick Coat',d:'Neighbouring heroes take 12% less damage.'},tr:['beast','bruiser'],dmg:18,as:.85,rng:1.25,mana:60,dt:'p',proj:'claw',ab:{snd:'sp_ice',n:'Snow Plough',m:1.8,s:'throws everything around it back into deep snow'},d:'Ploughs through everything around it: monsters are thrown back a hex and wade through deep snow, 40% slower for 3s.'},
  stag:{n:'Elder Stag',c:3,fl:{k:'antler',n:'Antler Guard',d:'Neighbouring heroes have 20% more health.'},tr:['beast','guardian'],dmg:28,as:.8,rng:1.35,mana:70,dt:'p',proj:'melee',ab:{snd:'m_slam',n:'Wild Herd',m:1.4,s:'a spirit herd charges up the whole road'},d:'Calls the wild herd: spirit stags charge up the road from the keep, trampling every walker and throwing it back a hex.'},
  orcraider:{n:'Orc Raider',c:3,fl:{k:'bloodrage',n:'Bloodrage',d:'Attacks 6% faster for every monster within 1.5 hexes (up to +48%).'},tr:['shadow','bruiser'],dmg:32,as:.85,rng:1.3,mana:70,dt:'p',proj:'melee',ab:{snd:'sp_slash',n:'Headtaker',m:3.4,s:'cleaves; every kill makes him tougher for good'},d:'Cleaves everything around him and shoves it back. Every kill he makes this way adds 1.5% to his health for the whole run (60% at most).'},
  bull:{n:'Magma Bull',c:4,sz:.95,fl:{k:'gore',n:'Gore',d:'Every hit knocks its target back half a hex.'},tr:['beast','bruiser'],dmg:52,as:.7,rng:1.35,mana:80,dt:'p',proj:'melee',ab:{snd:'m_slam',n:'Bull Rush',m:3.4,s:'hurls one back through all the others'},d:'Hurls the strongest walker 2 hexes back. Everything it crashes into is hit nearly as hard, stunned for 0.8s and knocked over.'},
  bombard:{n:'Grenadier',c:1,tr:['plague','bruiser'],dmg:12,as:.8,rng:2.5,mana:60,dt:'p',proj:'flask',ab:{snd:'sp_boom',n:'Rot Keg',m:1.4,s:'knocks a group back and sets off their poison'},d:'Lobs a keg that blasts a group back. Any poison already in them goes off at once, then each takes 3 new stacks.'},
  bastion:{n:'Bastion',c:2,fl:{k:'shieldwall',n:'Shield Wall',d:'Neighbouring heroes take 15% less damage.'},tr:['guardian','marksman'],dmg:15,as:.85,rng:2.75,mana:70,dt:'p',proj:'bolt',ab:{snd:'sp_volley',n:'Pinning Bolt',m:2,s:'pins a whole line in place'},d:'A heavy bolt through a whole line of monsters pins each one in place for 1s. Pinned monsters count as held.'},
  thorn:{n:'Thorn Warden',c:2,tr:['wildwood','plague'],dmg:12,as:.8,rng:2.75,mana:70,dt:'m',proj:'orb',ab:{snd:'sp_root',n:'Briar Road',m:0.25,s:'grows briars on 3 hexes of the road'},d:'Briars choke 3 hexes of the road ahead for 8s: monsters that push through are slowed by 40%, cut and poisoned.'},
  venom:{n:'Venom Stalker',c:3,fl:{k:'hamstring',n:'Crippling Venom',d:'Attacks slow monsters by 35% for 2s.'},tr:['plague','assassin'],dmg:26,as:1.15,rng:1.3,mana:60,dt:'p',proj:'melee',ab:{snd:'sp_poison',n:'Envenom',m:4,s:'a 4× stab that doubles the poison'},d:'Stabs one monster for 4× damage and doubles the poison in it: at least 6 more stacks.'},
  breaker:{n:'Shieldbreaker',c:3,fl:{k:'brace',n:'Brace',d:'Neighbouring heroes have 25% more health.'},tr:['guardian','bruiser'],dmg:30,as:.8,rng:1.3,mana:70,dt:'p',proj:'melee',ab:{snd:'m_slam',n:'Sunder',m:2.2,s:'stuns, hurls back and strips all armour'},d:'Slams his spiked shield down: monsters around him are stunned for 0.8s, hurled back and stripped of all armour and plating for 6s.'},
  storm:{n:'Storm Shaman',c:4,tr:['sorcerer','bruiser'],dmg:34,as:.8,rng:3,mana:80,dt:'m',proj:'orb',ab:{snd:'sp_boom',n:'Thunderhead',m:2,s:'a storm cloud that strikes and throws back'},d:'Calls a thunderhead over the thickest group for 5s. Twice a second lightning strikes one of them and throws it back half a hex.'},
  hunt:{n:'Huntmaster',c:4,fl:{k:'horn',n:'Hunting Horn',d:'Neighbouring heroes attack 15% faster; Beasts among them also hit 15% harder.'},tr:['beast','marksman'],dmg:36,as:.95,rng:3.25,mana:70,dt:'p',proj:'arrow',ab:{snd:'sp_volley',n:'Hunter\'s Mark',m:1.4,s:'7 arrows that mark: +25% damage from all'},d:'Looses 7 arrows; every monster struck is marked and takes 25% more damage from everyone for 4s.'},
  archmage:{n:'Archmage',c:5,lg:{n:'Arcane Echo',d:'While the Archmage stands on the field, every Sorcerer spell has a 35% chance to cast a second time.'},tr:['sorcerer','marksman'],dmg:48,as:.75,rng:3.5,mana:80,dt:'m',proj:'orb',ab:{snd:'sp_boom',n:'Starfall',m:2.8,s:'a rain of stars on the thickest group'},d:'Brings a rain of stars down on the thickest group: huge damage in a wide circle, a short stun, and the ground burns.'},
  shieldmaiden:{n:'Shieldmaiden',c:1,fl:{k:'shieldwall',n:'Shield Wall',d:'Neighbouring heroes take 15% less damage.'},tr:['kingdom','bruiser'],dmg:11,as:.85,rng:1.3,mana:70,dt:'p',proj:'melee',ab:{snd:'sp_slash',n:'Shield Throw',m:1.5,s:'a bouncing shield knocks 4 back, then guards her'},d:'Hurls her shield: it bounces between 4 monsters, knocks each back half a hex and returns to guard her with 18% of her health.'},
  gravebrute:{n:'Grave Brute',c:2,tr:['shadow','bruiser'],dmg:21,as:.8,rng:1.3,mana:70,dt:'p',proj:'melee',ab:{snd:'m_slam',n:'Grave Toss',m:3.2,s:'throws a monster back up the road onto others'},d:'Grabs the weakest walker in reach and throws it 2 hexes back up the road. Everything where it lands is hurt too.'},
  oakheart:{n:'Oakheart',c:3,fl:{k:'antler',n:'Heartwood',d:'Neighbouring heroes have 20% more health.'},tr:['wildwood','bruiser'],dmg:28,as:.75,rng:1.3,mana:80,dt:'p',proj:'melee',ab:{snd:'sp_root',n:'Deep Roots',m:1.5,s:'plants himself; roots burst under monsters'},d:'Plants himself for 5s and takes half damage. Every second his roots burst under 2 monsters within 3 hexes, and one more for every root ring.'},
  blightarcher:{n:'Blight Archer',c:1,tr:['plague','marksman'],dmg:10,as:.95,rng:3,mana:60,dt:'p',proj:'arrow',ab:{snd:'sp_volley',n:'Blight Arrow',m:1.5,s:'a piercing arrow, more poison with each monster'},d:'A rotten arrow through a whole line of monsters. It soaks up rot on the way: each one takes one more poison stack than the last.'},
  spy:{n:'Royal Spy',c:3,fl:{k:'hamstring',n:'Hamstring',d:'Attacks slow monsters by 35% for 2s.'},tr:['kingdom','assassin'],dmg:27,as:1.1,rng:1.3,mana:60,dt:'p',proj:'melee',ab:{snd:'sp_slash',n:'Royal Bounty',m:4,s:'a 4× stab with a bounty: gold when it dies'},d:'Stabs the strongest monster in reach for 4× damage and puts a price on its head: 1 gold if it dies within 8s, 3 for an elite, 5 for a boss.'},
  hound:{n:'Blight Hound',c:2,tr:['beast','plague'],dmg:17,as:1.1,rng:1.2,mana:60,dt:'p',proj:'claw',ab:{snd:'sp_poison',n:'Rabid Bite',m:2.2,s:'drives a monster rabid: it bites its own kind'},d:'Savages a monster and drives it rabid for 4s: it turns on its own kind, and every bite passes on 3 poison stacks. Elites and bosses take 5 stacks instead.'},
  physician:{n:'Royal Apothecary',c:4,tr:['kingdom','plague'],dmg:30,as:.8,rng:3,mana:80,dt:'m',proj:'flask',ab:{snd:'sp_poison',n:'Purging Cloud',m:0,s:'a poison cloud that heals heroes and pays gold'},d:'Lobs a cloud of purging smoke on the road for 5s: it poisons monsters and heals nearby heroes 25%. The first 3 monsters to die in it leave a gold coin each.'},
  rotking:{n:'The Rot Titan',c:5,lg:{n:'Rot Tide',d:'While he stands on the field, every poison stack does double damage.'},tr:['plague','bruiser'],dmg:58,as:.7,rng:1.4,mana:90,dt:'p',proj:'melee',ab:{snd:'m_slam',n:'Rot Quake',m:3,s:'a quake of rot: damage, poison, knockback'},d:'Brings his axe down in a quake of rot: heavy damage around him, 6 poison stacks and a hurl back down the road.'},
};
const HKEYS=Object.keys(HEROES);
// shop odds per level (tiers 1-5) and copies in the pool
const ODDS=[null,[100,0,0,0,0],[100,0,0,0,0],[75,25,0,0,0],[55,30,15,0,0],[45,33,20,2,0],[30,40,25,5,0],[19,30,40,10,1],[18,25,32,22,3],[10,20,25,35,10],[5,10,20,40,25]];
const POOL=[0,39,36,33,30,30];// copies of each hero in the shared pool, by cost (enough for the 27 a ★4 needs)
const COPIES=[0,1,3,9,27];// copies inside a hero of each star: three of a kind always make the next star
const XPNEED=[0,0,2,2,6,10,20,36,48,72,84];// xp to go from level i to i+1
const STARM=[0,1,1.8,3.24,9];const STARH=[0,1,1.8,3.2,9];
// monsters: hp in units of the wave base, sp in tiles/s, ar = physical armour, mr = magic resist, w = keep damage on leak
const EPITHET={sporemother:'Queen of the Sunken Bog',colossus:'Warden of Frostpeak Pass',skyking:'Tyrant of the Sunscorch Dunes',necro:'Lord of the Hollow Crypts',mushking:'The Rot-Crowned Sovereign',dragon:'Scourge of the Ember Wastes',devourer:'The Hunger Beneath the World',herald:'Voice of the Devourer'};
const MON={
  minion:{n:'Skeleton Minion',hp:.7,sp:1.25,ar:0,mr:0,w:1,sz:.85,atk:{k:'melee',r:1.45,cd:1.4,m:.4}},
  warrior:{n:'Skeleton Warrior',hp:1.3,sp:.9,ar:.3,mr:0,w:2,sz:.95,atk:{k:'melee',r:1.45,cd:1.3,m:1}},
  srogue:{n:'Skeleton Rogue',beh:'rush',hp:.8,sp:1.6,ar:0,mr:.1,w:2,sz:.85},
  smage:{n:'Skeleton Mage',hp:1,sp:.9,ar:0,mr:.35,w:2,sz:.9,heal:1,atk:{k:'bolt',r:2.4,cd:2.2,m:.9}},
  golem:{n:'Bone Golem',beh:'hunt',hp:5,sp:.6,ar:.45,mr:.1,w:5,sz:1.35,big:1,atk:{k:'slam',r:1.4,cd:2.8,m:2}},
  necro:{n:'The Necromancer',hp:30,sp:.45,ar:.2,mr:.4,w:20,sz:1.7,boss:1,sig:{k:'curse',n:'Curse',d:'every 8s he silences your hardest-hitting hero for 3s'},summon:'minion',atk:{k:'bolt',r:2.8,cd:1.6,m:1.2}},
  orc:{n:'Orc Grunt',hp:1.2,sp:1,ar:.15,mr:0,w:2,sz:.95,atk:{k:'melee',r:1.45,cd:1.3,m:1}},
  orcskull:{n:'Skullcrusher',beh:'hunt',hp:2,sp:.85,ar:.45,mr:0,w:3,sz:1.05,atk:{k:'melee',r:1.45,cd:1.5,m:1.4}},
  tribal:{n:'Tribal Runner',beh:'rush',hp:.8,sp:1.7,ar:0,mr:0,w:2,sz:.9},
  yeti:{n:'Yeti',beh:'hunt',hp:5,sp:.6,ar:.2,mr:.3,w:5,sz:1.3,big:1,atk:{k:'slam',r:1.4,cd:2.8,m:2}},
  blob:{n:'Gel Blob',hp:1.4,sp:.8,ar:0,mr:.2,w:2,sz:.8,split:2},
  mushking:{n:'The Mushroom King',hp:26,sp:.45,ar:.3,mr:.3,w:20,sz:1.8,boss:1,sig:{k:'spores',n:'Spore Cloud',d:'every 9s he heals every monster near him and puts heroes within 2 hexes to sleep for 1.2s'},summon:'blob',atk:{k:'slam',r:1.8,cd:3,m:1.5}},
  demon:{n:'Demon',beh:'hunt',hp:1.3,sp:1.05,ar:.2,mr:.2,w:2,sz:1,atk:{k:'melee',r:1.45,cd:1.2,m:1.2}},
  bluedemon:{n:'Frost Demon',hp:1.4,sp:.95,ar:.1,mr:.4,w:3,sz:1,atk:{k:'bolt',r:2.4,cd:2,m:.9,chill:1}},
  ghost:{n:'Skull Wraith',beh:'phase',hp:.8,sp:1.1,ar:0,mr:.3,w:2,sz:.85,fly:1,atk:{k:'bolt',r:2,cd:2,m:.7}},
  armabee:{n:'Armabee',beh:'rush',hp:.85,sp:1.35,ar:.35,mr:0,w:2,sz:.8,fly:1},
  goleling:{n:'Goleling',hp:4.5,sp:.65,ar:.5,mr:.2,w:5,sz:1.2,fly:1,big:1,atk:{k:'slam',r:1.4,cd:3,m:2}},
  devourer:{n:'The Rune Devourer',hp:30,sp:.17,ar:.35,mr:.35,w:999,sz:2.7,boss:1,final:1,atk:{k:'slam',r:2.3,cd:5,m:1}},
  dragon:{n:'The Ember Dragon',hp:33,sp:.5,ar:.3,mr:.4,w:25,sz:2,boss:1,sig:{k:'firestorm',n:'Firestorm',d:'every 9s fire rains on three of your heroes for a quarter of their health'},fly:1,summon:'ghost',atk:{k:'breath',r:2.6,cd:3.5,m:1.6}},
  pinkblob:{n:'Pink Jelly',hp:.8,sp:1.2,ar:0,mr:.1,w:1,sz:.8,split:2},
  mushnub:{n:'Mushnub',hp:1,sp:.8,ar:.1,mr:.2,w:2,sz:.85,heal:1},
  frog:{n:'Bog Lurker',beh:'hunt',hp:1.3,sp:1,ar:.15,mr:.1,w:2,sz:.95,atk:{k:'melee',r:1.45,cd:1.2,m:1.1}},
  glub:{n:'Glub',beh:'rush',hp:.7,sp:1.3,ar:0,mr:.2,w:2,sz:.8,fly:1},
  spiky:{n:'Thornback',beh:'hunt',hp:5,sp:.55,ar:.55,mr:.1,w:5,sz:1.3,big:1,atk:{k:'slam',r:1.4,cd:2.6,m:1.8}},
  sporemother:{n:'The Spore Mother',hp:30,sp:.45,ar:.25,mr:.35,w:20,sz:1.8,boss:1,sig:{k:'bloom',n:'Bloom',d:'every 10s she grows a shield worth 6% of her health and scatters three Mushnubs'},summon:'mushnub',atk:{k:'bolt',r:2.6,cd:1.8,m:1.1}},
  frostorc:{n:'Frost Raider',beh:'rush',hp:1.1,sp:1.45,ar:.15,mr:0,w:2,sz:.95},
  hywirl:{n:'Hywirl',beh:'phase',hp:1,sp:1,ar:0,mr:.35,w:2,sz:.9,fly:1,atk:{k:'bolt',r:2,cd:2.2,m:.8,chill:1}},
  alpaking:{n:'Alpaking',hp:1.1,sp:1.1,ar:.2,mr:.1,w:2,sz:.85,fly:1},
  iceblob:{n:'Rime Jelly',hp:1.4,sp:.8,ar:.1,mr:.3,w:2,sz:.85,split:2},
  colossus:{n:'The Frost Colossus',beh:'hunt',hp:28,sp:.42,ar:.4,mr:.25,w:20,sz:1.9,boss:1,sig:{k:'freeze',n:'Deep Freeze',d:'every 9s it freezes the two heroes nearest it solid for 2s and chills the rest'},summon:'iceblob',atk:{k:'slam',r:1.9,cd:3,m:1.6,chill:1}},
  cactoro:{n:'Cactoro',beh:'hunt',hp:1.5,sp:.85,ar:.35,mr:.1,w:3,sz:1,atk:{k:'melee',r:1.45,cd:1.3,m:1.2}},
  dino:{n:'Dune Raptor',beh:'rush',hp:1,sp:1.75,ar:.1,mr:0,w:2,sz:.95},
  birb:{n:'Scorch Birb',hp:1.2,sp:1.15,ar:.1,mr:.25,w:2,sz:.9,atk:{k:'bolt',r:2.2,cd:2,m:.9}},
  squidle:{n:'Squidle',beh:'phase',hp:.9,sp:1.15,ar:0,mr:.3,w:2,sz:.85,fly:1},
  brute:{n:'Sand Brute',beh:'hunt',hp:5,sp:.6,ar:.3,mr:.3,w:5,sz:1.35,big:1,atk:{k:'slam',r:1.4,cd:2.6,m:2.1}},
  skyking:{n:'The Sky Tyrant',hp:33,sp:.5,ar:.3,mr:.35,w:25,sz:2,boss:1,sig:{k:'gale',n:'Tailwind',d:'every 9s a gale makes every monster 50% faster for 3s'},fly:1,summon:'squidle',atk:{k:'bolt',r:2.8,cd:1.4,m:1.3}},
  voidling:{n:'Voidling',hp:1.2,sp:.95,ar:.1,mr:.4,w:2,sz:.85,atk:{k:'bolt',r:2.4,cd:2.4,m:.8,hush:.6}},
  riftimp:{n:'Rift Imp',beh:'rush',hp:.9,sp:1.5,ar:.1,mr:.2,w:2,sz:.85,fly:1},
  shade:{n:'Hollow Shade',beh:'hunt',hp:1.6,sp:1,ar:.3,mr:.3,w:3,sz:.95,atk:{k:'melee',r:1.45,cd:1.2,m:1.3,leech:.05}},
  gazer:{n:'Gazer',beh:'phase',hp:1,sp:1.1,ar:0,mr:.45,w:2,sz:.9,fly:1,atk:{k:'bolt',r:2.6,cd:2.2,m:.9,drain:25}},
  maw:{n:'Rift Maw',beh:'hunt',hp:6,sp:.6,ar:.4,mr:.4,w:6,sz:1.35,big:1,atk:{k:'slam',r:1.5,cd:2.6,m:2.2}},
  herald:{n:'The Rift Herald',hp:34,sp:.5,ar:.3,mr:.45,w:25,sz:2.1,boss:1,fly:1,sig:{k:'unravel',n:'Unravel',d:'every 9s it tears a breach open in the field and wraps itself in a shield worth 5% of its health'},summon:'riftimp',atk:{k:'breath',r:2.6,cd:3.2,m:1.7}},
};
// three acts of ten waves; wave 10 of each act is its boss
const ACTS=[
  {n:'Hollow Crypts',roster:['minion','warrior','srogue','smage'],big:'golem',boss:'necro',ter:{water:1,hill:3,mud:2,thorn:2},ground:['#4c5a44','#55634a','#48543f'],edge:'#2a3326',fog:'rgba(120,140,170,.10)',sky:['#1b2333','#3b4a5a']},
  {n:'Wildwood Marches',roster:['orc','orcskull','tribal','blob'],big:'yeti',boss:'mushking',ter:{water:3,hill:3,mud:2,thorn:2},ground:['#4f7a3a','#5a8a42','#4a7036'],edge:'#2c4a22',fog:'rgba(200,230,150,.06)',sky:['#2a4a3a','#7aa86a']},
  {n:'Ember Wastes',roster:['demon','bluedemon','ghost','armabee'],big:'goleling',boss:'dragon',ter:{water:0,hill:4,mud:1,thorn:3},ground:['#6a4a38','#7a5440','#5e4232'],edge:'#3a2418',fog:'rgba(255,120,60,.08)',sky:['#3a1a14','#a84a2a']},
];
// every act has a second biome a run can roll instead: its own field, terrain, monsters and boss
const BIOMES={
  bog:{a:0,n:'Sunken Bog',obs:3,roster:['pinkblob','mushnub','frog','glub'],big:'spiky',boss:'sporemother',ter:{water:4,hill:2,mud:4,thorn:1},ground:['#3e5236','#46603c','#3a4c32'],edge:'#20301e',fog:'rgba(110,170,140,.10)',sky:['#16241f','#3e5c4a']},
  frost:{a:1,n:'Frostpeak Pass',obs:4,roster:['frostorc','hywirl','alpaking','iceblob'],big:'yeti',boss:'colossus',ter:{water:2,hill:4,mud:1,thorn:0},ground:['#aabbcc','#b6c6d6','#a0b2c4'],edge:'#4a5a72',fog:'rgba(220,235,255,.12)',sky:['#25344e','#8aa2c0']},
  dunes:{a:2,n:'Sunscorch Dunes',obs:5,roster:['cactoro','dino','birb','squidle'],big:'brute',boss:'skyking',ter:{water:1,hill:4,mud:0,thorn:3},ground:['#c09a62','#cba46c','#b6925a'],edge:'#6e5028',fog:'rgba(255,215,150,.08)',sky:['#4e3218','#e0a868']},
};
const BIOALT=['bog','frost','dunes'];
// act IV: the Rift, five floors between the last act boss and the Rune Devourer. Its monsters meddle with your heroes.
const RIFTN=5;
const RIFT={n:'The Rift',obs:6,roster:['voidling','riftimp','shade','gazer'],big:'maw',boss:'herald',ter:{water:2,hill:3,mud:1,thorn:3},ground:['#4a3a6a','#56447a','#42345e'],edge:'#1c1430',fog:'rgba(170,110,255,.09)',sky:['#120a22','#5a3a9a']};
// the alternate bosses count as their act's boss for unlocks
const BOSSEQ={sporemother:'necro',colossus:'mushking',skyking:'dragon'};
// relics: picked like augments, three choices at a time. tier 1 silver, 2 gold, 3 prismatic
const RELICS=[
  {id:'em_kingdom',t:1,n:'Kingdom Crest',d:'Counts as one more Kingdom hero.',em:'kingdom'},
  {id:'em_wildwood',t:1,n:'Wildwood Crest',d:'Counts as one more Wildwood hero.',em:'wildwood'},
  {id:'em_shadow',t:1,n:'Shadow Crest',d:'Counts as one more Shadow hero.',em:'shadow'},
  {id:'em_guardian',t:1,n:'Guardian Crest',d:'Counts as one more Guardian.',em:'guardian'},
  {id:'em_marksman',t:1,n:'Marksman Crest',d:'Counts as one more Marksman.',em:'marksman'},
  {id:'em_sorcerer',t:1,n:'Sorcerer Crest',d:'Counts as one more Sorcerer.',em:'sorcerer'},
  {id:'em_assassin',t:1,n:'Assassin Crest',d:'Counts as one more Assassin.',em:'assassin'},
  {id:'em_plague',t:1,n:'Plague Crest',d:'Counts as one more Plaguebringer.',em:'plague'},
  {id:'em_beast',t:1,n:'Beast Crest',d:'Counts as one more Beast.',em:'beast'},
  {id:'em_bruiser',t:1,n:'Bruiser Crest',d:'Counts as one more Bruiser.',em:'bruiser'},
  {id:'quagmire',t:1,n:'Quagmire',d:'Mud slows monsters by 60% instead of 35%.'},
  {id:'bramble',t:1,n:'Bramble Seed',d:'Thorns hurt monsters three times as much.'},
  {id:'surveyor',t:2,n:'Surveyor\'s Level',d:'High ground gives another +1 range to shooters and another +20% damage to melee heroes.'},
  {id:'ram',t:2,n:'Battering Ram',d:'Every knockback also stuns for 0.4s (bosses 0.15s).'},
  {id:'warhorn',t:2,n:'War Horn',d:'Heroes attack 40% faster for the first 6 seconds of every wave.'},
  {id:'wardstone',t:2,n:'Wardstone',d:'Monsters that came through an edge gate or a breach take 12% more damage.'},
  {id:'sealstone',t:3,n:'Sealstone',d:'One fewer gate opens every wave (there is always at least one).'},
  {id:'stones',t:1,n:'Rune Pouch',d:'Gain two ×2 Rune Stones. Drop them on empty tiles: anything fired through a rune is multiplied.'},
  {id:'tithe',t:1,n:'Tithe',d:'+1 gold after every wave.'},
  {id:'scholar',t:1,n:'Scholar',d:'+2 XP after every wave.'},
  {id:'haste',t:1,n:'Quicksilver',d:'Heroes with a shot, beam, chain or piercing bolt attack 20% faster.'},
  {id:'masons',t:1,n:'Master Masons',d:'+20 keep health, and repair the keep to full.'},
  {id:'mire',t:1,n:'Mire',d:'Poisoned and burning monsters move 20% slower.'},
  {id:'eagle',t:2,n:'Eagle Eye',d:'Artillery heroes gain +1 range.'},
  {id:'arcana',t:2,n:'Arcane Flow',d:'Heroes gain mana 35% faster.'},
  {id:'runesmith',t:2,n:'Runesmith',d:'Every rune multiplies by 1 more.'},
  {id:'baron',t:2,n:'Portal Baron',d:'Monsters that came through a portal are worth twice the gold.'},
  {id:'richer',t:2,n:'Usury',d:'Interest can go up to 7 gold per wave.'},
  {id:'recruit',t:2,n:'Recruiter',d:'+1 hero on the field.'},
  {id:'cheap',t:2,n:'Haggler',d:'Rerolling the shop costs 1 gold.'},
  {id:'crit',t:2,n:'Keen Edges',d:'Heroes that strike, swipe or shove crit 25% of the time for double damage.'},
  {id:'collector',t:2,n:'Collector',d:'Heroes deal 3% more for every relic you own (35% at most).'},
  {id:'egg',t:2,n:'Golden Egg',d:'Hatches 6 waves from now into 35 gold.'},
  {id:'armory',t:1,n:'Armory',d:'Gain two item components now.'},
  {id:'smith',t:2,n:'Master Smith',d:'Gain two random finished items now.'},
  {id:'reaper',t:2,n:'Reaper',d:'Swipes and auras finish off monsters below 12% health (not bosses).'},
  {id:'heart',t:3,n:'Rune Heart',d:'Every rune multiplies by 2 more, and gain a ×3 Rune Stone.'},
  {id:'kingmaker',t:3,n:'Kingmaker',d:'+1 hero on the field, and gain 20 gold.'},
  {id:'treasury',t:3,n:'Royal Treasury',d:'Gain 30 gold now.'},
  {id:'ascend',t:3,n:'Ascension',d:'On the field, your strongest one-star hero becomes a two-star, and your strongest two-star a three-star.'},
  {id:'riftlord',t:3,n:'Rift Lord',d:'Portals multiply by 1 more and monsters from them are worth triple gold.'},
  {id:'echo',t:3,n:'Echoing Spells',d:'Spells have a 30% chance to cast twice.'},
  {id:'belt',t:1,n:'Potion Belt',d:'+1 potion slot, and gain a random potion.'},
  {id:'shovel',t:2,n:'Shovel',d:'At campfires you can also dig for a random relic.'},
  {id:'whetstone',t:1,n:'Whetstone',d:'Your two strongest fielded heroes become veterans.'},
  {id:'membership',t:2,n:'Guild Card',d:'Everything at the merchant costs 30% less.'},
  {id:'toolbox',t:1,n:'Toolbox',d:'Gain an item component after every elite and boss.'},
  {id:'bloodvial',t:1,n:'Blood Vial',d:'The keep repairs 2 health after every fight.'},
  {id:'prayer',t:2,n:'Prayer Wheel',d:'After every normal battle you choose from 4 recruits instead of 3, and they may be one cost higher.'},
  {id:'crown',t:4,n:'Cursed Crown',d:'+1 hero on the field. Rerolling the shop costs 1 more.'},
  {id:'philo',t:4,n:'Philosopher\'s Stone',d:'Heroes deal 30% more damage. Monsters have 20% more health.'},
  {id:'dome',t:4,n:'Runic Dome',d:'Every rune multiplies by 1 more. You can no longer see the coming wave.'},
  {id:'ecto',t:4,n:'Ectoplasm',d:'+1 hero on the field. You earn no interest.'},
  {id:'sozu',t:4,n:'Sozu',d:'+1 hero on the field. You can no longer get potions.'},
  {id:'coffee',t:4,n:'Coffee Dripper',d:'+1 hero on the field. You can no longer rest at campfires.'},
  {id:'fusion',t:4,n:'Fusion Hammer',d:'+1 hero on the field. You can no longer train at campfires.'},
  {id:'astrolabe',t:4,n:'Astrolabe',d:'Three random one-star heroes you own become two-stars.'},
  {id:'pandora',t:4,n:'Pandora\'s Box',d:'Every one-star hero you own turns into a random hero that costs 1 more.'},
  {id:'calling',t:4,n:'Calling Bell',d:'Gain two random silver relics. The keep loses 15 maximum health.'},
  {id:'tinyhouse',t:4,n:'Tiny House',d:'An item component, a potion, 15 gold, 10 maximum keep health and 5 XP.'},
];
// relics that grow: what they count is shown next to them in the relic list (cnt)
RELICS.push(
  {id:'tally',t:2,n:'Tally Stone',d:'Heroes deal 1% more for every 40 monsters slain this run (30% at most).',cnt:()=>'+'+Math.min(30,(R.stats.kills/40)|0)+'%'},
  {id:'idol',t:2,n:'Greedy Idol',d:'Heroes deal 1% more for every 4 gold you hold (25% at most).',cnt:()=>'+'+Math.min(25,(R.gold/4)|0)+'%'},
  {id:'ouro',t:2,n:'Ouroboros',d:'Every reroll makes heroes attack 0.5% faster for the rest of the run (20% at most).',cnt:()=>'+'+Math.min(20,(R.cnt.rr||0)*.5).toFixed(1)+'%'},
  {id:'ledger',t:3,n:'Blood Ledger',d:'Heroes deal 3% more for every elite and boss slain this run (35% at most).',cnt:()=>'+'+Math.min(35,(R.cnt.big||0)*3)+'%'},
  {id:'sands',t:2,n:'Sands of War',d:'Heroes deal 1.5% more for every second a fight has lasted (35% at most).'},
  {id:'lucky',t:2,n:'Lucky Seven',d:'One attack in seven strikes for triple damage.'},
  {id:'flawless',t:2,n:'Flawless Gem',d:'Heroes deal 3% more for every floor in a row with no leak (35% at most). A leak halves it.',cnt:()=>'+'+Math.min(35,(R.cnt.fl||0)*3)+'%'},
  {id:'dice',t:2,n:'Loaded Dice',d:'The shop rolls as if you were one level higher.'},
  {id:'prism',t:2,n:'Prism',d:'Gain two attuned ×2 Rune Stones: runes that also change every shot that crosses them.'},
  {id:'conduit',t:3,n:'Runic Conduit',d:'Shots that cross two or more runes deal 50% more.'},
);
const RELIC={};RELICS.forEach(r=>RELIC[r.id]=r);
// ---------- unique artifacts: forged from rift shards, they bend a rule so a build becomes possible ----------
// Only rifts (portals in the sky you build your island toward) give shards, so the strongest build-makers cost danger.
// You can carry three; a fourth means shattering one. tag says which build it is for.
const UNIQUES={
  headhunter:{n:'Headhunter\'s Girdle',ic:'skull',tag:'Elite hunters',d:'A hero that finishes an elite steals its twist for the rest of the fight: vampiric heals it, swift and splitting speed it up, shielded, plated, warding and unstoppable toughen it, thorned and molten sharpen it, undying mends it, veiled and hexing make it crit.'},
  maul:{n:'Stormcaller\'s Maul',ic:'hammer',tag:'Fast attackers',d:'Every 4th attack also casts the hero\'s spell at half power. Attacks no longer give mana.'},
  mountain:{n:'Heart of the Mountain',ic:'heart',tag:'Health stackers',d:'Heroes have 80% more health, but items give them nothing.'},
  banner:{n:'The Blank Banner',ic:'flag',tag:'No synergies',d:'Heroes with no active trait deal 60% more damage and have 50% more health.'},
  solitude:{n:'Crown of Solitude',ic:'crown',tag:'Spread out',d:'A hero with no other hero on a touching hex deals 40% more damage.'},
  shatter:{n:'Shattered Heart',ic:'drop',tag:'Swarm clearing',d:'Monsters your heroes kill burst for 12% of their maximum health on monsters within a hex.'},
  command:{n:'Chain of Command',ic:'swords',tag:'One big carry',d:'Your strongest hero (cost times stars) deals double damage. Every other hero deals 20% less.'},
  coin:{n:'Gambler\'s Coin',ic:'dice',tag:'Chaos',d:'Before every fight each hero rolls its luck: from 40% less to 60% more damage for that fight.'},
  fang:{n:'Rift-Eater\'s Fang',ic:'eye',tag:'Rift chasers',d:'Heroes deal 10% more damage for every rift tier open this act.'},
  oath:{n:'Oath of the Bulwark',ic:'shield',tag:'Guardians',d:'Guardians hold twice as many monsters for twice as long, and monsters they hold take 25% more damage.'},
  feral:{n:'Feral Pact',ic:'paw',tag:'Wildwood and Beasts',d:'Wildwood and Beast heroes count as both traits.'},
  twilight:{n:'Twilight Accord',ic:'moon',tag:'Shadows and Assassins',d:'Shadow and Assassin heroes count as both traits.'},
  blight:{n:'Blighted Grimoire',ic:'bio',tag:'Sorcerers and Plague',d:'Sorcerer and Plaguebringer heroes count as both traits.'},
  court:{n:'Iron Court',ic:'scales',tag:'Kingdom and Guardians',d:'Kingdom and Guardian heroes count as both traits.'},
  frost:{n:'Everfrost Shard',ic:'gem',tag:'Crit builds',d:'Critical hits freeze the monster for 0.5s (bosses 0.15s).'},
  censer:{n:'Censer of Endless Rot',ic:'flask',tag:'Plague',d:'Poison never wears off and stacks twice as high, but each stack does half damage.'},
};
const UKEYS=Object.keys(UNIQUES);
const UCOL='#e0803a';// the colour of uniques everywhere
// trait pairs the crossover uniques join
const UCROSS={feral:['wildwood','beast'],twilight:['shadow','assassin'],blight:['sorcerer','plague'],court:['kingdom','guardian']};
const UNIQ_MAX=3;
// shards needed for the first artifact, then each one after costs a little more
const forgeCost=()=>4+3*((R&&R.uniqN)||0);
// ---------- attuned runes: a plain rune only multiplies; an attuned one also changes every shot that crosses it ----------
const RKIND={
  ember:{icn:'flame',n:'Ember Rune',col:'#ff9a4a',rgb:'255,140,60',d:'shots through it set their target burning for 3% of its health a second for 4s (bosses 1%).'},
  frost:{icn:'frost',n:'Frost Rune',col:'#a8e4ff',rgb:'120,210,255',d:'shots through it chill their target: 40% slower for 2.5s.'},
  twin:{icn:'fork',n:'Twin Rune',col:'#ffe08a',rgb:'255,215,106',d:'shots through it fork, and the copy flies on to a second monster.'},
  midas:{icn:'coin',n:'Midas Rune',col:'#ffcf2e',rgb:'255,200,40',d:'monsters killed by shots through it drop 1 more gold a third of the time.'},
  keen:{icn:'eye',n:'Keen Rune',col:'#ff8aa8',rgb:'255,106,138',d:'shots through it always crit.'},
  void:{icn:'moon',n:'Void Rune',col:'#d0a0ff',rgb:'192,122,255',d:'shots through it ignore armour and magic resist.'},
  well:{icn:'drop',n:'Wellspring Rune',col:'#8ab8ff',rgb:'95,150,255',d:'the shooter gains 12 mana whenever its shot crosses.'},
};
const RKEYS=Object.keys(RKIND);
// ---------- marked heroes: now and then the shop offers a hero with a mark. A merged hero keeps one mark. ----------
const MARKS={
  gilded:{n:'Gilded',col:'#ffcf2e',rgb:'255,207,46',w:3,d:'pays 1 gold after every fight it stands in.'},
  savage:{n:'Savage',col:'#ff7a5a',rgb:'255,122,90',w:3,d:'deals 25% more damage.'},
  fleet:{n:'Fleet',col:'#7ddc6a',rgb:'125,220,106',w:3,d:'attacks 25% faster.'},
  arcane:{n:'Arcane',col:'#6ab8ff',rgb:'106,184,255',w:3,d:'gains mana 40% faster.'},
  hollow:{n:'Hollow',col:'#c9a8ff',rgb:'201,168,255',w:1,d:'takes no place on the field: it fights as an extra hero.'},
};
const MARKKEYS=Object.keys(MARKS).flatMap(k=>Array(MARKS[k].w).fill(k));
// heroes on the field that count against the limit (Hollow ones do not)
const fieldN=()=>R.board.filter(h=>h.ed!=='hollow').length;
// a rune stone waiting on the rack is a number (plain) or {v,k} (attuned)
const stV=s=>typeof s==='number'?s:s.v,stK=s=>typeof s==='number'?null:s.k,kindStone=v=>({v:v||2,k:rndS(RKEYS)});
// research between runs, paid with gems
const RES=[
  {id:'gold',cat:'Economy',n:'War Chest',max:3,cost:[30,60,120],d:l=>`Start runs with +${2*l} gold.`},
  {id:'interest',cat:'Economy',n:'Banker',max:1,cost:[140],d:()=>'Interest can go up to 5 gold per wave.'},
  {id:'reroll',cat:'Economy',n:'Market Day',max:1,cost:[80],d:()=>'Your first reroll every wave is free.'},
  {id:'merchant',cat:'Economy',n:'Trade Routes',max:2,cost:[60,120],d:l=>`The merchant is ${15*l}% cheaper.`},
  {id:'gems',cat:'Economy',n:'Gem Cutters',max:3,cost:[100,200,350],d:l=>`+${10*l}% gems from runs.`},
  {id:'keep',cat:'Keep',n:'Stone Walls',max:5,cost:[30,60,120,180,260],d:l=>`The keep has +${10*l} health.`},
  {id:'keep2',cat:'Keep',n:'Second Banner',max:1,cost:[220],d:()=>'A second keep guardian is gifted at the start of every run.'},
  {id:'drill',cat:'Keep',n:'Guardian Drills',max:3,cost:[90,180,300],d:l=>`Keep guardians act ${10*l}% more often.`},
  {id:'hearth',cat:'Keep',n:'Warm Hearth',max:1,cost:[70],d:()=>'Campfires repair 45% of the keep instead of 30%.'},
  {id:'xp',cat:'Heroes',n:'Drill Sergeant',max:2,cost:[50,120],d:l=>`+${l} XP after every wave.`},
  {id:'bench',cat:'Heroes',n:'Barracks',max:1,cost:[90],d:()=>'+1 bench slot.'},
  {id:'vet',cat:'Heroes',n:'Training Grounds',max:1,cost:[80],d:()=>'Your starting hero is a veteran.'},
  {id:'recruit',cat:'Heroes',n:'Recruiter\'s Eye',max:1,cost:[120],d:()=>'Recruit picks after fights offer 4 heroes.'},
  {id:'promo',cat:'Heroes',n:'Field Promotion',max:1,cost:[110],d:()=>'Start runs at level 3.'},
  {id:'choice',cat:'Road',n:'Seer',max:1,cost:[150],d:()=>'Relic picks offer 4 choices.'},
  {id:'stone',cat:'Road',n:'Heirloom Rune',max:1,cost:[100],d:()=>'Start every run with a ×2 Rune Stone.'},
  {id:'potion',cat:'Road',n:'Apothecary',max:2,cost:[60,140],d:l=>l>1?'Start with a potion and carry one more.':'Start every run with a random potion.'},
  {id:'item',cat:'Road',n:'Quartermaster',max:2,cost:[70,150],d:l=>`Start every run with ${l} item component${l>1?'s':''}.`},
  {id:'relic',cat:'Road',n:'Heirloom Trinket',max:1,cost:[180],d:()=>'Start every run with a random silver relic.'},
];
const RESN={};RES.forEach(r=>RESN[r.id]=r);
// achievements: g = gems. hidden ones show a hint until earned
const ACH=[
  {id:'w5',n:'Holding the Line',d:'Survive 5 waves',g:15},
  {id:'act1',n:'Crypt Breaker',d:'Defeat the Necromancer',g:40},
  {id:'act2',n:'Kingslayer',d:'Defeat the Mushroom King',g:60},
  {id:'win',n:'Rune Warden',d:'Defeat the final boss of Act III and win a run',g:150},
  {id:'star3',n:'Legendary',d:'Get a three-star hero',g:30},
  {id:'finds',n:'Rift Opener',d:'Open 6 rifts in one run',g:30},
  {id:'heat6',n:'Rift Walker',d:'Have rifts worth 6 heat open at once',g:50},
  {id:'temper3',n:'Tempered',d:'Temper your team three times in one run',g:40},
  {id:'lord1',n:'Lordslayer',d:'Slay a Rift Lord (it comes when an act reaches 5 heat)',g:40},
  {id:'lord5',n:'Dethroner',d:'Slay five Rift Lords over all your runs',g:80},
  {id:'grudge1',n:'Settled Score',d:'Slay the monster that ended one of your runs',g:40},
  {id:'omen10',n:'Stargazer',d:'Fight under 10 different omens',g:60},
  {id:'omenall',n:'Every Sky There Is',d:'Fight under every omen',g:200},
  {id:'bond1',n:'Better Together',d:'Trigger a joint attack: two bonded heroes on touching hexes',g:20},
  {id:'bond10',n:'Matchmaker',d:'Discover 10 bonds between heroes',g:60},
  {id:'bondall',n:'Everyone Knows Everyone',d:'Discover every bond',g:200},
  {id:'uniq3',n:'Reliquary',d:'Carry three unique artifacts at once',g:50},
  {id:'troph10',n:'Trophy Wall',d:'Win 10 Assassin trophies in one run',g:40},
  {id:'roots',n:'Old Growth',d:'Grow a Wildwood hero\'s root rings to the full',g:30},
  {id:'exe100',n:'Headsman',d:'Execute 100 monsters with Shadow heroes in one run',g:40},
  {id:'shade50',n:'Army of the Night',d:'Raise 50 shades in one run',g:50},
  {id:'isle',n:'Skybuilder',d:'Raise 30 hexes of land in one run',g:30},
  {id:'star4',n:'Ascended',d:'Merge three three-star heroes into a four-star',g:60},
  {id:'trait6',n:'Full Banner',d:'Activate a trait at its top breakpoint',g:40},
  {id:'lvl9',n:'Warlord',d:'Reach level 9',g:40},
  {id:'gold60',n:'Hoarder',d:'Hold 60 gold at once',g:25},
  {id:'perfect',n:'Unbroken',d:'Clear an act without a single monster reaching the keep',g:80},
  {id:'portal50',n:'Rift Profiteer',d:'Earn 50 gold from portal monsters in one run',g:40},
  {id:'rune9',n:'Runic Resonance',d:'Hit a monster with a shot multiplied ×9 or more by runes',g:40},
  {id:'maze40',n:'Labyrinth',d:'Make monsters walk a path 40 tiles long',g:30},
  {id:'endless40',n:'Beyond the Wastes',d:'Reach wave 40 in endless mode',g:120},
  {id:'all18',n:'Roll Call',d:'Field every hero at least once (across runs)',g:60},
  {id:'items3',n:'Fully Kitted',d:'Give one hero three finished items',g:30},
  {id:'plague10',n:'Pandemic',d:'Pile 10 poison stacks on one monster',g:30},
  {id:'elite5',n:'Elite Hunter',d:'Clear 5 elite battles in one run',g:40},
  {id:'asc1',n:'Ascendant',d:'Win a run on ascension 1 or higher',g:60},
  {id:'asc5',n:'Unbowed',d:'Win a run on ascension 5 or higher',g:150},
  {id:'asc10',n:'Eternal Warden',d:'Win a run on ascension 10',g:300},
  {id:'daily',n:'Daily Devotion',d:'Finish a daily challenge',g:15},
  {id:'vet2',n:'Drill Master',d:'Train a hero to veteran rank 2',g:25},
  {id:'potion5',n:'Apothecary',d:'Drink 5 potions in one run',g:25},
  {id:'boss4',n:'Collector of Curses',d:'Own two boss relics at once',g:40},
  {id:'nofight',n:'Pacifist Road',d:'Visit four rooms without monsters in one act',g:30},
  {id:'devourer',n:'Devourer\'s Bane',d:'Defeat the Rune Devourer',g:300},
  {id:'gate',n:'Into the Rift',d:'Choose to face the Rune Devourer',g:40},
  {id:'guard5',n:'Master of the Keep',d:'Upgrade a keep guardian to level 5',g:60},
  {id:'charm',n:'Turncoat',d:'Have a charmed monster kill one of its own',g:30},
  {id:'hoard60',n:'Dragon Hoard',d:'Grow a Wyrmling\'s hoard to 60 stacks',g:50},
  {id:'b_bog',n:'Weedkiller',d:'Defeat the Spore Mother',g:50},
  {id:'b_frost',n:'Icebreaker',d:'Defeat the Frost Colossus',g:60},
  {id:'b_dunes',n:'Clipped Wings',d:'Defeat the Sky Tyrant',g:120},
  {id:'gates4',n:'Four Fronts',d:'Clear a wave that came through four gates without a leak',g:50},
  {id:'kb200',n:'Get Back',d:'Knock monsters back 200 times in one run',g:40},
  {id:'hill3',n:'King of the Hill',d:'Have three heroes on high ground at once',g:25},
  {id:'keystone',n:'Written in the Stars',d:'Take a keystone in the Constellation',g:30},
  {id:'keystone2',n:'Double Edged',d:'Hold two keystones in one run',g:60},
  {id:'pact1',n:'Signed in Blood',d:'Keep a pact',g:20},
  {id:'seal2',n:'Not Yet',d:'Seal the same chest twice',g:30},
  {id:'pact2',n:'Devil\'s Bargain',d:'Win a fight under two pacts without a leak',g:50},
  {id:'pact15',n:'Pact Collector',d:'Keep 15 pacts in one run',g:80},
  {id:'ch_glass',n:'Glass Keep',d:'Win the Glass Keep challenge',g:120},
  {id:'ch_zealot',n:'Rune Fanatic',d:'Win the Rune Fanatic challenge',g:120},
  {id:'ch_council',n:'Small Council',d:'Win the Small Council challenge',g:120},
  {id:'ch_pactbound',n:'Pactbound',d:'Win the Pactbound challenge',g:120},
  {id:'ch_night',n:'The Long Night',d:'Win the The Long Night challenge',g:120},
  {id:'ch_pauper',n:'Pauper\'s Crusade',d:'Win the Pauper\'s Crusade challenge',g:120},
  {id:'marked3',n:'Marked Company',d:'Field three marked heroes at once',g:40},
  {id:'combo40',n:'Unbroken',d:'Reach a 40 kill combo in one fight',g:40},
  {id:'attune3',n:'Rune Scribe',d:'Have three different attuned runes on the field',g:40},
  {id:'moon',n:'Blood Moon',d:'Bring Fenrir\'s Blood Moon to its full strength',g:60},
  {id:'herald',n:'Silence the Herald',d:'Defeat the Rift Herald',g:80},
  {id:'wardens',n:'Many Hands',d:'Win a run with three different gods',g:100},
  {id:'twins',n:'Double Trouble',d:'Slay an elite that carries two twists',g:40},
  {id:'h_lone',n:'One Warden',hidden:'One is all it takes.',d:'Clear a wave after wave 5 with a single hero on the field',g:60},
  {id:'h_three',n:'Trinity',hidden:'Three legends at once.',d:'Have three heroes with three stars on the field at once',g:120},
  {id:'h_dragon',n:'Dragonheart',hidden:'Raise a dragon to its full glory.',d:'Get a three-star Wyrmling',g:150},
  {id:'h_miser',n:'Miser',hidden:'Never spend on luck.',d:'Defeat the Necromancer without rerolling the shop once',g:80},
  {id:'h_maze',n:'Endless Corridor',hidden:'Make the road very, very long.',d:'Make monsters walk a path 70 tiles long',g:100},
];
const ACHN={};ACH.forEach(a=>ACHN[a.id]=a);
// ---------- items: six components, and any two make a finished item ----------
const COMPS=['sword','bow','rod','tear','cloak','belt'];
const ITEMS={
  sword:{n:'Broadsword',ic:'⚔',col:'#ff8a6a',st:{dmg:.15},d:'+15% damage.'},
  bow:{n:'Recurve Bow',ic:'➶',col:'#ffd27a',st:{as:.15},d:'+15% attack speed.'},
  rod:{n:'Arcane Rod',ic:'⚚',col:'#c9a8ff',st:{sp:.2},d:'Spells hit 20% harder.'},
  tear:{n:'Mana Tear',ic:'◆',col:'#7ad0ff',st:{mana:15},d:'Starts each wave with 15 mana.'},
  cloak:{n:'Shadow Cloak',ic:'☾',col:'#ff9ac0',st:{crit:.1},d:'+10% critical chance.'},
  belt:{n:'Giant\'s Belt',ic:'♥',col:'#ff7a6a',st:{hp:.25},d:'+25% health.'},
  deathblade:{n:'Deathblade',c:['sword','sword'],st:{dmg:.45},d:'+45% damage.'},
  runearrow:{n:'Rune Arrows',c:['sword','bow'],st:{dmg:.15,as:.15},d:'Shots are multiplied ×1.5, and every rune they cross multiplies by 1 more.'},
  soulreaver:{n:'Soulreaver',c:['sword','rod'],st:{dmg:.15,sp:.3},d:'Spells hit 30% harder and heal this hero for 30% of the damage they deal.'},
  spear:{n:'Spear of Ages',c:['sword','tear'],st:{dmg:.15,mana:15},d:'Every attack gives 8 extra mana.'},
  edge:{n:'Executioner\'s Edge',c:['sword','cloak'],st:{dmg:.15,crit:.25},d:'+25% critical chance, and crits deal 50% more.'},
  titan:{n:'Titan\'s Resolve',c:['sword','belt'],st:{dmg:.1,hp:.25},d:'Gains 4% damage with every attack this wave, up to +80%.'},
  swift:{n:'Swiftstring',c:['bow','bow'],st:{as:.55},d:'+55% attack speed.'},
  rage:{n:'Rageblade',c:['bow','rod'],st:{as:.15,sp:.15},d:'Gains 4% attack speed with every attack this wave, up to +200%.'},
  storm:{n:'Storm Bow',c:['bow','tear'],st:{as:.15,mana:10},d:'Every third attack sends lightning leaping through 4 monsters for 80% damage.'},
  quiver:{n:'Twin Quiver',c:['bow','cloak'],st:{as:.15,crit:.1},d:'Every attack also strikes a second monster.'},
  mantle:{n:'Ranger\'s Mantle',c:['bow','belt'],st:{as:.2,hp:.25,rng:1},d:'+1 range and +20% attack speed.'},
  archmage:{n:'Archmage Hat',c:['rod','rod'],st:{sp:.75},d:'Spells hit 75% harder.'},
  sigil:{n:'Blue Sigil',c:['rod','tear'],st:{sp:.2,mana:15},d:'After casting, refunds 30 mana.'},
  gauntlet:{n:'Jeweled Gauntlet',c:['rod','cloak'],st:{sp:.2,crit:.2},d:'Spells can crit. +20% critical chance.'},
  censer:{n:'Grim Censer',c:['rod','belt'],st:{sp:.2,hp:.25},d:'Spells add 2 poison stacks to every monster they hit.'},
  chalice:{n:'Seraph\'s Chalice',c:['tear','tear'],st:{mana:40,regen:5},d:'Starts each wave with 40 mana and gains 5 mana per second.'},
  thief:{n:'Thief\'s Purse',c:['tear','cloak'],st:{mana:15,crit:.1},d:'Monsters this hero kills drop 1 gold 40% of the time.'},
  bloom:{n:'Lifebloom',c:['tear','belt'],st:{mana:15,hp:.25},d:'When this hero casts, heroes within 2 tiles heal 25% of their health.'},
  veil:{n:'Void Veil',c:['cloak','cloak'],st:{crit:.2},d:'Damage ignores armour and magic resist.'},
  bramble:{n:'Bramble Vest',c:['cloak','belt'],st:{crit:.1,hp:.6},d:'+60% health. Monsters that hit this hero take twice its damage back.'},
  warmog:{n:'Warmog\'s Plate',c:['belt','belt'],st:{hp:1.2},d:'+120% health, and regenerates 5% health every second.'},
};
const RECIPE={};for(const k in ITEMS){const I=ITEMS[k];if(I.c){RECIPE[I.c.slice().sort().join('+')]=k;I.ic=ITEMS[I.c[0]].ic+ITEMS[I.c[1]].ic;I.col=ITEMS[I.c[0]].col}}
const FINISHED=Object.keys(ITEMS).filter(k=>ITEMS[k].c);
// ---------- the act map: branching roads of rooms, like a dungeon crawl ----------
const NODES={
  battle:{n:'Battle',ic:'⚔',col:'#d8c8a8',fight:1,d:'A wave of monsters. Win for 2 bonus gold and a free recruit.'},
  elite:{n:'Elite',ic:'☠',col:'#ff7a5a',fight:1,d:'A wave with two elite champions. Win for an item, 6 gold, a recruit and a relic.'},
  event:{n:'Unknown',ic:'?',col:'#d6a8ff',d:'Something waits on the road. No monsters, and no interest this floor.'},
  rest:{n:'Campfire',ic:'♨',col:'#ffa64a',d:'Rest to repair the keep, or train a hero into a veteran. No monsters, and no interest this floor.'},
  merchant:{n:'Merchant',ic:'⚖',col:'#7ad0ff',d:'Buy items, potions and relics. No monsters, and no interest this floor.'},
  treasure:{n:'Treasure',ic:'◆',col:'#ffcf2e',d:'A chest: choose a relic. No monsters, and no interest this floor.'},
  boss:{n:'Boss',ic:'♛',col:'#ff5a4a',fight:1,d:'The act boss. Win for a boss relic.'},
};
// potions: one use each, from fights, events and the merchant
const POTIONS={
  fire:{n:'Fire Flask',ic:'✹',col:'#ff7a3a',wave:1,d:'Every monster burns for 20% of its health (bosses 6%).'},
  frost:{n:'Frost Phial',ic:'❄',col:'#8ad8ff',wave:1,d:'Freezes every monster for 3 seconds.'},
  heal:{n:'Healing Draught',ic:'✚',col:'#7ddc6a',d:'Repairs 25 keep health.'},
  rage:{n:'Berserk Brew',ic:'⚡',col:'#ff5a6a',wave:1,d:'Heroes attack 60% faster for 8 seconds.'},
  mana:{n:'Liquid Mana',ic:'✦',col:'#5fa8ff',wave:1,d:'Every hero\'s mana fills up: they all cast at once.'},
  phoenix:{n:'Phoenix Feather',ic:'❦',col:'#ffb04a',wave:1,d:'Knocked-out heroes get back up, and every hero heals 50%.'},
  gold:{n:'Midas Draught',ic:'⛁',col:'#ffcf2e',plan:1,d:'+12 gold.'},
  ink:{n:'Rune Ink',ic:'ᚱ',col:'#9cc4ff',d:'Every rune multiplies by 1 more until the next wave ends.'},
  insight:{n:'Elixir of Insight',ic:'◉',col:'#c9a8ff',plan:1,d:'+6 XP.'},
};
const POTKEYS=Object.keys(POTIONS);
// elite champions come with a twist
const AFFIX={
  vamp:{n:'Vampiric',col:'#ff4a6a',d:'heals when it hits a hero'},
  shield:{n:'Shielded',col:'#e8f0ff',d:'a shield soaks the first 35% of its health'},
  swift:{n:'Swift',col:'#ffe06a',d:'moves 40% faster'},
  thorns:{n:'Thorned',col:'#a6e04a',d:'heroes that hit it take damage back'},
  regen:{n:'Undying',col:'#7dff9a',d:'regenerates 2% health every second'},
  split:{n:'Splitting',col:'#ffb0e0',d:'splits into two lesser copies when it dies'},
  ward:{n:'Warding',col:'#8ad8ff',d:'monsters near it take 25% less damage'},
  molten:{n:'Molten',col:'#ff8a3a',d:'bursts when it dies, burning heroes within 2 hexes'},
  jugg:{n:'Unstoppable',col:'#d8c8a8',d:'cannot be knocked back, stunned, rooted or slowed'},
  hex:{n:'Hexing',col:'#c9a8ff',d:'its hits silence a hero for a second'},
  plated:{n:'Plated',col:'#c0c8d4',d:'shots, piercing bolts and chain bolts do only 30% to it'},
  veiled:{n:'Veiled',col:'#9a8ac8',d:'heroes only see it from 2 hexes away until an aura, chain or spell reveals it'},
};
const AFFKEYS=Object.keys(AFFIX);
// a twist that fits the monster: ones that need an attack only go to monsters that have one
const pickAff=(k,not)=>rnd(AFFKEYS.filter(a=>a!==not&&!((a==='vamp'||a==='hex')&&!MON[k].atk)&&!(a==='split'&&MON[k].split)));
const affd=(m,a)=>m.aff===a||m.aff2===a||m.aff3===a;
// ---------- wardens: who you play. Each has a perk, a power to use once per fight and a keep guardian that fights a level higher for them ----------
// (a free extra guardian was tried and was far too strong: the Keep Dragon alone took the bot from 10% wins to 67%)
// ---------- deities: each run is blessed by one of three offered gods ----------
// A deity bans two traits (heroes with either never come up in the shop), blesses two (they count one more once you
// field one, and those heroes deal 15% more and have 15% more health), adds a synergy, and grants a once-per-fight power.
const DEITIES={
  solenne:{n:'Solenne',t:'the Dawn Queen',ic:'crown',col:'#ffd76a',say:'Light of the first morning, keeper of walls and crowns.',bless:['kingdom','guardian'],ban:['shadow','plague'],syn:{n:'Dawn Oath',d:'Every hero has 20% more health.'},pw:{k:'rally',n:'Rally',ic:'flag',d:'Heroes attack 40% faster for 6 seconds.'}},
  morrow:{n:'Morrow',t:'the Veiled',ic:'moon',col:'#b48cff',say:'She walks where the lamps go out, and counts the throats.',bless:['shadow','assassin'],ban:['kingdom','guardian'],syn:{n:'Night\'s Edge',d:'Crits by Shadow and Assassin heroes finish off monsters below 20% health (not bosses).'},pw:{k:'rise',n:'Rise Again',ic:'skull',d:'Knocked-out heroes get back up at half health; the others heal 20%.'}},
  sylvara:{n:'Sylvara',t:'the Green Mother',ic:'leaf',col:'#7ddc6a',say:'Root and fang and the long patience of trees.',bless:['wildwood','beast'],ban:['sorcerer','plague'],syn:{n:'Wild Growth',d:'Wildwood and Beast heroes regrow 2% of their health every second.'},pw:{k:'stampede',n:'Stampede',ic:'paw',d:'Walking monsters are thrown back 2 hexes and stunned for 2 seconds.'}},
  vexis:{n:'Vexis',t:'the Rot King',ic:'bio',col:'#a6e04a',say:'Everything that lives is only waiting for him.',bless:['plague','sorcerer'],ban:['kingdom','beast'],syn:{n:'Rot Arcana',d:'Poisoned monsters take 20% more damage from spells.'},pw:{k:'plague',n:'Pestilence',ic:'bio',d:'Every monster on the field takes 6 poison stacks.'}},
  aurion:{n:'Aurion',t:'the Starweaver',ic:'star',col:'#5fe1ff',say:'He wrote the runes into the sky before there were eyes to read them.',bless:['sorcerer','marksman'],ban:['bruiser','wildwood'],syn:{n:'Star Chart',d:'Sorcerers start every fight with a third of their mana, and Marksmen gain 0.5 range.'},pw:{k:'starfall',n:'Starfall',ic:'star',d:'Every hero\'s mana fills at once.'}},
  korrun:{n:'Korrun',t:'the Iron Titan',ic:'shield',col:'#c0c8d4',say:'The mountain that learned to stand guard.',bless:['bruiser','guardian'],ban:['sorcerer','marksman'],syn:{n:'Iron Line',d:'Guardians hold twice as many monsters, flying ones too, and Guardians and Bruisers can hit flying monsters. Knockbacks stun for 0.3s, and both have 15% more health.'},pw:{k:'iron',n:'Iron Hide',ic:'shield',d:'Heroes take 60% less damage for 4 seconds.'}},
  hessa:{n:'Hessa',t:'the Huntress',ic:'bow',col:'#ff9a5a',say:'She never misses twice, because she never needs to.',bless:['marksman','beast'],ban:['assassin','plague'],syn:{n:'Pack Hunt',d:'Beasts attack 10% faster, and Marksmen crit 15% more often.'},pw:{k:'hunt',n:'The Hunt',ic:'paw',d:'Every Marksman and Beast attacks 60% faster for 5 seconds.'}},
  grakka:{n:'Grakka',t:'the Warmonger',ic:'swords',col:'#ff6a5a',say:'A god of drums and broken shields, and he is always hungry.',bless:['assassin','bruiser'],ban:['marksman','wildwood'],syn:{n:'Warpath',d:'Assassins and Bruisers attack 25% faster, and heal 5% of their health with every kill.'},pw:{k:'lust',n:'Bloodlust',ic:'fist',d:'Heroes heal 30% and deal 50% more damage for 6 seconds.'}},
};
const DKEYS=Object.keys(DEITIES);
const DY=()=>R&&DEITIES[R.deity]||null,isD=k=>!!R&&R.deity===k;
const blessed=t=>{const d=DY();return !!d&&d.bless.includes(t)};
const banned=k=>{const d=DY();return !!d&&HEROES[k].tr.some(t=>d.ban.includes(t))};
// the oracle at the gate offers a blessing at the start of a run
const ORACLE={
  gold:{n:'A purse of gold',d:'+15 gold.'},
  comp:{n:'An armourer\'s gift',d:'Two item components.'},
  potion:{n:'An apothecary\'s gift',d:'Two random potions.'},
  relic:{n:'A trinket',d:'A random silver relic.'},
  lvl:{n:'Veterans\' oath',d:'Start at level 3.'},
  stone:{n:'An old rune',d:'A ×3 rune stone.'},
  vet:{n:'A trained recruit',d:'Your starting hero is a veteran (+25% damage and health).'},
  risk:{n:'A blood price',d:'Lose 15 keep health. Gain a random gold relic.',risk:1},
  risk2:{n:'A heavy purse',d:'The keep starts with 20 less health. +30 gold.',risk:1},
};
// ---------- ascension: each level adds its rule to all the ones below it ----------
const ASC=['Monsters have 15% more health.','An extra elite monster every wave from wave 4.','Start runs with 3 less gold.','Monsters move 8% faster.','The keep has 20 less health.','Monsters hit your heroes 30% harder.','Bosses have 35% more health.','Interest is capped at 3 gold.','Monsters have another 15% more health.','Relic picks offer one fewer choice.'];
// heroes you unlock with gems; the others are in the shop from the start
const UNLOCK={duelist:60,frostmage:90,plague:90,warlord:140,necromancer:140};
// keep skins unlocked by achievements
const SKINS=[{id:'blue',n:'Azure Keep',sh:'keep'},{id:'red',n:'Crimson Keep',sh:'keep_red',ach:'act1'},{id:'green',n:'Verdant Keep',sh:'keep_green',ach:'act2'},{id:'yellow',n:'Golden Keep',sh:'keep_yellow',ach:'win'}];
// decorations: obstacles on the field and props along the far edge, per act. [sheet, cell, scale]
const OBS_SETS=[
  [['props2',3,1.12],['props2',0,.9],['props2',1,.95],['props',2,.95],['props2',13,.95],['props2',7,1.1]],
  [['props',0,1.25],['props',1,1.2],['props2',10,.85],['props2',7,1.15],['props',3,.75],['props2',8,.95]],
  [['props2',12,1.05],['props2',13,.95],['props2',11,.85],['props',4,.85],['props2',14,.8],['props',2,.95]],
];
OBS_SETS.push([['props3',0,1.05],['props3',1,1.1],['props3',2,.95],['props3',3,1],['props3',4,.95],['props3',5,1.2]],
  [['props3',6,1.3],['props3',7,1],['props3',8,1.05],['props3',9,1],['props3',10,1.05],['props3',11,1.05]],
  [['props3',12,1.1],['props3',13,.95],['props3',14,1.3],['props3',15,1],['props3',16,1.05],['props3',17,.95]]);
OBS_SETS.push([['props4',16,1.05],['props4',17,1.2],['props4',18,1],['props4',20,.9],['props4',21,1.15],['props4',22,1.2]]);
const EDGE_SETS=[[['props2',4,.8],['props2',5,.55],['props2',6,.6],['props2',0,.7],['props2',1,.75],['props2',7,.9]],[['props2',9,.6],['props2',10,.7],['props',5,.7],['props2',8,.7],['props2',7,.9]],[['props2',11,.7],['props2',12,.8],['props2',13,.8],['props2',14,.65]]];
EDGE_SETS.push([['props3',21,.7],['props3',22,.7],['props3',23,.7],['props3',5,.9],['props3',2,.7]],[['props3',6,.95],['props3',8,.85],['props3',10,.8],['props3',7,.7]],[['props3',18,.9],['props3',19,.8],['props3',20,.6],['props3',13,.7],['props3',14,.95]],[['props4',17,.9],['props4',19,.9],['props4',16,.7],['props4',23,.7],['props4',22,.85],['props4',18,.8]]);
// ---------- keep guardians: they man the keep, unlock through deeds, and level up with gems ----------
// cd = seconds between actions at level 1; p(l) = power multiplier per level
const GUARDS={
  archers:{n:'Keep Archers',ic:'➶',col:'#ffd27a',tr:['marksman'],cd:.75,un:{d:'Always available'},d:l=>`Loose arrows at monsters within 5 hexes of the keep. Count as one more Marksman.`},
  banner:{n:'Royal Standard',ic:'⚑',col:'#6fb6ff',tr:['kingdom','guardian'],cd:0,un:{gems:80,d:'80 gems'},d:l=>`Counts as one more Kingdom and one more Guardian hero. The keep has +${10*l} health.`},
  priestess:{n:'High Priestess',ic:'✚',col:'#7ddc6a',tr:['sorcerer'],cd:9,un:{ach:'act1',d:'Defeat the Necromancer'},d:l=>`Every few seconds heals every hero ${8+2*l}% and the keep ${l}. Once per wave, gets the first knocked-out hero back up. Counts as one more Sorcerer.`},
  trebuchet:{n:'Trebuchet',ic:'☄',col:'#d8a060',tr:[],cd:6,un:{kills:600,d:'Slay 600 monsters'},d:l=>`Hurls a boulder at the biggest group anywhere on the field, stunning them. Its range is the whole field.`},
  sentinel:{n:'Stone Sentinel',ic:'⛨',col:'#b8c2cc',tr:['guardian'],cd:1.2,un:{ach:'perfect',d:'Clear an act without a leak'},d:l=>`Stands at the gate. Monsters that reach the keep must smash it first, and it hits back. Rebuilt every wave. Counts as one more Guardian.`},
  oracle:{n:'Rune Oracle',ic:'ᚱ',col:'#9cc4ff',tr:[],cd:0,un:{ach:'rune9',d:'Hit a ×9 rune shot'},d:l=>`Every rune multiplies by 1 more${l>=3?', and you get a ×2 rune stone at the start of every act':''}.`},
  reaper:{n:'Pale Reaper',ic:'☠',col:'#c9a8ff',tr:['shadow'],cd:3,un:{kills:2500,d:'Slay 2500 monsters'},d:l=>`Strikes the most wounded monster anywhere on the field, and reaps non-bosses below ${10+2*l}% health. Counts as one more Shadow hero.`},
  dragon:{n:'Keep Dragon',ic:'♨',col:'#ff7a3a',tr:['wildwood'],cd:9,un:{boss:['dragon',2],d:'Defeat an Act III boss twice'},d:l=>`Breathes fire down the entire row of the monster closest to the keep. Counts as one more Wildwood hero.`},
  chrono:{n:'Chronomancer',ic:'⧗',col:'#5fe1ff',tr:[],cd:26,un:{elites:60,d:'Slay 60 elite champions'},d:l=>`Stops time for ${(2+.3*l).toFixed(1)}s: monsters freeze while your heroes keep fighting.`},
};
const GKEYS=Object.keys(GUARDS);
const GCOST=[0,40,90,160,260];// gems to reach level 2..5
