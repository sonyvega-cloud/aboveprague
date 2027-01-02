#!/bin/sh
# celý přepočet po změně terénu, domů nebo konstrukcí: sh zdroj-silnice/vse.sh <mostovky.json> <konstrukce.json>; čte i píše praha-test/d, mezivýsledky v /tmp
set -e; cd "$(dirname "$0")/.."; D=praha-test/d; Z=zdroj-silnice
[ -z "$1" ] || python3 $Z/bez-mostu.py "$1" praha-test/
node $Z/domy1m.mjs praha-test/ /tmp/domy1m.bin; node --import ./$Z/three-mistne.mjs $Z/mostovky-okoli.mjs praha-test/ /tmp/mostovky.bin
[ -z "$1" ] || python3 $Z/konstrukce.py "$1" "$2" $D/
BEZ_MO=1 python3 $Z/silnice.py $D /tmp/domy1m.bin
# posunutý terén občas udělá schod na sousední ulici, proto tři kola
K=""
for i in 1 2 3; do python3 $Z/vyrovnani.py $D /tmp/S.pkl /tmp/domy1m.bin /tmp/mostovky.bin $K; PO=1 python3 $Z/propady.py $D /tmp/S.pkl /tmp/kolo$i.json > /tmp/propady.txt; K="$K /tmp/kolo$i.json"; done
[ -z "$1" ] || python3 $Z/podmostovku.py $D /tmp/S.pkl /tmp/domy1m.bin
# zářezy pod nízkými mosty ještě jednou, ať jejich kraje sedí na vyrovnané zemi
[ -z "$1" ] || python3 $Z/konstrukce.py "$1" "$2" $D/
python3 $Z/mosty-okoli.py $D /tmp/S.pkl /tmp/mostovky.bin
python3 $Z/silnice.py $D /tmp/domy1m.bin
PO=1 python3 $Z/propady.py $D /tmp/S.pkl /tmp/po.json > /tmp/propady.txt; head -2 /tmp/propady.txt
