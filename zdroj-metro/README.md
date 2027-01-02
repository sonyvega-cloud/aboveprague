# Trať metra, depa a kryté mosty

`python3 zdroj-metro/trate.py praha-test/d` (asi 15 s, KES=/tmp/ok/ drží stažená data Overture a řád PID). Pustit znovu po změně terénu (`okoli3`, `vyrovnani.json`) nebo stanic.

Vstupy od kolegy (2. 1. 2027): `stanice-2.json` (39 stanic mimo centrum), `koleje-nad-zemi.json` (povrchové úseky a koleje tří dep), `vystup.json` (výstupní strany, v kódu plynou z typu stanice). Tabulka všech 61 nástupišť je v `praha-test/metro/stanice.js`.

Výstupy:
- `praha-test/d/metro.bin`: osa, výška, rozestup kolejí, zem nad nimi, druh úseku a co je nad tratí (ulice, Vltava). Výšky mezi stanicemi jsou dopočítané nejhladší čárou přes skutečné hloubky stanic, nejde o skutečný podélný profil.
- `praha-test/d/koleje-metro.bin`: koleje dep pod širým nebem a výhybky. Kreslí `praha-test/koleje-okoli.js` jako druh 5, vozy po nich nejezdí.
- `praha-test/okolni/metro-trasa.js`: kryté mosty a polohy stanic zvenku, kreslí `okolni/metro-venku.js`.

Schematická mapa v kabině je ručně v `praha-test/metro/schema.js`.
