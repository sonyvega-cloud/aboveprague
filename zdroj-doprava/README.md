# Doprava v mapě Prahy

- `doprava.py` složí z jízdních řádů PID soubory `praha-test/d/doprava.bin` (zastávky, linky, čáry) a `odjezdy.bin` (řády). Spuštění: `python3 -I zdroj-doprava/doprava.py PID_GTFS.zip praha-test/d`.
- Zdroj: https://data.pid.cz/PID_GTFS.zip, ROPID, CC BY 4.0, uvedení zdroje je v mapě povinné.
- Úplné řády sahají asi dva týdny dopředu. Obnovuje je `.github/workflows/jizdni-rady.yml` v pondělí a ve čtvrtek, jde spustit i ručně.
- Po konci platnosti mapa odjezdy neukáže a napíše, do kdy řády měla.
- Přístaviště vyhlídkových lodí a sezónní přívoz P5 jsou ručně v `praha-test/doprava.js` (MOLA).
- `spoje.bin` nese čísla spojů, podle nich se odjezd ze zastávky spáruje s živým vozem.
- Živé polohy: `api/polohy.mjs` (funkce Vercelu) stáhne GTFS Realtime z api.golemio.cz (bez klíče), nechá vozy v okolí centra a drží je 10 s. Když zdroj nejde, mapa jede podle řádu a řekne to.
