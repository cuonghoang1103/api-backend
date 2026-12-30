#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c45a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c45a ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
cat ctx/Dockerfile | grep -Fq 'FROM scratch' || fail "Thiếu scratch" "Use scratch"
cat ctx/Dockerfile | grep -Fq 'COPY --from=certs /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt' || fail "Thiếu bộ chứng chỉ" "Copy the CA bundle"
[ "$(docker image inspect dkp-c45a:ok --format '{{len .RootFS.Layers}}')" = "2" ] || fail "Cần đúng hai tầng" "Expected two layers"
echo ĐẠT
