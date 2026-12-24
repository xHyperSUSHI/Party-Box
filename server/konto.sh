#!/bin/bash
# Party Box: Accounts verwalten (auf dem Server; setup.sh legt es als partybox-konto ab).
set -euo pipefail
hilfe(){
  echo "So geht es:"
  echo "  sudo partybox-konto liste                          alle Accounts anzeigen"
  echo "  sudo partybox-konto sperren NAME                   überall abmelden und nicht mehr anmelden lassen"
  echo "  sudo partybox-konto entsperren NAME                wieder erlauben"
  echo "  sudo partybox-konto loeschen NAME                  endgültig löschen (fragt nach)"
  echo "  sudo partybox-konto passwort NAME                  neues Passwort, meldet überall ab"
  echo "  sudo partybox-konto passwort NAME ohne-passkeys    wie oben, entfernt auch alle Passkeys"
  exit 1
}
[ "$(id -u)" = 0 ] || { echo "Bitte mit sudo starten."; exit 1; }
SOCK=${KONTEN_ADMIN:-/run/partybox-konten/verwaltung.sock}
ruf(){ local w=$1; shift; curl -sS -G --unix-socket "$SOCK" "$@" "http://x/$w"; }
W=${1:-} N=${2:-} Z=${3:-}
[ "$W" = liste ] && [ $# = 1 ] && { ruf liste; exit; }
[ -n "$N" ] && [ $# -le 3 ] || hilfe
case "$W:$Z" in
  sperren:|entsperren:) ruf "$W" -X POST --data-urlencode "name=$N" ;;
  loeschen:)
    read -r -p "$N wirklich löschen? Zum Bestätigen den Namen nochmal eintippen: " J || true
    [ "$J" = "$N" ] || { echo "Nichts gelöscht."; exit 1; }
    ruf loeschen -X POST --data-urlencode "name=$N" ;;
  passwort:) ruf passwort -X POST --data-urlencode "name=$N" ;;
  passwort:ohne-passkeys) ruf passwort -X POST --data-urlencode "name=$N" --data-urlencode passkeys=weg ;;
  *) hilfe ;;
esac
