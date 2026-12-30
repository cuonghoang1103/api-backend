#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c51a)$(docker images -q --filter 'reference=dkp-c51a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c51a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c51a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục book của lần trước được đổi tên, không bị xoá / An older book folder is renamed, not deleted
[ ! -e book ] || mv book "book-cu-$(date +%H%M%S)"
# 2. Hai stage, mỗi stage ghi lại giờ nó chạy / Two stages, each writes down when it ran
mkdir -p book
printf 'river\nmoon\nbridge\n' > book/titles.txt
cat > book/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS catalog
COPY titles.txt /titles.txt
RUN sort /titles.txt > /catalog.txt && date -u '+%F %T' > /catalog-time

FROM alpine:3.20 AS stamp
RUN date -u '+%F %T' > /stamp-time

FROM alpine:3.20
COPY --from=catalog /catalog.txt /catalog-time /
COPY --from=stamp /stamp-time /
CMD ["sh", "-c", "echo \"catalog $(cat /catalog-time)\"; echo \"stamp   $(cat /stamp-time)\""]
DOCKER
docker build --label dkp.lab=c51a -q -t dkp-c51a:old book
docker run --rm dkp-c51a:old
sleep 2
