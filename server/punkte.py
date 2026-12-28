"""Punkteprogramm für wiriwiri.at/englisch.
Speichert Fantasienamen, Passwort (nur als scrypt-Wert), Punkte und Lesestand.
Hört nur auf 127.0.0.1; nginx leitet /englisch/api/ hierher."""
import hashlib, hmac, json, os, re, secrets, sqlite3, threading, time
from datetime import date, timedelta
from flask import Flask, g, jsonify, request

ORDNER = os.environ.get('PUNKTE_ORDNER', '/var/lib/wiripunkte')
DB = os.path.join(ORDNER, 'punkte.db')
MAX = 200_000
TIERE = 'Capybara Koala Otter Panda Flamingo Pinguin Biber Fuchs Igel Eule Delfin Hamster Tiger Zebra Giraffe Lama Dachs Robbe Papagei Waschbaer'.split()
WOERTER = ('schule fisch hund katze apfel birne sonne mond stern wolke regen schnee wald baum blume wiese berg fluss insel strand '
 'boot zug auto rad ball tor buch heft stift lampe tisch bett kissen decke fenster garten haus dach turm burg '
 'ritter drache krone schatz karte brief paket koffer tasche hut schal socke jacke hose schuh knopf perle kette ring uhr '
 'suppe brot butter honig milch kuchen torte keks nudel reis tomate gurke karotte salat pizza kirsche banane zitrone melone traube '
 'hase maus vogel ente gans huhn pferd esel ziege schaf kuh frosch biene ameise schnecke spinne wal hai robbe adler '
 'tiger zebra kamel affe elefant tanne rose tulpe klee pilz nuss samen feder stein sand muschel welle wind sturm blitz '
 'lied tanz musik trommel gitarre farbe pinsel bild papier schere kleber faden nadel eimer besen seife schwamm ente1 kamm spiegel '
 'winter sommer herbst montag freitag ferien reise zelt lager feuer kerze licht schatten traum nacht morgen abend himmel erde').split()
WOERTER = sorted({w for w in WOERTER if w.isalpha()})
SCHLUESSEL = re.compile(r'[a-z0-9-]{1,40}\Z'); SEITE = re.compile(r'[a-z0-9]{1,8}\Z')
app = Flask(__name__); app.config['MAX_CONTENT_LENGTH'] = MAX

def db():
    if 'db' not in g:
        g.db = sqlite3.connect(DB, timeout=10); g.db.execute('PRAGMA foreign_keys=ON')
    return g.db

@app.teardown_appcontext
def zu(_):
    d = g.pop('db', None)
    if d: d.close()

def anlegen():
    os.makedirs(ORDNER, exist_ok=True)
    c = sqlite3.connect(DB); c.execute('PRAGMA journal_mode=WAL')
    c.executescript('''CREATE TABLE IF NOT EXISTS kind(id INTEGER PRIMARY KEY,name TEXT NOT NULL,such TEXT NOT NULL UNIQUE,salz BLOB NOT NULL,pass BLOB NOT NULL,daten TEXT NOT NULL,zuletzt TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sitzung(marke TEXT PRIMARY KEY,kind INTEGER NOT NULL REFERENCES kind(id) ON DELETE CASCADE,seit INTEGER NOT NULL);'''); c.commit(); c.close()

UML = str.maketrans({'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss'})
def such(name): return re.sub(r'[^a-z0-9]', '', str(name).lower().translate(UML))
def wort(p): return '-'.join(re.findall(r'[a-z]+', str(p).lower().translate(UML)))
def streu(p, salz): return hashlib.scrypt(p.encode(), salt=salz, n=2**14, r=8, p=1)
def marke(t): return hashlib.sha256(t.encode()).hexdigest()

# Bremse gegen Durchprobieren, nur im Arbeitsspeicher
zaehler, schloss = {}, threading.Lock()
def bremse(k, grenze, sek, zaehlen=True):
    j = time.time()
    with schloss:
        if len(zaehler) > 20000: zaehler.clear()
        l = [t for t in zaehler.get(k, []) if j - t < sek]
        voll = len(l) >= grenze
        if zaehlen and not voll: l.append(j)
        zaehler[k] = l
        return voll
def ip(): return request.headers.get('X-Real-IP', request.remote_addr or '')
def fehler(s, t): return jsonify(fehler=t), s

def zahl(x): return x if type(x) is int else 0
def sauber(d):
    d = d if isinstance(d, dict) else {}
    p = d.get('punkte'); s = d.get('seiten')
    punkte = {k: min(zahl(v), 10) for k, v in (p.items() if isinstance(p, dict) else []) if SCHLUESSEL.match(k) and zahl(v) > 0}
    grenze = int(time.time() * 1000) + 60_000
    seiten = {}
    for k, v in (s.items() if isinstance(s, dict) else []):
        if SEITE.match(k) and isinstance(v, dict): seiten[k] = {**v, 't': min(max(zahl(v.get('t')), 0), grenze)}
    return {'punkte': punkte, 'seiten': seiten}
def dazu(a, b):
    p = dict(a['punkte']); s = dict(a['seiten'])
    for k, v in b['punkte'].items(): p[k] = max(v, p.get(k, 0))
    for k, v in b['seiten'].items():
        if k not in s or v['t'] > s[k].get('t', 0): s[k] = v
    return {'punkte': p, 'seiten': s}

def sitzung(kind):
    t = secrets.token_urlsafe(32); d = db()
    d.execute('INSERT INTO sitzung VALUES(?,?,?)', (marke(t), kind, int(time.time())))
    d.execute('DELETE FROM sitzung WHERE kind=? AND marke NOT IN (SELECT marke FROM sitzung WHERE kind=? ORDER BY seit DESC,rowid DESC LIMIT 10)', (kind, kind))
    return t
def ich():
    h = request.headers.get('Authorization', '')
    if not h.startswith('Bearer '): return None
    return db().execute('SELECT kind.id,name,daten FROM sitzung JOIN kind ON kind.id=kind WHERE marke=?', (marke(h[7:]),)).fetchone()

@app.after_request
def kopf(r):
    r.headers['Cache-Control'] = 'no-store'; r.headers['X-Content-Type-Options'] = 'nosniff'; return r

@app.get('/ok')
def ok(): return jsonify(ok=True)

@app.post('/neu')
def neu():
    if bremse('neu' + ip(), 20, 3600) or bremse('alle', 500, 86400): return fehler(429, 'zuviel')
    pw = '-'.join(secrets.SystemRandom().sample(WOERTER, 3)); salz = secrets.token_bytes(16); wert = streu(pw, salz)
    for i in range(60):
        name = f'{secrets.choice(TIERE)}_{10 + secrets.randbelow(90 if i < 20 else 9990)}'
        try: c = db().execute('INSERT INTO kind(name,such,salz,pass,daten,zuletzt) VALUES(?,?,?,?,?,?)', (name, such(name), salz, wert, '{"punkte":{},"seiten":{}}', date.today().isoformat()))
        except sqlite3.IntegrityError: continue
        t = sitzung(c.lastrowid); db().commit()
        return jsonify(name=name, passwort=pw, token=t)
    return fehler(503, 'voll')

@app.post('/anmelden')
def anmelden():
    j = request.get_json(silent=True); j = j if isinstance(j, dict) else {}
    n = such(j.get('name', ''))[:60]; p = wort(j.get('passwort', ''))[:100]
    if bremse('n' + n, 10, 900, False) or bremse('i' + ip(), 40, 900, False): return fehler(429, 'zuviel')
    k = db().execute('SELECT id,name,salz,pass,daten FROM kind WHERE such=?', (n,)).fetchone()
    wert = streu(p, k[2] if k else b'0' * 16)
    if not k or not hmac.compare_digest(wert, k[3]):
        bremse('n' + n, 10, 900); bremse('i' + ip(), 40, 900); return fehler(403, 'falsch')
    t = sitzung(k[0]); db().execute('UPDATE kind SET zuletzt=? WHERE id=?', (date.today().isoformat(), k[0])); db().commit()
    return jsonify(name=k[1], token=t, daten=json.loads(k[4]))

@app.get('/stand')
def stand():
    k = ich()
    return jsonify(name=k[1], daten=json.loads(k[2])) if k else fehler(401, 'abgemeldet')

@app.put('/stand')
def setzen():
    j = request.get_json(silent=True); d = db(); d.execute('BEGIN IMMEDIATE'); k = ich()
    if not k: return fehler(401, 'abgemeldet')
    neu = dazu(json.loads(k[2]), sauber(j.get('daten') if isinstance(j, dict) else None)); txt = json.dumps(neu, ensure_ascii=False, separators=(',', ':'))
    if len(txt) > MAX or len(neu['punkte']) > 6000 or len(neu['seiten']) > 100: return fehler(413, 'zugross')
    d.execute('UPDATE kind SET daten=?,zuletzt=? WHERE id=?', (txt, date.today().isoformat(), k[0])); d.commit()
    return jsonify(daten=neu)

@app.post('/abmelden')
def abmelden():
    db().execute('DELETE FROM sitzung WHERE marke=?', (marke(request.headers.get('Authorization', '')[7:]),)); db().commit()
    return jsonify(ok=True)

@app.post('/loeschen')
def loeschen():
    k = ich()
    if not k: return fehler(401, 'abgemeldet')
    db().execute('DELETE FROM kind WHERE id=?', (k[0],)); db().commit()
    return jsonify(ok=True)

def pflege():
    """täglich: nach 12 Monaten ohne Besuch löschen, Sicherung schreiben, 7 behalten"""
    c = sqlite3.connect(DB, timeout=10); c.execute('PRAGMA foreign_keys=ON')
    c.execute('DELETE FROM kind WHERE zuletzt<?', ((date.today() - timedelta(days=365)).isoformat(),)); c.commit()
    o = os.path.join(ORDNER, 'sicherung'); os.makedirs(o, exist_ok=True)
    z = sqlite3.connect(os.path.join(o, f'punkte-{date.today().isoformat()}.db'))
    with z: c.backup(z)
    z.close(); c.close()
    for f in sorted(os.listdir(o))[:-7]: os.remove(os.path.join(o, f))
def taeglich():
    while True:
        try: pflege()
        except Exception as e: print('Pflege:', type(e).__name__, flush=True)
        time.sleep(86400)

if __name__ == '__main__':
    anlegen(); threading.Thread(target=taeglich, daemon=True).start()
    app.run(host='127.0.0.1', port=int(os.environ.get('PUNKTE_PORT', '5020')), threaded=True)
