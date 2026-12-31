#!/bin/sh
# every tile of every land, both ways a phone is held: about two hours and a half on two cores. what is there already is kept (new=1)
#   tools/land/all.sh /tmp/land/final 12 [P|L] [biomes...]
cd "$(dirname "$0")"; OUT=${1:-/tmp/land/final}; SPP=${2:-12}; HOW=${3:-P L}; shift 3 2>/dev/null
for o in $HOW; do for b in ${@:-crypt bog wood frost ember dunes rift}; do
  nice -n 10 python tiles.py $b $o new=1 spp=$SPP out=$OUT > $OUT/$b$o.log 2>&1 || echo "$b $o failed"
  [ $o = P ] && nice -n 10 python tiles.py $b P new=1 spp=$SPP out=$OUT only=i0,i1,i2 >> $OUT/$b$o.log 2>&1
  echo "$b $o $(date +%H:%M)"
done; done
