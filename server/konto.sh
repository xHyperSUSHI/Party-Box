#!/bin/bash
# Party Box: Accounts verwalten (auf dem Server; setup.sh legt es als partybox-konto ab).
#   sudo partybox-konto passwort Ben   -> neues Passwort für Ben, meldet Ben auf allen Geräten ab
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Bitte mit sudo starten."; exit 1; }
[ "${1:-}" = passwort ] && [ -n "${2:-}" ] || { echo "So geht es: sudo partybox-konto passwort NAME"; exit 1; }
curl -sS -G -X POST --unix-socket /run/partybox-konten/verwaltung.sock --data-urlencode "name=$2" http://x/passwort
