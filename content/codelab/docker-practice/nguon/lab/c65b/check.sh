#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c65b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c65b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
for level in HIGH CRITICAL; do
  printf 'MEDIUM fixed\n%s fixed\n' "$level" | docker run --rm --pull=never --name dkp-c65b-run --label dkp.lab=c65b -i dkp-c65b:ok
  [ "$?" = 1 ] || fail "Chưa chặn $level" "Must block $level"
done
printf 'HIGH open\nCRITICAL open\nLOW fixed\nMEDIUM fixed\n' | docker run --rm --pull=never --name dkp-c65b-run --label dkp.lab=c65b -i dkp-c65b:ok || fail "Chặn quá rộng" "Gate too broad"
echo ĐẠT
