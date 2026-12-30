#!/usr/bin/env bash
# On an Android device or emulator with root: installs the app that is out there, starts it, puts the new one over it, and looks whether the new one starts and keeps a game with Android itself.
# Then it empties the page's own storage and looks whether the same game comes back from Android's copy.
# usage: tools/update_test.sh old.apk new.apk [folder for pictures]
set -uo pipefail
PKG=com.runewarden.game; DATA=/data/data/$PKG; KEPT=$DATA/shared_prefs/keep.xml; OUT="${3:-update-test}"; WAIT="${WAIT:-90}"; mkdir -p "$OUT"
ADB="${ADB:-adb}"; $ADB root >/dev/null 2>&1; sleep 3; $ADB wait-for-device
born(){ $ADB shell cat $KEPT 2>/dev/null | tr -d '\r' | sed -nE 's/.*born&quot;:([0-9]+).*/\1/p' | head -1; }
start(){ timeout 60 $ADB shell am start -W -n $PKG/.MainActivity >/dev/null; }
until_(){ for _ in $(seq "$WAIT"); do if eval "$1"; then return 0; fi; sleep 2; done; return 1; }
pic(){ $ADB exec-out screencap -p > "$OUT/$1.png" 2>/dev/null || true; }
# an emulator that has died keeps every command waiting for ever: say so and stop, there is a second try
alive(){ timeout 30 $ADB shell true >/dev/null 2>&1 || { echo "::warning::The emulator is gone after: $1"; exit 1; }; }
die(){ pic failed; $ADB logcat -d 2>/dev/null | tail -400 > "$OUT/log.txt"; echo "::error::$1"; exit 1; }
# in how many places the page's storage holds something (a number, never the exit code: cat complains when there is no .ldb yet, and pipefail hands that on)
page(){ $ADB shell "cat '$DATA/app_webview/Default/Local Storage/leveldb/'*.log '$DATA/app_webview/Default/Local Storage/leveldb/'*.ldb 2>/dev/null" | tr -d '\0' | grep -ac "${1:-runewarden-meta}"; }
$ADB uninstall $PKG >/dev/null 2>&1
timeout 240 $ADB install -r "$1" || die "The old app can't be installed."
start; sleep 45; alive "starting the old app"; pic 1-old-app; a=$(page); echo "old app: its page holds the game in $a places"
$ADB shell am force-stop $PKG; sleep 2
timeout 240 $ADB install -r "$2" || die "The new app can't go over the old one."
b=$(page); echo "after the update: $b places"; if [ "$a" -gt 0 ] && [ "$b" -eq 0 ]; then die "Installing the new app threw the page's storage away."; fi
start; sleep 10; until_ '[ -n "$(born)" ]' || die "The new app kept no game with Android."
alive "starting the new app"; sleep 8; one=$(born); pic 2-new-app; echo "new app: game $one"
$ADB shell am force-stop $PKG; $ADB shell rm -rf $DATA/app_webview; start; sleep 25; until_ '[ -n "$(born)" ]' || die "Nothing came back."
two=$(born); pic 3-page-emptied; echo "after the page lost everything: game $two"
[ "$one" = "$two" ] || die "A new game went over the one Android kept."
until_ '[ "$(page "born.:$one")" -gt 0 ]' || die "Android's copy didn't bring the game back."
echo "and the page goes on with it"
$ADB logcat -d 2>/dev/null | grep -iE "fatal|AndroidRuntime" | tail -20 > "$OUT/crashes.txt"
if grep -q "$PKG" "$OUT/crashes.txt"; then die "The app crashed."; fi
echo "Progress survives the update, and an emptied page too."
