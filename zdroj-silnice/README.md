# Silnice celé Prahy

Osy ulic z OpenStreetMap přes Overture Maps (ODbL). Kreslí je `praha-test/silnice.js`, data jsou v `praha-test/d/silnice-10/`.

1. `node domy1m.mjs` složí mřížku domů po metru (`/tmp/domy1m.bin`), podle ní se vozovky zužují.
2. `python3 pruhy.py` dohledá skutečné počty pruhů, šířky a povrch (`pruhy.json.gz`, asi 6 minut). Stačí po nové verzi Overture.
3. `python3 silnice.py ../praha-test/d /tmp/domy1m.bin [vydání Overture]` složí data. Potřebuje pyarrow, shapely, numpy, scipy.

- Složka `silnice-10` má ve `vercel.json` mezipaměť na rok. **Po změně dat ji přejmenuj** (další číslo) tady, ve `vercel.json` i v `silnice.js`.
- Po nové verzi `d/okoli3/`, `d/steny.bin` nebo `d/mosty.bin` pusť obojí znovu.
- Počet pruhů je z OSM (Daylight v1.58, stav asi 2024), známý skoro u všech dálnic, okruhů a hlavních ulic. Šířka se z něj počítá, u malých ulic je odhad podle významu.
- Připojovací pruh se pozná z `turn:lanes`, posun osy z `placement`. Svodidla jsou dopočtená doprostřed mezi protisměrné pásy dálnic a okruhů.

## Mosty, nadjezdy a silniční tunely (modely od kolegy)

- Modely jsou v `praha-test/konstrukce/` (od kolegy beze změny), zapojuje je `praha.js`. Silnice po nich, výřezy země a chůzi tunelem dělá `praha-test/konstrukce-cesty.js`.
- Po nové předávce: zkopírovat `*.js` do `praha-test/konstrukce/`, v `seznam.js` nechat řádek `VYN` (nadjezdy, které v mapě nestojí: vedou domem nebo mají prudké konce) a pustit `vse.sh <mostovky.json> <konstrukce.json>`. `okoli-dlazdice/` od kolegy nepoužívat: `bez-mostu.py` vyjme nahrazené šedé mosty přímo z našich dlaždic `d/okoli3/` do `d/okoli-k4/` a zapíše `praha-test/okoli-k2.js`.
- `konstrukce.py` sám doplní spojku tam, kde mezi koncem mostu a další konstrukcí chybí pár metrů vozovky (`i: 'P'` v cesty.json). Slavičí most (S064) má model v `okolni/`, z předávky se nebere.
- Složky `konstrukce-7`, `okoli-k4` a `silnice-…` mají mezipaměť na rok, po změně dat je přejmenovat.
- Kde konstrukce ještě není, leží silnice mimo centrum na terénu.

## Propady a mosty mimo centrum
Terén ze sítě po 4 m (centrum) a 20 m (okolí) má u mostů, nájezdů a opěrných zdí zlomy. Po změně terénu, domů, kolejí nebo konstrukcí pustit `sh zdroj-silnice/vse.sh [mostovky.json konstrukce.json]` (asi 8 minut), dělá postupně:
- `silnice.py` s BEZ_MO=1: osy silnic do /tmp/S.pkl,
- `zarezy.py <d> <S.pkl> <podjezdy.json>` se pouští ručně, jen když kolega předá nové podjezdy: navrhne zářezy pod nízkými mosty do `zarezy.json` (napřed do něj dát `[]` a pustit `BEZ_MO=1 silnice.py`). `konstrukce.py` ho přidá k výřezům a vozovkám, kreslí ho konstrukce-cesty.js. Co se zahloubit nedá, vypíše i s důvodem,
- `vyrovnani.py` ve třech kolech s kontrolou `propady.py`: d/vyrovnani.json, posuny uzlů terénu pod silnicemi; teren.bin ani dlaždice se nemění, přičítá se až v prohlížeči, Mimo centrum srovnává zem i příčně pod dálnicí, hlavními a sběrnými silnicemi (kontrola `pricny.py`) a dorovná schody na koncích mostů. Domy a koleje nechává skoro na místě,
- `podmostovku.py`: zem, která vyčnívá nad mostovku (hlavně ve svahu u konců mostů), sníží do strany pod ni, zapíše zpět do d/vyrovnani.json,
- `mosty-okoli.py`: d/mosty-okoli.json, vozovky na šedých mostech mimo centrum a nájezdy na násypu (kreslí konstrukce-cesty.js); co dodá kolega, se vynechá samo,
- `silnice.py` znovu: d/silnice-10,
- `propady.py`: kontrola, seznam nejhorších skoků ve výšce v /tmp/propady.txt.
Potřebuje numpy, scipy, shapely a three.js 0.186.1 rozbalené v /tmp/three/package.

## Nová předávka konstrukcí od kolegy
1. Zkopírovat `konstrukce-*.js`, `lavka.js`, `podjezd.js`, `stavebnice.js` do `praha-test/konstrukce/`. V `seznam.js` zachovat řádky `VYN`, `VYNL`, `LAVKY` a `vzd`. `lavky-vysky.json`, `napojeni.json` a `stare-desky.json` dát sem.
2. Přejmenovat `d/silnice-N`, `d/konstrukce-N`, `d/okoli-kN` (kód, skripty, `vercel.json`).
3. Podklad: `zarezy.json` = `[]`, `konstrukce.py`, `BEZ_MO=1 silnice.py`. Z něj `zarezy.py` (průkopy pod nízkými mosty), `rampy.py` (boční ulice stoupají na násypu k mostovce, bere `napojeni.json`) a `lavky.py` (vynechá lávky v domech a nízko přes silnici, zapíše výšky pro chůzi `d/konstrukce-N/lavky.json`).
4. `vse.sh <mostovky.json> <konstrukce.json>`.

Navazující mosty se ve spoji dřív zužovaly a propadaly k zemi. Skript `okraje.py` je uměl srovnat, od předávky 2. 1. 2027 je to přímo v modelech a skript se nepouští.

## Přechod silnice na most
Vozovka na mostě bere druh, šířku, odstup od osy a fázi čar z téže silnice jako terén. Píše je `silnice.py` do `d/konstrukce-7/navaz.json`, `c` ve stejném pořadí jako `cesty.json` a `m` jako `mosty-okoli.json`. Po každé změně `cesty.json` proto znovu pustit `silnice.py` (dělá to i `vse.sh`).
- `j` kusy [od, do, druh, příznaky, půl šířky na začátku a konci, odstup od osy 2×, fáze 2×, směr], `s` svodidla na mostovce, `v` asfaltová výplň úzkých škvír, `z` strany konců, vedle kterých vede jiná silnice (nemají náběh zábradlí).
- Řada kusů se stejným počtem pruhů začíná i končí mezerou v čáře. Připojovaná silnice ve styku nemá čáry a ustoupí (příznak 16).
- Stín mraků, mokro a noční lampy musí mít vozovka mostu stejné jako země (`matZem` v praha.js), jinak je na hraně mostu skok v barvě.
