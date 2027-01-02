# Trať metra, depa a kryté mosty

`python3 zdroj-metro/trate.py praha-test/d` (asi 15 s, KES=/tmp/ok/ drží stažená data Overture a řád PID). Pustit znovu po změně terénu (`okoli3`, `vyrovnani.json`) nebo stanic.

Vstupy od kolegy (2. 1. 2027): `stanice-2.json` (39 stanic mimo centrum), `koleje-nad-zemi.json` (povrchové úseky a koleje tří dep), `vystup.json` (výstupní strany, v kódu plynou z typu stanice). Tabulka všech 61 nástupišť je v `praha-test/metro/stanice.js`.

Výstupy:
- `praha-test/d/metro.bin`: osa, výška, rozestup kolejí, zem nad nimi, druh úseku a co je nad tratí (ulice, Vltava). Výšky mezi stanicemi jsou dopočítané nejhladší čárou přes skutečné hloubky stanic, nejde o skutečný podélný profil.
- `praha-test/d/koleje-metro.bin`: koleje dep pod širým nebem a výhybky. Kreslí `praha-test/koleje-okoli.js` jako druh 5, vozy po nich nejezdí.
- `praha-test/okolni/metro-trasa.js`: kryté mosty a polohy stanic zvenku, kreslí `okolni/metro-venku.js`.

Schematická mapa v kabině je ručně v `praha-test/metro/schema.js`.

## Společný tunel, nebo dva oddělené

Koleje blíž než 8 m od sebe (OSM) jedou společným tunelem, ostatní mají každá svůj. Hranici potvrzují délky od Metrostavu (Nádraží Holešovice až Letňany: https://www.metrostav.cz/cs/pro-media/1915-historie-vystavby-prazskeho-metra-2-dil) a časopisu Tunel 3/2009 (Motol až Petřiny, 770 m společně: https://www.ita-aites.cz/files/tunel/2009/3/tunel_3_09-5.pdf). Pod Vltavou u Holešovic jsou dvě trouby vedle sebe (vynuceno v kódu). Mezi Hlavním nádražím a Muzeem se dva tunely spojují v jeden (příloha DP kontaktu, květen 1999). Jinde, hlavně Vyšehrad až Háje a na lince B, je dělení odvozené jen z rozestupu kolejí. Hranatý nebo kulatý průřez je odhad podle hloubky; ražené společné tunely mají ve skutečnosti klenbu, mapa je kreslí hranaté.
