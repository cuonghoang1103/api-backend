#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The image this lab needs, and free names
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
  exit 1
}
if [ -n "$(docker ps -aq --filter name=dkp-c64b)$(docker images -q --filter 'reference=dkp-c64b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c64b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c64b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# Thư mục spool của lần trước được đổi tên, không bị xoá / An older spool folder is renamed, not deleted
[ ! -e spool ] || mv spool "spool-cu-$(date +%H%M%S)"
# 2. Việc in cần một chỗ ghi tạm / The print job needs a place for its temporary page
mkdir -p spool
cat > spool/print.sh <<'TXT'
#!/bin/sh
set -eu
echo "page 1" > /tmp/page
echo "printed: $(cat /tmp/page)"
if echo "x" 2>/dev/null > /app/changed; then echo "the program folder is writable"; else echo "the program folder is read-only"; fi
TXT
cat > spool/Dockerfile <<'DOCKER'
FROM alpine:3.20
WORKDIR /app
COPY print.sh ./
CMD ["sh", "print.sh"]
DOCKER
docker build --label dkp.lab=c64b -q -t dkp-c64b:ok spool
