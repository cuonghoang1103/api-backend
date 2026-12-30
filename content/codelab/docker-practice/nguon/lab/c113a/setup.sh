#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c113a)" ]; then
  echo "Đã có thứ mang tên dkp-c113a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c113a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Bộ quét in 30000 dòng đánh số, container old không có giới hạn log
#    The scanner prints 30000 numbered lines, the container old has no log limit
cat > scan.sh <<'TXT'
i=0
while [ $i -lt 30000 ]; do
  i=$((i+1))
  printf '%05d scanned shelf %0100d\n' $i $i
done
TXT
docker run --name dkp-c113a-old --label dkp.lab=c113a --log-driver json-file -v "$PWD/scan.sh:/scan.sh:ro" alpine:3.20 sh /scan.sh > /dev/null
docker logs dkp-c113a-old | wc -c
