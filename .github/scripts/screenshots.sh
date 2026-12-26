#!/usr/bin/env bash
# Uses the app with live data from randomuser.me and takes screenshots.
source "$(dirname "$0")/lib.sh"

launch
wait_for "Contacts"
wait_for 'text="20"'
sleep 5 # the photos
shot contacts "Search by name or place"

# Scrolling to the end loads the next pages.
for _ in $(seq 8); do
  adb shell input swipe 540 1900 540 500 150
  sleep 1
done
sleep 3
if ui | grep -qF 'text="20"'; then
  echo "No second page" >&2
  exit 1
fi

tap "Search"
adb shell input text "united"
adb shell input keyevent KEYCODE_ESCAPE # closes the keyboard
sleep 4
shot search " of "
if ui | grep -qE 'content-desc="[^"]+, (Turkey|France|Germany|Spain|Brazil)"'; then
  echo "The search shows people from other places" >&2
  exit 1
fi

adb shell am force-stop "$PKG"
adb shell cmd uimode night yes
sleep 2
launch
wait_for 'text="20"'
sleep 5
shot dark "Search by name or place"
