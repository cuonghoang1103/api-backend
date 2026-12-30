#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c61a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c61a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
cat ctx/Dockerfile | grep -Fq 'RUN false' || fail "Giữ phép kiểm hỏng" "Keep failing test"
cat ctx/Dockerfile | grep -Fq 'COPY --from=prep' || fail "Sai nguồn" "Use prep"
[ "$(docker run --rm --pull=never --name dkp-c61a-run --label dkp.lab=c61a dkp-c61a:ok)" = "ready" ] || fail "Thiếu nhãn" "Missing label"
echo ĐẠT
