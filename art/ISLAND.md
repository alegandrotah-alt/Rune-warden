# The islands: what they are, how they're made, what went wrong once

Made on 31 December 2026, after the owner wrote: "The map looks extremely low quality." He was right. The board was drawn by the page as flat shapes with toy props on it, the act map was a row of hexagons on a blur, and the automatic quality could leave a phone at a third of its sharpness for a whole evening.

## What we decided
- **Every hex is a tile rendered in Blender, with its cliff hanging under it.** Tiles are laid from back to front, so whatever lies at the rim shows its cliff by itself and everything inside hides it. Land can be bought, break off or fall, and it always looks right.
- **One plate a hex.** The first tiles had many small slabs each and the board flickered before your eyes. Now the ground of a hex is one calm piece, and the *joints* say where you are: grass, roots, ice, lava, violet light.
- **The ground stays darker and calmer than whoever stands on it.** Heroes keep their outline, the road its pale stones, runes and gates their light.
- **Seven lands, told apart at once:** crypts (masonry, tombs, cold blue light), wildwood (moss and clover), ember (basalt over lava), bog (tussocks, glowing mushrooms), frost (paving under snow), dunes (cracked clay, layered rock), the Rift (black stone, violet cracks).
- **The sky is a sea of clouds seen from above,** painted by our own cloud renderer, one picture a land. The sun or moon is drawn by the game, because an omen hangs something else there.
- **An omen changes the whole sky:** its colours go over the clouds, and one huge thing rises out of them behind the island: a blood moon, a coin, a giant, the host of the fallen.
- **The act map is an archipelago.** Every room is a small isle of the act's land with what waits there standing on it. The boss lives on the big one, the omen hangs behind it, wherever that is on this phone (`MAPAT`). Only the lanes an act really has share the width. What lies behind you sinks into the mist, your best hero stands where you are, a ring of light lies on every isle you can go to.
- **Rooms are the same world:** a piece of the land under the same sky, with furniture of our own.

## How a picture becomes a tile
- Camera: from above at 38 degrees without perspective, so a height on the screen is .62 of a depth on the ground (`VY`). One hex is 224 px wide (`PPT`): sharp at three pixels a point on a normal phone, zoomed in a little.
- Two sets, because a phone can be held two ways: `P` upright (a flat side looks at you), `L` sideways (a corner does). They are rendered apart: the light has to come from the upper left in both.
- `tools/land/kit.py` is the toolbox (rock that is cut and weathered, grass, roots, crystals, turned things, formulas made into skins, shaders put together in code), `stuff.py` the materials and the light of each land, `tiles.py` the ground, `props.py` and `props2.py` the 42 things that stand about, `works.py` castle, gate, well, plinths, `marks.py` what stands on the act map and the furniture, `giant.py` and `ghost.py` two omens, `omens.py` the other sixteen (numbers only, no Blender), `sky.c` and `sky.py` the clouds, `pack.py` puts everything into `www/gfx/*.webp` and writes down where each piece lies (`src/assets/land.json`).
- `tools/land/all.sh` makes everything from nothing in about four hours on two cores, then `pack.py` lays it into the game's sheets. Only what is missing is made, so one thing can be done anew by deleting its picture. Blender runs without a window: `pip install bpy` in an environment of its own, with OpenEXR, scipy, scikit-image and pillow. Raw pictures are not in the repository, only what the game loads.
- Tiles: `g0`-`g5` ground, `h0 h1` high ground (a step of .12 hexes with two arrowheads in the stone), `m0 m1` mud, `t0 t1` thorns, `w0` water, `k0 k1` the paving under the castle, `u0`-`u3` rock that hangs under the middle, `i0`-`i2` whole little isles.
- Water has a pattern that fits onto itself on every hex, so a lake has no joints. The game lays only its surface again (`waterTop`) and moves it.

## In the game (`src/game/06a-land.js`)
- `buildIsland()` lays one picture of the whole island at exactly the sharpness of the screen, but never finer than the tiles are (`isleK`); `buildSky()` the sky; both together are one copy a frame. While the view moves the picture is only pushed about and is laid again once the fingers rest.
- `cutOut()` for pictures painted once (map, rooms, cards), `putP()` for what is drawn every frame.
- Land that rises or falls is a tile of its own (`loneTile`), and what stands in front of it hides it.
- Mist and the shadows of clouds (`softly`) are gathered in a small picture and stretched over the board eleven times a second, never more often than every fifth picture (a phone that is slow anyway did it for each); in between they are part of the still picture. Stretching anything over the whole screen in every frame costs as much as all heroes together.
- Whoever stands on the land throws a shadow away from the sun the land was rendered under (`castShadow`): the figure's own picture of a moment ago, dark, soft, laid on its side. It ends where the land does (`castRoom` feels along it), so that none lies on the open sky. Plinths come first, then all shadows, then the figures.
- The numbers on runes, portals and gates (`SIGNS`, `drawSign`) are drawn among whoever stands about, from back to front: what stands behind a rune never covers its number, and a tree in front of it doesn't either.
- Water that goes over the edge gets thinner until nothing is left of it (`falling()`: one small picture of streaks for all falls), and it ends exactly at the land in front of it.
- Under the act map stands what its signs mean: the rock of the lowest isles fades out before it gets there.
- Heroes too big for their cell (an axe, a hood) fade at that edge (`HCUT` in `00-core.js`) instead of being cut with a ruler: with the sharper picture it showed.
- Time for one picture in this container (no graphics chip, both at two pixels a point, upright): the board 7.5 ms in build 52 and 9.5 now, a busy fight 11.8 and 13.9; sideways 6.3 and 8.0, 9.5 and 10.3. What the processor does by itself (without painting) is the same. The check's busy wave, slowed four times, with the sharpness fixed: 82 ms and 78 sideways, 91 and 106 upright. (Its own number on `Auto` can't be compared: build 52 went blurry in the middle of it.)
- If a picture is missing the board is plain but still shows everything (`plainGround`). `browser-check.js` plays that too.

## Sharpness (`pace()` in `src/game/00-core.js`)
- Until build 52: one stretch of slow pictures, even while loading, and the board fell to one pixel a point without effects until the app was closed.
- Now it looks at 90 pictures in a row while the board is drawn and nothing loads, and goes by the middle one. Too slow: 3, 2.5, 2, 1.5 pixels a point. If two steps gain nothing, the phone simply shows no more (a battery saver holds it at 30) and everything goes back to sharp. Effects go last. After a while of smooth pictures it tries one step up. What it found is kept (`SET.ql`).

## What went wrong once
- The same noise in every tile: a pattern across the whole board. `shift(q)` lets every tile look at another spot of it.
- Rim light that throws shadows made a second shadow under everything. It throws none now.
- Things that glow were far too bright next to ground lit by a sun: lava at a quarter of the first try.
- The round skull on a pole that stood for an elite looked like somebody's head with a bloody face as soon as it was small. It's a beast's skull now, long and horned, with embers in its sockets.
- A hooded statue looked like a cartoon ghost, a horned idol like something people pray to, an altar with cup and candles like a church, ghosts with pointed heads like something much worse, a helmet with a ridge and a brow like a cross. All gone: a small house for the dead, a golden serpent, a slab with cold fire, warriors with spear and axe (no swords there: a hilt is a cross). The rune on the rack was a letter from a real alphabet and is now a stone with a light in it; the thief's moon had a star in its crescent.
- Adding light to a coloured sky turns its colour: a moon over the bog had a lilac ring. `screen` keeps it.
- Water at the rim falls behind the land in front of it. Drawn over it, it looked like a curtain on the grass.
- A shadow painted as a wedge from the bank to the middle of the hex shows its sides. Wide soft strokes along the bank don't.
