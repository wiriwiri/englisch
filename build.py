#!/usr/bin/env python3
"""Baut die Seiten in public/ aus den Texten in inhalt/.  Aufruf: python3 build.py

Textformat der Geschichten (inhalt/capybara-*.txt):
  # Titel            cover bild           == Teil
  [bild bild]        beginnt eine Seite, ---  trennt Seiten
  {has to|he}        Lücke: richtige Form | Hinweis (he → has to)
  @Text              Brief oder Zettel
  {must not|×don't have to}  Lücke: richtige Form | × falsche Form (für alles außer have/has)
  {because|+}        Lücke für ein Bindewort; zur Auswahl steht die Zeile „woerter“ der Seite
  woerter because, so, but   Bindewörter zur Auswahl, steht in der Seite nach [bild]
  {went|?go}         Verb zum Eintippen: richtige Form | Grundform (Formen stehen in teile.js, VERB)
  aufwaermen go-went, …  Paare zum Antippen vor Teil 1
  {because|~so}      Bindewort in den Übungen: richtiges | falsches Wort
  erklaerung         bei Fehlern erscheint eine kurze deutsche Erklärung
  == EXTRA           10 freiwillige Sätze, einer pro Zeile
  == EXTRA Titel     dasselbe als eigene Übung, mehrere pro Geschichte möglich
"""
import hashlib, html, json, re
from pathlib import Path
W = Path(__file__).parent; O = W / 'public'
FORMEN = {'have to', 'has to', "don't have to", "doesn't have to"}
v = hashlib.sha1(b''.join((O / f).read_bytes() for f in ('app.css','konto.js','teile.js','geschichte.js','training.js','test.js','test2.js','test3.js','verben.js','start.js'))).hexdigest()[:8]

def seite(ordner, titel, beschr, koerper, skripte, daten=''):
    t = '../' * (1 if ordner else 0)
    s = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(titel)}</title>
<meta name="description" content="{html.escape(beschr)}">
<link rel="stylesheet" href="{t}app.css?v={v}">
</head><body>{koerper}
{daten}{''.join(f'<script src="{t}{x}?v={v}"></script>' for x in skripte)}
</body></html>
'''
    z = O / ordner / 'index.html'; z.parent.mkdir(parents=True, exist_ok=True); z.write_text(s, 'utf8')

def js(x): return json.dumps(x, ensure_ascii=False).replace('</', '<\\/')
LUECKE = re.compile(r'\{([^|}]*)\|([^}]*)\}')

def lies(f):
    g = {'id': 'c' + f.stem.split('-')[1], 'titel': '', 'cover': '', 'teile': [], 'extra': [], 'ueb': []}; extra = False
    for z in f.read_text('utf8').splitlines():
        z = z.strip()
        if not z: continue
        for w, x in LUECKE.findall(z): assert x == '+' or x[1:] and x[1:] != w if x[0] in '×~+?' else w in FORMEN, (f.name, w)
        if z.startswith('# '): g['titel'] = z[2:]
        elif z.startswith('cover '): g['cover'] = z[6:]
        elif z.startswith('woerter '): g['teile'][-1]['s'][-1]['w'] = z[8:].split(', ')
        elif z.startswith('aufwaermen '): g['warm'] = [y.split('-') for y in z[11:].split(', ')]
        elif z == 'erklaerung': g['erkl'] = 1
        elif z.startswith('== EXTRA'):
            extra = True
            if z[9:]: g['ueb'].append(z[9:])
        elif z.startswith('== '): g['teile'].append({'t': z[3:], 's': []})
        elif z == '---': pass
        elif extra:
            m = LUECKE.search(z); g['extra'].append(['', z[:m.start()].strip(), z[m.end():].strip(), m[1], m[2]])
        elif re.fullmatch(r'\[[\w ]*\]', z): g['teile'][-1]['s'].append({'b': z[1:-1].split(), 'p': []})
        else: g['teile'][-1]['s'][-1]['p'].append(z)
    for t in g['teile']:
        for s in t['s']:
            assert s['p'], (f.name, t['t'])
            for w, x in LUECKE.findall(' '.join(s['p'])): assert x != '+' or w.lower() in s['w'], (f.name, t['t'], w)
            for b in s['b']: assert (O / 'img' / f'{b}.jpg').exists(), b
    assert len(g['extra']) == 10 * max(1, len(g['ueb']))
    return g

RAHMEN = '<main><div id="top"></div><div class="card"><div id="card"><div class="in"><h1>{}</h1><noscript><p>Please turn on JavaScript.</p></noscript></div></div>{}</div></main>'
G = [lies(f) for f in sorted((W / 'inhalt').glob('capybara-*.txt'))]
for g in G:
    seite('capybara-' + g['id'][1:], g['titel'], f'“{g["titel"]}”: a funny English story with Xenia, Wiriwiri and Capybara. Practise {"the past and linking words" if "warm" in g else "linking words" if any("w" in s for t in g["teile"] for s in t["s"]) else "have to and don’t have to"}.',
          RAHMEN.format(g['titel'], '<div id="tray" hidden><p id="tip" aria-live="polite"></p><div id="act"></div></div>'),
          ['konto.js', 'teile.js', 'geschichte.js'], f'<script>const G={js(g)};</script>\n')
TR = [{'id': 't1', 'titel': 'have to / has to', 'cover': 'door', 'art': 0, 'pic': ['food','bag','bath','suitcase','shake','cuddle']},
      {'id': 't2', 'titel': "don't have to / doesn't have to", 'cover': 'bath', 'art': 1, 'pic': ['box','out','islands','shake','door','cuddle']},
      {'id': 't3', 'titel': 'must / must not', 'cover': 'foam', 'art': 2, 'erkl': 1, 'pic': ['dust','line','rice','point','pool','promise']},
      {'id': 't4', 'titel': 'linking words', 'cover': 'string', 'art': 3, 'erkl': 1, 'pic': ['detective','lift','bigsock','sockbag','ride','hat']},
      {'id': 't5', 'titel': 'yesterday: went, made, told …', 'cover': 'twosnow', 'art': 4, 'erkl': 1, 'tipp': 1, 'pic': ['snowpaw','crunch','burp','achoo','hatwake','puddle']}]
for t in TR:
    n = t['id'][1:]; t['Q'] = json.loads((W / 'inhalt' / f'training-{n}.json').read_text('utf8')); assert len(t['Q']) == 50
    seite('training-' + n, t['titel'], f'50 easy sentences: {t["titel"]}.', RAHMEN.format(t['titel'], ''), ['konto.js', 'teile.js', 'training.js'], f'<script>const T={js(t)};</script>\n')

def test():
    t = {'cover': 'shake', 'themen': [], 'Q': []}
    for z in (W / 'inhalt' / 'test.txt').read_text('utf8').splitlines():
        if not z or z.startswith('# '): continue
        x = [y.strip() for y in z.split('|')]
        if z.startswith('== '): t['themen'].append({'t': x[0][3:], 'link': x[1]}); continue
        w = x[1][:-1].split(); f = x[2].split()
        assert x[1][-1] in '.?' and x[0][-1] == x[1][-1] and len(f) == 2 and f[0] not in w, z
        t['Q'].append([len(t['themen']) - 1, x[0], w, x[1][-1], f])
    for i in range(len(t['themen'])): assert sum(q[0] == i for q in t['Q']) == 20, i
    return t
TEST = test()
seite('test', 'Test', 'How good is your English? 20 sentences to build.', RAHMEN.format('Test', ''), ['konto.js', 'teile.js', 'test.js'], f'<script>const T={js(TEST)};</script>\n')

def test2(datei='test-2.txt', je=20):
    t = {'titel': 'Write the word!', 'cover': 'desk', 'themen': [], 'Q': []}
    for z in (W / 'inhalt' / datei).read_text('utf8').splitlines():
        if not z or z.startswith('# '): continue
        x = [y.strip() for y in z.split('|')]
        if z.startswith('== '): 
            n = [y['t'] for y in t['themen']]; th = x[0][3:]
            if th not in n: t['themen'].append({'t': th, 'link': x[1]}); n.append(th)
            nr = n.index(th); continue
        m = re.fullmatch(r'([^{}]*)\{([^{}]+)\}([^{}]*)', x[1]); assert m, z
        t['Q'].append([nr, x[0], m[1].strip(), m[3].strip(), m[2].split(';'), x[2] if len(x) > 2 else ''])
    for i in range(len(t['themen'])): assert sum(q[0] == i for q in t['Q']) == je or not je, i
    return t
TEST2 = test2()
seite('test-2', TEST2['titel'], 'Linking words and must: 20 sentences, write the missing word.', RAHMEN.format(TEST2['titel'], ''), ['konto.js', 'teile.js', 'test2.js'], f'<script>const T={js(TEST2)};</script>\n')

def test3():
    a = test2('test-3.txt', 0); th = a['themen'] + [TEST2['themen'][4], {'t': 'linking words', 'link': 'training-4/'}]
    # Gruppen: [Thema, Anzahl im Test]; zusammen 50
    gr = [[0, 9], [1, 9], [2, 4], [3, 6], [5, 4], [5, 4], [5, 4], [5, 4], [4, 6]]
    Q = [q + [q[0]] for q in a['Q']] + [[gr[q[0] + 4][0]] + q[1:] + [q[0] + 4] for q in TEST2['Q']]
    assert sum(n for _, n in gr) == 50 and all(sum(q[6] == i for q in Q) >= n for i, (_, n) in enumerate(gr))
    return {'titel': 'The big test', 'cover': 'neck', 'themen': th, 'gruppen': gr, 'Q': Q}
TEST3 = test3()
seite('test-3', TEST3['titel'], 'have to, must, can, much / many and linking words: 50 sentences, ten on a page.', RAHMEN.format(TEST3['titel'], ''), ['konto.js', 'teile.js', 'test3.js'], f'<script>const T={js(TEST3)};</script>\n')

def verben():
    bl = []
    for z in (W / 'inhalt' / 'verben.txt').read_text('utf8').splitlines():
        if not z or z.startswith('# '): continue
        if z.startswith('== '): bl.append([]); continue
        x = [y.strip() for y in z.split('|')]; assert len(x) == 4, z; bl[-1].append(x)
    assert all(len(b) == 6 for b in bl) and len({v[0] for b in bl for v in b}) == 6 * len(bl)
    return {'titel': 'go – went – gone', 'cover': 'crunch', 'B': bl}
VERBEN = verben()
seite('verben', VERBEN['titel'], 'Irregular verbs: match and write the three forms.', RAHMEN.format(VERBEN['titel'], ''), ['konto.js', 'teile.js', 'verben.js'], f'<script>const T={js(VERBEN)};</script>\n')

def kachel(ziel, bild, titel, k, art=''):
    b = '<span data-mond></span>' if bild == 'moon' else f'<img src="img/{bild}.jpg" width="1200" height="800" alt="">'
    return f'<a class="tile" href="{ziel}/">{b}<div><h3>{titel}</h3><p data-p="{k}"></p></div></a>'
start = f'''<main><div class="hero"><div><h1>Capybara English</h1><p id="wer" class="small" style="margin:0"></p></div><div class="sum"><span id="summe">0</span>points</div></div>
<h2 class="sec">Stories</h2><div class="grid">{''.join(kachel('capybara-'+g['id'][1:], {'c3':'suitcase'}.get(g['id'], g['cover']) , f"{g['id'][1:]}. {g['titel']}", g['id']) for g in G)}</div>
<h2 class="sec">Training</h2><div class="grid">{''.join(kachel('training-'+t['id'][1:], t['cover'], t['titel'].replace("'", '’'), t['id']) for t in TR)}{kachel('verben', VERBEN['cover'], VERBEN['titel'], 'verben')}</div>
<h2 class="sec">Test</h2><div class="grid">{kachel('test', TEST['cover'], 'How good are you?', 'test')}{kachel('test-2', TEST2['cover'], TEST2['titel'], 'test2')}{kachel('test-3', TEST3['cover'], TEST3['titel'], 'test3')}</div>
<h2 class="sec" hidden>Konto</h2><div class="card" style="margin-top:28px"><div class="in" id="konto" lang="de"></div></div>
<footer lang="de"><a href="../">wiriwiri.at</a> · <a href="datenschutz/">Was wird gespeichert?</a></footer></main>
<script>document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('[data-mond]').forEach(e=>e.outerHTML=MOND))</script>'''
seite('', 'Capybara English', 'Funny English stories and easy training with Xenia, Wiriwiri and Capybara.', start, ['konto.js', 'teile.js', 'start.js'])
daten = '''<main lang="de"><div id="top"><a class="btn" href="../">Home</a></div><div class="card"><div class="in"><h1>Was wird gespeichert?</h1>
<h2 class="again">Ohne Namen</h2><p>Deine Punkte und wo du gerade liest, stehen nur auf deinem Gerät. Wir bekommen davon nichts.</p>
<h2 class="again">Mit einem Fantasienamen</h2><p>Dann speichern wir auf unserem Server in dieser Reihenfolge:</p>
<ul class="plain"><li>den Fantasienamen, den die Seite dir gibt</li><li>dein Passwort, aber nur verschlüsselt: Auch wir können es nicht lesen</li><li>deine Punkte, deine Antworten in den Übungen und wo du gerade liest</li><li>den Tag, an dem du zuletzt da warst</li></ul>
<p style="margin-top:14px">Wir fragen nicht nach deinem echten Namen, deinem Alter, deiner Schule oder einer E-Mail-Adresse. Es gibt keine Werbung, und niemand beobachtet, was du sonst im Internet machst.</p>
<h2 class="again">Löschen</h2><p>Du kannst alles jederzeit selbst löschen: anmelden und unten auf der Startseite auf „Name und Punkte löschen“ tippen. Wenn du zwölf Monate nicht da warst, löschen wir es von selbst. In Sicherungskopien verschwindet es spätestens acht Tage danach.</p>
<h2 class="again">Passwort vergessen?</h2><p>Weil wir nicht wissen, wer du bist, können wir dir kein neues schicken. Schreib dir dein Passwort deshalb gut auf.</p>
<h2 class="again">Für Eltern</h2><p>Wie bei jeder Webseite entstehen am Server beim Aufruf der Seiten technische Protokolle mit der IP-Adresse. Sie dienen nur dem sicheren Betrieb. Schriften und Bilder kommen von unserem eigenen Server. Bitte achten Sie darauf, dass Ihr Kind nur den vorgegebenen Fantasienamen verwendet.</p></div></div></main>'''.replace(' in dieser Reihenfolge', '')
seite('datenschutz', 'Was wird gespeichert?', 'Was die Seite Capybara English speichert.', daten, [])
print('gebaut:', [(g['titel'], sum(len(t['s']) for t in g['teile']), sum(len(LUECKE.findall(p)) for t in g['teile'] for s in t['s'] for p in s['p'])) for g in G], v)
