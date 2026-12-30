#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c52b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c52b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(awk '/^RUN tr/{r=1} /^COPY stamp/{print r}' ctx/Dockerfile)" = "1" ] || fail "Dời stamp xuống" "Move stamp down"
[ "$(docker run --rm --pull=never --name dkp-c52b-run --label dkp.lab=c52b dkp-c52b:ok)" = 'NORTH
day2' ] || fail "Sai lộ trình hoặc ngày" "Check route and date"
echo ĐẠT
