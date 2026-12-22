"""Schreibt die Streckenumrisse nach strecken.js.
Quelle: Streckenkarten von MultiViewer (echte GPS-Daten), die Nummern der Strecken kommen von OpenF1.
Einmalig nötig, wenn eine neue Strecke dazukommt: ORTE ergänzen und das Skript laufen lassen.
Schon vorhandene Strecken bleiben erhalten, wenn es für sie nichts Neueres gibt."""
import json, math, os, re, time, urllib.request

ORTE = {
    'bahrain': 'sakhir|bahrain', 'jeddah': 'jeddah', 'melbourne': 'melbourne', 'suzuka': 'suzuka', 'shanghai': 'shanghai',
    'miami': 'miami', 'montreal': 'montr', 'monaco': 'monaco|monte', 'barcelona': 'barcelona|catalunya|montmel',
    'silverstone': 'silverstone', 'spielberg': 'spielberg', 'spa': 'spa-franc|stavelot', 'budapest': 'budapest|hungaroring',
    'zandvoort': 'zandvoort', 'monza': 'monza', 'madrid': 'madri', 'baku': 'baku', 'singapur': 'singapore|marina bay',
    'austin': 'austin', 'mexiko': 'mexico', 'interlagos': 'paulo|interlagos', 'vegas': 'las vegas', 'lusail': 'lusail|losail',
    'yasmarina': 'yas ',
}
DATEI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'strecken.js')

def hole(url):
    for versuch in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'strecken-skript'}), timeout=30) as r:
                return json.load(r)
        except Exception as e:
            fehler = e
            time.sleep(3 * (versuch + 1))
    raise fehler

def vereinfachen(p, tol):
    if len(p) < 3:
        return p
    (ax, ay), (bx, by) = p[0], p[-1]
    n = math.hypot(bx - ax, by - ay)
    dist = [abs((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / n if n > 1e-9 else math.hypot(x - ax, y - ay) for x, y in p]
    i = max(range(len(p)), key=dist.__getitem__)
    if dist[i] <= tol:
        return [p[0], p[-1]]
    return vereinfachen(p[:i + 1], tol)[:-1] + vereinfachen(p[i:], tol)

aus = {}
if os.path.exists(DATEI):
    aus = dict(re.findall(r"^  (\w+): '([^']+)'", open(DATEI, encoding='utf-8').read(), re.M))

erledigt = set()
for jahr in (2026, 2025, 2024, 2023):
    for m in hole(f'https://api.openf1.org/v1/meetings?year={jahr}'):
        ort = f"{m.get('location')} {m.get('circuit_short_name')}".lower()
        key = next((k for k, r in ORTE.items() if re.search(r, ort)), None)
        if not key or key in erledigt or 'test' in m['meeting_name'].lower():
            continue
        try:
            c = hole(f"https://api.multiviewer.app/api/v1/circuits/{m['circuit_key']}/{jahr}")
            w = math.radians(c.get('rotation') or 0)
            p = [(x * math.cos(w) - y * math.sin(w), -(x * math.sin(w) + y * math.cos(w))) for x, y in zip(c['x'], c['y'])]
            x0, y0 = min(a for a, _ in p), min(b for _, b in p)
            s = 1000 / max(max(a for a, _ in p) - x0, max(b for _, b in p) - y0)
            aus[key] = ' '.join(f'{round(a)},{round(b)}' for a, b in vereinfachen([((a - x0) * s, (b - y0) * s) for a, b in p], 2.5))
            erledigt.add(key)
            print('OK', key, jahr, ort, len(p), flush=True)
        except Exception as e:
            print('FEHLER', key, jahr, ort, repr(e)[:120], flush=True)

with open(DATEI, 'w', encoding='utf-8') as f:
    f.write('/* Streckenumrisse aus echten GPS-Daten, erzeugt mit tools/strecken.py */\nconst STRECKEN = {\n'
            + ',\n'.join(f"  {k}: '{v}'" for k, v in aus.items()) + '\n};\n')
print('fehlt:', [k for k in ORTE if k not in aus], 'nicht neu:', [k for k in ORTE if k not in erledigt])
