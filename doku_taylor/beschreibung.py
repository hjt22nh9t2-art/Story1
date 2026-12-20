"""beschreibung.txt aus Vorlage + bildnachweise.txt (nach lizenzen.py ausführen)."""
v = open('beschreibung_vorlage.txt').read(); b = open('bildnachweise.txt').read().strip()
open('beschreibung.txt', 'w').write(v.replace('BILDNACHWEISE', b)); print('beschreibung.txt')
