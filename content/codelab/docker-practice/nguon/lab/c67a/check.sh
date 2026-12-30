#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c67a:test dkp-c67a:prod; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c67a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
cat ctx/Dockerfile | grep -Fq 'RUN cmp' || fail "Thiếu so sánh" "Use cmp"
cat ctx/Dockerfile | grep -Fq 'COPY --from=test' || fail "Lấy kết quả từ test" "Copy from test"
[ "$(docker image inspect dkp-c67a:prod --format '{{.Config.User}}')" = "10001:10001" ] || fail "Sai người dùng" "Check user"
[ "$(docker run --rm --pull=never --name dkp-c67a-run --label dkp.lab=c67a dkp-c67a:prod stat -c %u:%g /out)" = "10001:10001" ] || fail "Sai chủ tệp" "Check ownership"
[ "$(docker run --rm --pull=never --name dkp-c67a-run --label dkp.lab=c67a --read-only --cap-drop=ALL dkp-c67a:prod)" = '1
2
3' ] || fail "Sai danh sách" "Check output"
docker run --rm --pull=never --name dkp-c67a-run --label dkp.lab=c67a dkp-c67a:prod sh -ec 'test ! -e /fixture && test ! -e /prices && test ! -e /expected' || fail "Còn dữ liệu dựng" "Build input remains"
echo ĐẠT
