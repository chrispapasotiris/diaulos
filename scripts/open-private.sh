#!/usr/bin/env bash
# Ανοίγει το Δίαυλο σε ανώνυμη/ιδιωτική καρτέλα
FILE="$(cd "$(dirname "$0")/.." && pwd)/ui/index.html"

if [[ "$OSTYPE" == "linux-gnu"* ]]; then
  if command -v firefox &>/dev/null; then
    firefox --private-window "file://$FILE" &
  elif command -v google-chrome &>/dev/null; then
    google-chrome --incognito "file://$FILE" &
  elif command -v chromium &>/dev/null; then
    chromium --incognito "file://$FILE" &
  elif command -v brave-browser &>/dev/null; then
    brave-browser --incognito "file://$FILE" &
  else
    xdg-open "file://$FILE"
    echo "Δεν βρέθηκε γνωστός περιηγητής, άνοιξε σε κανονική καρτέλα"
  fi
elif [[ "$OSTYPE" == "darwin"* ]]; then
  if [ -d "/Applications/Firefox.app" ]; then
    open -a "Firefox" --args --private-window "file://$FILE"
  elif [ -d "/Applications/Google Chrome.app" ]; then
    open -a "Google Chrome" --args --incognito "file://$FILE"
  elif [ -d "/Applications/Safari.app" ]; then
    echo "Safari δεν υποστηρίζει άνοιγμα σε ιδιωτική καρτέλα από command line"
    open "file://$FILE"
  else
    open "file://$FILE"
  fi
elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
  start firefox -private-window "file:///$FILE"
fi
