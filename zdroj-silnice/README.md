# Silnice celé Prahy

Osy ulic z OpenStreetMap přes Overture Maps (ODbL). Kreslí je `praha-test/silnice.js`, data jsou v `praha-test/d/silnice-2/`.

1. `node domy1m.mjs` složí mřížku domů po metru (`/tmp/domy1m.bin`), podle ní se vozovky zužují.
2. `python3 pruhy.py` dohledá skutečné počty pruhů, šířky a povrch (`pruhy.json.gz`, asi 6 minut). Stačí po nové verzi Overture.
3. `python3 silnice.py ../praha-test/d /tmp/domy1m.bin [vydání Overture]` složí data. Potřebuje pyarrow, shapely, numpy, scipy.

- Složka `silnice-2` má ve `vercel.json` mezipaměť na rok. **Po změně dat ji přejmenuj** (další číslo) tady, ve `vercel.json` i v `silnice.js`.
- Po nové verzi `d/okoli3/`, `d/steny.bin` nebo `d/mosty.bin` pusť obojí znovu.
- Počet pruhů je z OSM (Daylight v1.58, stav asi 2024), známý skoro u všech dálnic, okruhů a hlavních ulic. Šířka se z něj počítá, u malých ulic je odhad podle významu.
- Připojovací pruh se pozná z `turn:lanes`, posun osy z `placement`. Svodidla jsou dopočtená doprostřed mezi protisměrné pásy dálnic a okruhů.
- Mimo centrum leží silnice i na mostech na terénu. Nadjezdy, estakády, mosty a portály dodá kolega jako modely.
