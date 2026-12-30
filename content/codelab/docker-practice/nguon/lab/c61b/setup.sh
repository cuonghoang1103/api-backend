#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c61b)$(docker images -q --filter 'reference=dkp-c61b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c61b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c61b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục tool của lần trước được đổi tên, không bị xoá / An older tool folder is renamed, not deleted
[ ! -e tool ] || mv tool "tool-cu-$(date +%H%M%S)"
# 2. Một stage duy nhất, đồ thử nghiệm nằm lẫn trong ảnh giao / One stage, samples and all
mkdir -p tool/samples
echo 'echo "report ready"' > tool/report.sh
echo "row 1" > tool/samples/orders.csv
cat > tool/Dockerfile <<'DOCKER'
FROM alpine:3.20
WORKDIR /app
COPY report.sh ./
COPY samples ./samples
CMD ["sh", "report.sh"]
DOCKER
