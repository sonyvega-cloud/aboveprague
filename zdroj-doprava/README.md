# Doprava v mapě Prahy

- `doprava.py` složí z jízdních řádů PID složku `praha-test/d/dop/` pro celou Prahu. Spuštění: `python3 -I zdroj-doprava/doprava.py PID_GTFS.zip praha-test/d`.
  - `zastavky.bin` (asi 40 kB): zastávky, seznam linek a dny provozu. Jediný soubor, který se stahuje hned.
  - `site.bin`: čáry metra, vlaků, lodí, lanovky a tramvají mimo centrum. Stáhne se, až si člověk vrstvu zapne.
  - `l/<id linky>.bin` (běžně 2 kB): řády, čísla spojů a trasy jedné linky. Stáhnou se jen linky zastávky, na kterou člověk klepne.
  - Všechny soubory nesou stejné `v`. Když se řády obnoví a někdo má mapu otevřenou, mapa mu řekne, ať ji načte znovu.
- Zastávky jsou jen z Prahy (v PID `zone_region_type` 1), trasy linek se ořezávají na obdélník mapy (`OB`).
- Zdroj: https://data.pid.cz/PID_GTFS.zip, ROPID, CC BY 4.0, uvedení zdroje je v mapě povinné.
- Úplné řády sahají asi dva týdny dopředu. Obnovuje je `.github/workflows/jizdni-rady.yml` v pondělí a ve čtvrtek, jde spustit i ručně.
- Po konci platnosti mapa odjezdy neukáže a napíše, do kdy řády měla.
- Čáry metra v `zastavky.bin` musí mít stálý směr (A a B od západu, C od severu), jinak spadne `metro.js` a s ním celá mapa.
- Přístaviště vyhlídkových lodí a sezónní přívoz P5 jsou ručně v `praha-test/doprava.js` (MOLA).
- Živé polohy: `api/polohy.mjs` (funkce Vercelu) stáhne GTFS Realtime z api.golemio.cz (bez klíče), nechá vozy v Praze, s `?l=22` jen jednu linku, a drží je 10 s. Když zdroj nejde, mapa jede podle řádu a řekne to.
