#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c44b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c44b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
cat ctx/Dockerfile | grep -Fq 'type=secret,id=permit,required=true' || fail "Thiếu điểm gắn bắt buộc" "Use required secret mount"
[ "$(docker run --rm --pull=never --name dkp-c44b-run --label dkp.lab=c44b dkp-c44b:ok)" = "approved" ] || fail "Thiếu kết quả" "Missing approval"
[ "$(docker run --rm --pull=never --name dkp-c44b-run --label dkp.lab=c44b dkp-c44b:ok test ! -e /run/secrets/permit && echo ok)" = "ok" ] || fail "Tệp còn trong ảnh" "File still present"
echo ĐẠT
