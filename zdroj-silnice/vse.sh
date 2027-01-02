#!/bin/sh
# celý přepočet po změně terénu, domů nebo konstrukcí: sh zdroj-silnice/vse.sh <mostovky.json> <konstrukce.json>; čte i píše praha-test/d, mezivýsledky v /tmp
set -e; cd "$(dirname "$0")/.."; D=praha-test/d; Z=zdroj-silnice
node $Z/domy1m.mjs praha-test/ /tmp/domy1m.bin; node --import ./$Z/three-mistne.mjs $Z/mostovky-okoli.mjs praha-test/ /tmp/mostovky.bin
[ -z "$1" ] || python3 $Z/konstrukce.py "$1" "$2" $D/
BEZ_MO=1 python3 $Z/silnice.py $D /tmp/domy1m.bin
python3 $Z/vyrovnani.py $D /tmp/S.pkl /tmp/domy1m.bin /tmp/mostovky.bin
python3 $Z/mosty-okoli.py $D /tmp/S.pkl /tmp/mostovky.bin
python3 $Z/silnice.py $D /tmp/domy1m.bin
PO=1 python3 $Z/propady.py $D /tmp/S.pkl /tmp/po.json > /tmp/propady.txt; head -2 /tmp/propady.txt
