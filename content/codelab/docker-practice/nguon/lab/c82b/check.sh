#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(docker port dkp-c82b-game 7000/tcp)" = 127.0.0.1:28205 ] || fail 'Kiểm TCP / Check TCP'
[ "$(docker port dkp-c82b-game 7000/udp)" = 127.0.0.1:28205 ] || fail 'Kiểm UDP / Check UDP'
docker port dkp-c82b-game | cmp - ports.txt || fail 'Sai ports.txt / Check ports.txt'
[ "$(docker inspect dkp-c82b-game -f '{{index .Config.Labels "dkp.lab"}}')" = c82b ] || fail 'Kiểm tra nhãn game / Check game label'
echo ĐẠT
