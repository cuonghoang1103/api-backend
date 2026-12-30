#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c122b)" ]; then
  echo "Đã có thứ mang tên dkp-c122b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c122b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Công cụ tính giá đọc /rates.txt. Lệnh chạy nằm trong run.sh / The pricing tool reads /rates.txt. Its command is in run.sh
echo 'box 260' > rates.txt
cat > run.sh <<'TXT'
docker run --name "dkp-c122b-$1" --label dkp.lab=c122b -v "$PWD/rate.txt:/rates.txt:ro" alpine:3.20 cat /rates.txt
TXT
bash run.sh old || true
