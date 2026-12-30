#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c124b)$(docker images -q --filter 'reference=dkp-c124b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c124b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c124b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Bảng cước nằm ngay đó mà bản dựng nói không thấy / The rate table is right there, the build says it is not
mkdir -p rates
echo 'parcel,8' > rates/rates.csv
echo 'parcel,3' > rates/draft.csv
echo '*.csv' > rates/.dockerignore
cat > rates/Dockerfile <<'DOCKER'
FROM alpine:3.20
WORKDIR /input
COPY . .
COPY rates.csv /rates.csv
CMD ["cat", "/rates.csv"]
DOCKER
docker build --label dkp.lab=c124b --progress=plain -t dkp-c124b:final rates > failed.txt 2>&1 || echo "The build failed, its log is in failed.txt"
