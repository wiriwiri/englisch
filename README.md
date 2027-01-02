# wiriwiri.at/englisch

Englische Geschichten und Training mit Xenia, Wiriwiri und Capybara.

- `inhalt/`: Texte der Geschichten und Sätze der Trainings
- `inhalt/test.txt`: Sätze für den Test
- `build.py`: baut daraus die Seiten (`python3 build.py`)
- `public/`: die fertigen Seiten. Der Server holt sie alle 5 Minuten von selbst.
- `server/`: das Punkteprogramm. Es wird **nicht** automatisch aktualisiert, sondern mit
  `bash /srv/wiriwiri-englisch/repo/server/einrichten.sh` am Server eingespielt.

Keine Passwörter und keine Daten von Kindern in dieses Verzeichnis legen, es ist öffentlich.
