#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c61b:dev dkp-c61b:prod; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c61b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(docker run --rm --pull=never --name dkp-c61b-run --label dkp.lab=c61b dkp-c61b:dev cat /out /sample)" = 'result
sample' ] || fail "Dev thiếu tệp" "Check dev"
[ "$(docker run --rm --pull=never --name dkp-c61b-run --label dkp.lab=c61b dkp-c61b:prod)" = "result" ] || fail "Prod thiếu kết quả" "Check prod"
docker run --rm --pull=never --name dkp-c61b-run --label dkp.lab=c61b dkp-c61b:prod test ! -e /sample || fail "Prod còn mẫu" "Remove sample"
echo ĐẠT
