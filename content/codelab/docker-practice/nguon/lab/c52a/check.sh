#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c52a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c52a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
cat ctx/Dockerfile | grep -Fq 'COPY prices' || fail "Chép riêng giá" "Copy prices alone"
[ "$(awk '/^RUN sort/{r=1} /^COPY notes/{print r}' ctx/Dockerfile)" = "1" ] || fail "Dời ghi chú xuống" "Move notes down"
[ "$(docker run --rm --pull=never --name dkp-c52a-run --label dkp.lab=c52a dkp-c52a:ok)" = '1
2
sale' ] || fail "Sai giá hoặc ghi chú" "Check output"
echo ĐẠT
