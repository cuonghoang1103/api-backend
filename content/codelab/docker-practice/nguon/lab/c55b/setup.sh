#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c55b)$(docker images -q --filter 'reference=dkp-c55b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c55b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c55b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục pair của lần trước được đổi tên, không bị xoá / An older pair folder is renamed, not deleted
[ ! -e pair ] || mv pair "pair-cu-$(date +%H%M%S)"
# 2. Hai việc, việc sau đọc nhờ kết quả của việc trước / Two jobs, the second reads the first for no reason
mkdir -p pair
cat > pair/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS left
RUN sleep 3 && echo "label A" > /left.txt

FROM alpine:3.20 AS right
COPY --from=left /left.txt /unused.txt
RUN sleep 3 && echo "label B" > /right.txt

FROM alpine:3.20
COPY --from=left /left.txt /
COPY --from=right /right.txt /
CMD ["cat", "/left.txt", "/right.txt"]
DOCKER
