#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c62b)$(docker images -q --filter 'reference=dkp-c62b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c62b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c62b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục api của lần trước được đổi tên, không bị xoá / An older api folder is renamed, not deleted
[ ! -e api ] || mv api "api-cu-$(date +%H%M%S)"
# 2. Engine giả, chỉ có tên tệp giống thật / Made-up engine files, only their names are real
mkdir -p api
cat > api/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS build
RUN mkdir /engine && touch /engine/libquery_engine-debian-openssl-3.0.x.so.node

FROM alpine:3.20
COPY --from=build /engine /engine
COPY check-engine.sh /check-engine.sh
CMD ["ls", "/engine"]
DOCKER
cat > api/check-engine.sh <<'TXT'
#!/bin/sh
# exit 0: engine và libc của ảnh hợp nhau / engine and libc fit together
# exit 1: không hợp, hoặc thiếu engine / they do not, or there is no engine
exit 0
TXT
docker build --label dkp.lab=c62b -q -t dkp-c62b:old api
