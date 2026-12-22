"""Zeichnet die Streckenumrisse aus echten GPS-Daten (FastF1) und schreibt sie nach strecken.js.
Einmalig nötig, wenn eine neue Strecke dazukommt: LISTE ergänzen und das Skript laufen lassen."""
import json, os
import numpy as np, fastf1

LISTE = {
    'bahrain': (2024, 'Bahrain'), 'jeddah': (2024, 'Saudi Arabia'), 'melbourne': (2024, 'Australia'),
    'suzuka': (2024, 'Japan'), 'shanghai': (2024, 'China'), 'miami': (2024, 'Miami'),
    'montreal': (2024, 'Canada'), 'monaco': (2024, 'Monaco'), 'barcelona': (2024, 'Spain'),
    'portimao': (2021, 'Portugal'), 'silverstone': (2024, 'Great Britain'), 'spielberg': (2024, 'Austria'),
    'spa': (2024, 'Belgium'), 'budapest': (2024, 'Hungary'), 'zandvoort': (2024, 'Netherlands'),
    'monza': (2024, 'Italy'), 'madrid': (2026, 'Madrid'), 'istanbul': (2021, 'Turkey'),
    'baku': (2024, 'Azerbaijan'), 'singapur': (2024, 'Singapore'), 'austin': (2024, 'United States'),
    'mexiko': (2024, 'Mexico'), 'interlagos': (2024, 'São Paulo'), 'vegas': (2024, 'Las Vegas'),
    'lusail': (2024, 'Qatar'), 'yasmarina': (2024, 'Abu Dhabi'),
}

def vereinfachen(p, tol):
    if len(p) < 3:
        return p
    a, b = p[0], p[-1]
    d = b - a
    n = np.hypot(*d)
    q = p - a
    dist = np.abs(d[0] * q[:, 1] - d[1] * q[:, 0]) / n if n > 1e-9 else np.hypot(q[:, 0], q[:, 1])
    i = int(dist.argmax())
    if dist[i] <= tol:
        return np.array([a, b])
    return np.vstack([vereinfachen(p[:i + 1], tol)[:-1], vereinfachen(p[i:], tol)])

aus, fehler = {}, []
for key, (jahr, name) in LISTE.items():
    try:
        s = fastf1.get_session(jahr, name, 'Q')
        s.load(laps=True, telemetry=True, weather=False, messages=False)
        pos = s.laps.pick_fastest().get_pos_data()
        p = pos[['X', 'Y']].to_numpy(float)
        p = p[~np.isnan(p).any(axis=1)]
        try:
            w = s.get_circuit_info().rotation / 180 * np.pi
        except Exception:
            w = 0.0
        p = p @ np.array([[np.cos(w), np.sin(w)], [-np.sin(w), np.cos(w)]])
        p[:, 1] *= -1
        p -= p.min(axis=0)
        p *= 1000 / p.max()
        r = vereinfachen(p, 2.5).round().astype(int)
        aus[key] = r.tolist()
        print('OK', key, s.event['EventName'], s.event['Location'], len(r), flush=True)
    except Exception as e:
        fehler.append(key)
        print('FEHLER', key, repr(e)[:200], flush=True)

zeilen = ',\n'.join(f"  {k}: '" + ' '.join(f'{x},{y}' for x, y in v) + "'" for k, v in aus.items())
open(os.path.join(os.path.dirname(__file__), '..', 'strecken.js'), 'w', encoding='utf-8').write(
    '/* Streckenumrisse aus echten GPS-Daten, erzeugt mit tools/strecken.py */\nconst STRECKEN = {\n' + zeilen + '\n};\n')
print('fehlt:', fehler)
