# Geeft elk recept in _recepten/ zonder veld "toegevoegd" de datum waarop het in de repo kwam.
# - recept al in git: datum van de commit die het bestand toevoegde
# - recept nog niet gecommit: nu
# De startpagina zet recepten met de nieuwste "toegevoegd" bovenaan.
import os, re, subprocess
from datetime import datetime, timezone

MAP = '_recepten'

def utc(iso):
    return datetime.fromisoformat(iso.replace('Z', '+00:00')).astimezone(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')

# meest recente "toegevoegd"-commit per bestand (git log loopt van nieuw naar oud)
datum = {}
uit = subprocess.run(['git', 'log', '--diff-filter=A', '--format=@@%cI', '--name-only', '--', MAP],
                     capture_output=True, text=True, encoding='utf-8').stdout
huidig = None
for regel in uit.splitlines():
    if regel.startswith('@@'):
        huidig = utc(regel[2:])
    elif regel.strip() and huidig:
        datum.setdefault(os.path.basename(regel.strip().strip('"')), huidig)

nu = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
aangepast = 0
for naam in sorted(os.listdir(MAP)):
    if not naam.endswith('.md'):
        continue
    pad = os.path.join(MAP, naam)
    with open(pad, encoding='utf-8', newline='') as f:
        tekst = f.read()
    m = re.match(r'---\r?\n(.*?\r?\n)---', tekst, re.S)
    if not m or re.search(r'^toegevoegd:', m.group(1), re.M):
        continue
    nl = '\r\n' if '\r\n' in m.group(1) else '\n'
    eind = m.end(1)
    tekst = tekst[:eind] + f'toegevoegd: "{datum.get(naam, nu)}"' + nl + tekst[eind:]
    with open(pad, 'w', encoding='utf-8', newline='') as f:
        f.write(tekst)
    aangepast += 1
print(f'{aangepast} recepten kregen een datum')
