#!/bin/bash
# Party Box: Accounts sichern (jede Nacht über partybox-sicherung.timer), 14 Tage aufheben.
# Zurückspielen (als root):  systemctl stop partybox-konten
#   tar -xzf /var/lib/partybox-sicherung/konten-JJJJ-MM-TT.tar.gz -C /var/lib/partybox-konten && systemctl start partybox-konten
set -euo pipefail
VON=${KONTEN_DIR:-/var/lib/partybox-konten} NACH=${STATE_DIRECTORY:-/var/lib/partybox-sicherung}
umask 077
F=$NACH/konten-$(date +%F).tar.gz
# --ignore-failed-read: ein Account, der genau jetzt neu geschrieben oder gelöscht wird, darf die Sicherung nicht abbrechen (tar meldet das mit 1)
tar -czf "$F.neu" -C "$VON" --exclude='*.neu' --ignore-failed-read k || [ $? = 1 ]
gzip -t "$F.neu"
mv "$F.neu" "$F"
find "$NACH" -maxdepth 1 -name 'konten-*.tar.gz' -mtime +13 -delete
