#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c115a)$(docker volume ls -q --filter name=dkp-c115a)" ]; then
  echo "Đã có thứ mang tên dkp-c115a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c115a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Hai volume không còn container nào dùng. Tên không nói lên điều gì, phải xem nhãn và nội dung
#    Two volumes without a container. The names say nothing, look at the labels and the contents
docker volume create --label dkp.lab=c115a --label team=finance dkp-c115a-one
docker volume create --label dkp.lab=c115a --label team=lab dkp-c115a-two
docker run --rm --name dkp-c115a-fill --label dkp.lab=c115a -v dkp-c115a-one:/one -v dkp-c115a-two:/two alpine:3.20 sh -c 'echo "invoices 2026" > /one/ledger.csv; echo test > /two/scratch.tmp'
