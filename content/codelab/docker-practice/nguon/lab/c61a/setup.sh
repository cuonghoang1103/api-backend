#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c61a)$(docker images -q --filter 'reference=dkp-c61a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c61a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c61a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục race của lần trước được đổi tên, không bị xoá / An older race folder is renamed, not deleted
[ ! -e race ] || mv race "race-cu-$(date +%H%M%S)"
# 2. Có phép kiểm, nhưng lượt dựng mặc định không chạy tới nó / There is a test that nobody runs
mkdir -p race
printf '9\n10\n2\n' > race/numbers.txt
printf '2\n9\n10\n' > race/expected.txt
cat > race/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS prep
COPY numbers.txt /numbers.txt
RUN sort /numbers.txt > /out.txt

FROM prep AS test
COPY expected.txt /expected.txt
RUN cmp /out.txt /expected.txt

FROM alpine:3.20
COPY --from=prep /out.txt /out.txt
CMD ["cat", "/out.txt"]
DOCKER
docker build --label dkp.lab=c61a -q -t dkp-c61a:old race
docker run --rm dkp-c61a:old
