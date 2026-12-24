#!/bin/bash
# Party Box auf dem Server einrichten (Ubuntu). Kann gefahrlos mehrfach laufen.
#   sudo bash setup.sh meine-domain.de              -> einrichten, Familien-Link anzeigen
#   sudo bash setup.sh meine-domain.de neuer-code   -> neuer Familien-Link, der alte gilt sofort nicht mehr
# Fasst das Dashboard nicht an und bricht ab, bevor etwas kollidieren könnte. Bei Tailscale kommt nur Port 8443 dazu (Verwaltung der Party Box).
set -euo pipefail
REPO=https://github.com/xHyperSUSHI/Party-Box.git
HOME_DIR=/srv/partybox; APP=$HOME_DIR/app; CF=/etc/caddy/Caddyfile; CODE_F=/etc/partybox/familien-code
say(){ echo; echo "== $*"; }
stop(){ echo; echo "ABGEBROCHEN: $*" >&2; exit 1; }
DOMAIN=${1:-}
[ "$(id -u)" = 0 ] || stop "Bitte mit sudo starten."
[[ "$DOMAIN" =~ ^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$ ]] || stop "Domain fehlt oder ist ungültig, z. B.: sudo bash setup.sh meine-domain.de"

[ -z "${2:-}" ] || [ "$2" = neuer-code ] || stop "Unbekannter Zusatz: $2 (möglich ist nur: neuer-code)"

say "1/6 Prüfen (noch keine Änderung)"
IP=$(ip -4 route get 1.1.1.1 | grep -oP 'src \K\S+')
[[ "$IP" =~ ^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.|100\.(6[4-9]|[7-9][0-9]|1[01][0-9]|12[0-7])\.) ]] && stop "Keine öffentliche Adresse gefunden (nur $IP)."
DNS=$(getent ahostsv4 "$DOMAIN" | awk '{print $1}' | sort -u || true)
[ "$DNS" = "$IP" ] || stop "$DOMAIN zeigt noch nicht (nur) auf diesen Server. Domain: ${DNS:-nichts}, Server: $IP"
[ -z "$(getent ahostsv6 "$DOMAIN" | awk '$1 !~ /^::ffff:/{print $1}' || true)" ] || stop "$DOMAIN hat einen IPv6-Eintrag (AAAA). Bitte löschen, sonst landen manche Handys woanders."
# Belegt etwas anderes als Caddy Port 80/443 auf allen Adressen oder auf der öffentlichen?
BUSY=$(ss -Hltnp '( sport = :80 or sport = :443 )' | grep -v '"caddy"' | awk '{print $4}' | grep -E "^(0\.0\.0\.0|\*|\[::\]|${IP//./\\.}):" || true)
[ -z "$BUSY" ] || stop "Port schon belegt: $BUSY"
if [ -s $CF ] && ! grep -q '^# Party Box' $CF && command -v caddy >/dev/null; then stop "Caddy ist schon für etwas anderes eingerichtet ($CF)."; fi
dash(){ systemctl is-active dashboard 2>/dev/null || true; }
DASH=$(dash); LISTEN=$(ss -Hltn 'sport = :8080' | awk '{print $4}' | sort)
echo "Domain, Adresse und Ports passen. Dashboard: $DASH"

say "2/6 Programme installieren"
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get install -yq curl gnupg git nodejs node-ws
if ! command -v caddy >/dev/null; then
  curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt -o /etc/apt/sources.list.d/caddy-stable.list
  chmod a+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -q
  systemctl mask --runtime caddy   # erst starten, wenn unsere Einstellungen stehen
  apt-get install -yq caddy
  systemctl unmask --runtime caddy
fi

say "3/6 Eigenen Benutzer ohne Admin-Rechte anlegen"
id partybox >/dev/null 2>&1 || adduser --system --group --home $HOME_DIR --shell /usr/sbin/nologin partybox
install -d -o partybox -g partybox -m 755 $HOME_DIR

say "4/6 Spiel holen"
[ -d $APP/.git ] || runuser -u partybox -- git clone --quiet --depth 1 --branch main $REPO $APP
runuser -u partybox -- git -C $APP fetch --quiet --depth 1 origin main
runuser -u partybox -- git -C $APP reset --quiet --hard origin/main

say "5/6 Dienste einrichten"
install -m 644 $APP/server/partybox-{relay,konten,verwaltung,update,sicherung}.service $APP/server/partybox-{update,sicherung}.timer /etc/systemd/system/
# Was root ausführt, liegt außerhalb des Spielordners: Den darf der Benutzer partybox ändern
install -d -m 755 /usr/local/lib/partybox
install -m 755 $APP/server/sicherung.sh /usr/local/lib/partybox/sicherung.sh
install -m 755 $APP/server/konto.sh /usr/local/sbin/partybox-konto
mkdir -p /etc/systemd/system/caddy.service.d
printf '[Service]\nRestart=on-failure\nRestartSec=5\n' > /etc/systemd/system/caddy.service.d/partybox.conf
# Geheimer Code des Familien-Links: liegt nur hier auf dem Server
install -d -m 700 /etc/partybox
CODE=$(cat $CODE_F 2>/dev/null || true)
if [ "${2:-}" = neuer-code ] || ! [[ "$CODE" =~ ^[A-HJ-NP-Z2-9]{8}$ ]]; then
  CODE=$(head -c 4096 /dev/urandom | LC_ALL=C tr -dc 'A-HJ-NP-Z2-9' | cut -c1-8)
  (umask 077; echo "$CODE" > $CODE_F)
fi
install -m 640 -o root -g caddy /dev/null $CF.neu
sed -e "s/__DOMAIN__/$DOMAIN/" -e "s/__IP__/$IP/" -e "s/__CODE__/$CODE/g" $APP/server/Caddyfile > $CF.neu
caddy validate --adapter caddyfile --config $CF.neu >/dev/null 2>&1 || stop "Caddy-Einstellungen sind fehlerhaft."
mv $CF.neu $CF
# Verwaltung: Nur wem dieser Server bei Tailscale gehört, darf hinein. Der Anmeldename steht nur hier auf dem Server
WEM=""
if command -v tailscale >/dev/null; then
  WEM=$(tailscale status --json 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const j=JSON.parse(s),l=j.Self.Tags&&j.Self.Tags.length?"":j.User[j.Self.UserID].LoginName;if(/^[\w.+@-]{3,100}$/.test(l))console.log(l)}catch(e){}})' || true)
fi
(umask 077; echo "VERWALTUNG_WER=$WEM" > /etc/partybox/verwaltung.env)
systemctl daemon-reload
systemctl enable --quiet partybox-relay partybox-konten partybox-verwaltung partybox-update.timer partybox-sicherung.timer caddy
systemctl restart partybox-relay partybox-konten partybox-verwaltung partybox-update.timer partybox-sicherung.timer caddy

say "6/6 Ergebnis"
sleep 4
systemctl is-active --quiet partybox-relay || stop "Verbindungsdienst läuft nicht: journalctl -u partybox-relay -n 20"
systemctl is-active --quiet caddy || stop "Webserver läuft nicht: journalctl -u caddy -n 20"
curl -fsS --unix-socket /run/partybox/relay.sock http://x/ws/health >/dev/null || stop "Verbindungsdienst antwortet nicht."
curl -fsS --unix-socket /run/partybox-konten/verwaltung.sock http://x/gesund >/dev/null || stop "Account-Dienst antwortet nicht: journalctl -u partybox-konten -n 20"
systemctl start partybox-sicherung || stop "Sicherung der Accounts klappt nicht: journalctl -u partybox-sicherung -n 20"
[ "$(dash)" = "$DASH" ] && [ "$(ss -Hltn 'sport = :8080' | awk '{print $4}' | sort)" = "$LISTEN" ] || stop "Beim Dashboard hat sich etwas geändert, bitte melden."
echo "Spiel eingerichtet. Dashboard unverändert: $DASH"
echo "Familien-Link (nur an Bekannte schicken): https://$DOMAIN/f/$CODE"
echo "Gemeldete Fragen (geheim, nur für dich):  https://$DOMAIN/f/$CODE#liste=$(cat /var/lib/partybox/listen-schluessel)"
# Verwaltung über Tailscale freigeben (eigener Port, der Eintrag des Dashboards auf 443 bleibt, wie er ist)
rest(){ tailscale serve status --json 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s||"{}")||{};for(const k of ["TCP","Web","AllowFunnel"])for(const p in j[k]||{})if(p==="8443"||p.endsWith(":8443"))delete j[k][p];for(const k in j)if(!j[k]||!Object.keys(j[k]).length)delete j[k];console.log(JSON.stringify(j))})'; }
verwaltung(){
  [ -n "$WEM" ] || { echo "Verwaltung: nicht freigegeben (Tailscale fehlt oder der Server gehört dort keiner Person)."; return; }
  curl -fsS --unix-socket /run/partybox-verwaltung/seite.sock http://x/gesund >/dev/null || { echo "Verwaltung läuft nicht: journalctl -u partybox-verwaltung -n 20"; return; }
  local vor nach name err; vor=$(rest)
  if tailscale serve status --json 2>/dev/null | grep -q ':8443"' && ! tailscale serve status --json | grep -q partybox-verwaltung; then echo "Verwaltung: Port 8443 ist bei Tailscale schon belegt, bitte melden."; return; fi
  err=$(timeout 60 tailscale serve --bg --https=8443 unix:/run/partybox-verwaltung/seite.sock 2>&1 </dev/null) || { echo "Verwaltung: Tailscale lehnt ab (nötig ist Version 1.94 oder neuer, hier: $(tailscale version | head -1)):"; echo "$err"; return; }
  nach=$(rest)
  [ "$vor" = "$nach" ] || echo "ACHTUNG: Bei Tailscale hat sich mehr geändert als Port 8443, bitte melden."
  name=$(tailscale status --json | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).Self.DNSName.replace(/\.$/,"")))')
  echo "Verwaltung (nur für dich, nur mit Tailscale): https://$name:8443"
}
verwaltung || echo "Verwaltung: Freigabe hat nicht geklappt, bitte melden. Das Spiel ist davon nicht betroffen."
echo "Ohne diesen Link sieht man nur die Seite „Privates Spiel“. (Das Zertifikat braucht beim ersten Mal bis zu einer Minute.)"
