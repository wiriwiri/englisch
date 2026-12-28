#!/bin/bash
# Richtet das Punkteprogramm ein. Als root aufrufen: bash einrichten.sh
# Fügt nur Neues hinzu; an der nginx-Datei von wiriwiri.at kommt ein Block dazu (mit Sicherung und Prüfung).
set -eu
HIER="$(cd "$(dirname "$0")" && pwd)"; PORT=5020; Z="$(date +%Y%m%d-%H%M%S)"
if ! systemctl is-active -q wiripunkte && ss -ltnH "sport = :$PORT" | grep -q .; then echo "ABBRUCH: Port $PORT ist schon belegt."; exit 1; fi
SEITE="$(grep -RlE 'root /var/www/wiriwiri;' /etc/nginx/sites-enabled | head -1 || true)"
[ -n "$SEITE" ] || { echo "ABBRUCH: nginx-Datei von wiriwiri.at nicht gefunden."; exit 1; }
SEITE="$(readlink -f "$SEITE")"
id wiripunkte >/dev/null 2>&1 || useradd --system --no-create-home --home-dir /var/lib/wiripunkte --shell /usr/sbin/nologin wiripunkte
install -d -m 755 /opt/wiripunkte
install -m 644 "$HIER/punkte.py" /opt/wiripunkte/punkte.py
cat > /etc/systemd/system/wiripunkte.service <<DIENST
[Unit]
Description=wiriwiri Punkte
After=network.target

[Service]
User=wiripunkte
Group=wiripunkte
WorkingDirectory=/opt/wiripunkte
Environment=PUNKTE_PORT=$PORT PYTHONDONTWRITEBYTECODE=1
ExecStart=/usr/bin/python3 /opt/wiripunkte/punkte.py
StateDirectory=wiripunkte
StateDirectoryMode=0700
Restart=always
RestartSec=5
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
InaccessiblePaths=/var/www
MemoryMax=300M
StandardOutput=null
StandardError=null

[Install]
WantedBy=multi-user.target
DIENST
systemctl daemon-reload; systemctl enable -q wiripunkte; systemctl restart wiripunkte
for i in 1 2 3 4 5 6 7 8 9 10; do sleep 1; curl -fs -m 2 "http://127.0.0.1:$PORT/ok" >/dev/null && break; done
curl -fs -m 2 "http://127.0.0.1:$PORT/ok" >/dev/null || { echo "ABBRUCH: Das Punkteprogramm startet nicht. An nginx wurde nichts geändert."; exit 1; }
if ! grep -q 'location /englisch/api/' "$SEITE"; then
  mkdir -p -m 700 /root/sicherung_nginx; cp -a "$SEITE" "/root/sicherung_nginx/wiriwiri-$Z"
  python3 - "$SEITE" "$PORT" <<'PY'
import sys
f,port=sys.argv[1:];s=open(f).read();a='root /var/www/wiriwiri;';assert s.count(a)==1
s=s.replace(a,a+f'''

    location /englisch/api/ {{
        proxy_pass http://127.0.0.1:{port}/;
        proxy_set_header X-Real-IP $remote_addr;
        client_max_body_size 256k;
        access_log off;
    }}''');open(f,'w').write(s)
PY
  if nginx -t -q 2>/dev/null; then systemctl reload nginx; else cp -a "/root/sicherung_nginx/wiriwiri-$Z" "$SEITE"; echo "ABBRUCH: nginx-Prüfung fehlgeschlagen, alter Stand ist zurück."; exit 1; fi
fi
sleep 1; echo "== ERGEBNIS"
echo "Dienst: $(systemctl is-active wiripunkte), Benutzer: $(ps -o user= -p "$(systemctl show -p MainPID --value wiripunkte)")"
echo "Von außen: $(curl -s -m 8 https://wiriwiri.at/englisch/api/ok)"
echo "Alte Seiten: das-dass $(curl -s -m 8 -o /dev/null -w '%{http_code}' https://wiriwiri.at/das-dass/schule/), Startseite $(curl -s -m 8 -o /dev/null -w '%{http_code}' https://wiriwiri.at/)"
