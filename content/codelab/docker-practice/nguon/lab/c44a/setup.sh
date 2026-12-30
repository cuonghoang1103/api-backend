#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c44a)$(docker images -q --filter 'reference=dkp-c44a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c44a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c44a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục press của lần trước được đổi tên, không bị xoá / An older press folder is renamed, not deleted
[ ! -e press ] || mv press "press-cu-$(date +%H%M%S)"
# 2. Số kỳ đang ghi cứng, quầy thì chưa có / The issue number is fixed, the desk is unknown
mkdir -p press
cat > press/Dockerfile <<'DOCKER'
FROM alpine:3.20
RUN echo "issue 1" > /issue.txt
CMD ["sh", "-c", "cat /issue.txt; echo \"desk $DESK\""]
DOCKER
