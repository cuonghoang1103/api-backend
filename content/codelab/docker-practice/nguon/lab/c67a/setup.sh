#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c67a)$(docker images -q --filter 'reference=dkp-c67a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c67a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c67a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục tariff của lần trước được đổi tên, không bị xoá / An older tariff folder is renamed, not deleted
[ ! -e tariff ] || mv tariff "tariff-cu-$(date +%H%M%S)"
# 2. Một stage, tệp thử nằm trong ảnh, chạy bằng root / One stage, test data inside, runs as root
mkdir -p tariff
printf 'zone C 90\nzone A 30\nzone B 60\n' > tariff/raw.txt
printf 'zone A 30\nzone B 60\nzone C 90\n' > tariff/expected.txt
head -c 3000000 /dev/urandom > tariff/fixtures.bin
cat > tariff/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY . /src
RUN sort /src/raw.txt > /tariff.txt
CMD ["cat", "/tariff.txt"]
DOCKER
docker build --label dkp.lab=c67a -q -t dkp-c67a:old tariff
