# Koleje v mapě Prahy

- `koleje.py` složí `praha-test/d/koleje.bin`. Spuštění: `pip install pyarrow shapely numpy`, pak `python3 zdroj-koleje/koleje.py praha-test/d` (stáhne nejnovější vydání Overture Maps, druhý argument vybere starší).
- Zdroj: OpenStreetMap přes Overture Maps (`theme=transportation`), licence ODbL, uvedení OpenStreetMap je v mapě povinné. Poslední sestavení: vydání 2026-12-16.0.
- Tramvaje v ulicích, kde má OSM kolej a ulici jako jednu čáru, Overture vynechá. Skript ty mezery spojí po ulici, ale jen tam, kde podle jízdních řádů (data.pid.cz) opravdu jezdí linka PID.
- Nástupiště a železniční tunely (portály, výška vlaku pod zemí) jsou ve stejném souboru, tvar portálů je zjednodušený.
- Koleje mimo provoz (výluka, přestavba, nová trať před otevřením) se kreslí, plánované a snesené ne. Tramvaje na Václavském náměstí mají vyjet v červnu 2027, pak se samy přepnou při dalším sestavení.
- Kreslí je `praha-test/koleje.js`: výšky na mostech a v podjezdech, štěrk, pražce, kolejnice a posun sledovaných spojů na skutečnou kolej.
- Po novém `koleje.bin` je potřeba přepočítat `d/najezdy.json` (`najezdy.mjs` ve složce).

## Širší Praha

- `okoli.py` složí `praha-test/d/koleje-okoli.bin`: `pip install pyarrow shapely numpy scipy`, pak `python3 zdroj-koleje/okoli.py praha-test/d`. Stažená data nechává v `/tmp/ok/` (proměnná `KES`), pro nová ji vyprázdnit.
- Výšky počítá nad terénem po 20 m z `d/okoli3/*.d`. Po nové verzi okolí je proto potřeba skript pustit znovu.
- Kreslí je `praha-test/koleje-okoli.js`, volá ho `okoli.js` s každou dlaždicí. Na hranici centra se výška srovná s `koleje.js`.
- Mosty v okolí tu nejsou jako stavby, trať na nich má jen tenkou desku a vede rovně mezi konci. Až přijdou modely mostů, výšku tratě srovnat s jejich mostovkou.
