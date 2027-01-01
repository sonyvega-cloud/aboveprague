# Silnice celé Prahy

Osy ulic z OpenStreetMap přes Overture Maps (ODbL). Kreslí je `praha-test/silnice.js`, data jsou v `praha-test/d/silnice-1/`.

1. `node domy1m.mjs` složí mřížku domů po metru (`/tmp/domy1m.bin`), podle ní se vozovky zužují.
2. `python3 silnice.py ../praha-test/d /tmp/domy1m.bin [vydání Overture]` složí data. Potřebuje pyarrow, shapely, numpy, scipy.

- Složka `silnice-1` má ve `vercel.json` mezipaměť na rok. **Po změně dat ji přejmenuj** (`silnice-2`) tady, ve `vercel.json` i v `silnice.js`.
- Po nové verzi `d/okoli/`, `d/steny.bin` nebo `d/mosty.bin` pusť obojí znovu.
- Šířka je skutečná jen tam, kde ji OSM uvádí (asi 4 % úseků), jinak je odhad podle významu ulice. Počet pruhů se z ní odvozuje, v datech není.
- Mimo centrum leží silnice i na mostech na terénu. Nadjezdy, estakády, mosty a portály dodá kolega jako modely.
