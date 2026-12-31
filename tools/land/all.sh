#!/bin/sh
# Everything the islands are made of, from nothing: about four hours on two cores. What is there already is kept (new=1), so it can be stopped and
# started again. Run it in Blender's Python environment (kit.py says how to make one). omens.py wants opencv instead of Blender: PY2 is a Python that has it.
#   tools/land/all.sh [/tmp/land]      and afterwards      python tools/land/pack.py [/tmp/land]
cd "$(dirname "$0")"; D=${1:-/tmp/land}; PY2=${PY2:-python3}; LANDS="crypt bog wood frost ember dunes rift"; mkdir -p $D/final $D/props $D/works $D/marks $D/omens
say() { echo "$1 $(date +%H:%M)"; }
# the ground, both ways a phone is held, and the small whole isles
for o in P L; do for b in $LANDS; do
  python tiles.py $b $o new=1 spp=12 out=$D/final > $D/final/$b$o.log 2>&1 || say "$b $o failed:"
  [ $o = P ] && python tiles.py $b P new=1 spp=12 out=$D/final only=i0,i1,i2 >> $D/final/$b$o.log 2>&1
  say "$b $o"
done; done
# what stands on it
for b in $LANDS; do python props.py $b new=1 spp=20 out=$D/props > $D/props/$b.log 2>&1; say "props $b"; done
python works.py new=1 spp=20 out=$D/works > $D/works/log 2>&1; say works
python marks.py new=1 spp=20 out=$D/marks > $D/marks/log 2>&1; say marks
# the sky: a sea of cloud a land, and what rises out of it while an omen rules (the ghosts are laid into a picture of omens.py)
gcc -O3 -march=native -ffast-math -o $D/sky sky.c -lm -lpthread && SKYBIN=$D/sky $PY2 sky.py 1600 ../../www/gfx > $D/skies.log 2>&1; say skies
python giant.py out=$D/omens > $D/omens/log 2>&1; python ghost.py out=$D/omens >> $D/omens/log 2>&1; $PY2 omens.py out=$D/omens >> $D/omens/log 2>&1; say omens
