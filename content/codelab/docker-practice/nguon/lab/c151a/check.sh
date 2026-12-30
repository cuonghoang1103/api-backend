#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- '  targets = ["api", "web"]' docker-bake.hcl || fail 'Chọn hai đích' 'Select both targets'
grep -Fxq -- '  context = "./web"' docker-bake.hcl || fail 'Giữ ngữ cảnh web' 'Keep web context'
[ "$(grep -Fc '  inherits = ["_common"]' docker-bake.hcl)" = 2 ] || fail 'Cả hai đích phải kế thừa' 'Both must inherit'
docker buildx bake -f docker-bake.hcl --print > plan.json || fail 'Kiểm HCL' 'Check HCL'
for arch in amd64 arm64; do
  [ "$(grep -Fc "linux/$arch" plan.json)" = 2 ] || fail 'Thiếu nền tảng' 'Missing platform'
done
echo ĐẠT
