#!/usr/bin/env bash
# Can the new app go over the one that is out there? Same name, same key, a higher number: otherwise players would have to remove the old one and lose their game.
# usage: tools/ci_same_app.sh new.apk [old.apk]
set -euo pipefail
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
# the wording around these lines differs from one version of the tools to the next
certs(){ "$BT/apksigner" verify --print-certs "$1" 2>&1; }
cert(){ certs "$1" | grep -oE 'certificate SHA-256 digest: *[0-9a-fA-F]{64}' | head -1 | grep -oE '[0-9a-fA-F]{64}' || true; }
who(){ certs "$1" | grep -E 'certificate DN:' | head -1 | sed -E 's/^.*certificate DN: *//' || true; }
badge(){ "$BT/aapt2" dump badging "$1" | sed -nE "s/^package: name='([^']+)' versionCode='([0-9]+)'.*/\1 \2/p"; }
read -r np nv <<< "$(badge "$1")"; nc=$(cert "$1"); echo "new: $np, number $nv, key ${nc:0:16} ($(who "$1"))"
[ -n "$nc" ] || { certs "$1" | head -20; echo "::error::The new app isn't signed."; exit 1; }
if who "$1" | grep -qi "android debug"; then echo "::error::This is a debug key. It is different on every machine, so no update would ever fit."; exit 1; fi
[ -n "${2:-}" ] && [ -f "${2:-}" ] || { echo "Nothing released yet, so nothing to compare with."; exit 0; }
read -r op ov <<< "$(badge "$2")"; oc=$(cert "$2"); echo "old: $op, number $ov, key ${oc:0:16} ($(who "$2"))"
[ "$np" = "$op" ] || { echo "::error::Another app name: $op became $np."; exit 1; }
[ "$nc" = "$oc" ] || { echo "::error::Another key than the released app has. Players would lose their progress, so this one isn't released."; exit 1; }
[ "$nv" -gt "$ov" ] || { echo "::error::The number doesn't rise ($ov, now $nv). Android refuses that."; exit 1; }
echo "The new app goes over the old one."
