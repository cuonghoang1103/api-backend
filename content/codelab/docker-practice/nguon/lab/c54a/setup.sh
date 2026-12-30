#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c54a)$(docker images -q --filter 'reference=dkp-c54a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c54a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c54a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục label của lần trước được đổi tên, không bị xoá / An older label folder is renamed, not deleted
[ ! -e label ] || mv label "label-cu-$(date +%H%M%S)"
# 2. Stage prep nặng, stage cuối chỉ lấy một dòng / A heavy first stage, a tiny result
mkdir -p label
cat > label/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS prep
RUN head -c 4000000 /dev/urandom > /raw.bin
RUN sha256sum /raw.bin | cut -c1-12 > /label.txt

FROM alpine:3.20
COPY --from=prep /label.txt /label.txt
CMD ["cat", "/label.txt"]
DOCKER
[ ! -e cache-label ] || mv cache-label "cache-label-cu-$(date +%H%M%S)"
