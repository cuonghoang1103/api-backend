#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in redis:8-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c142a)$(docker network ls -q --filter name=dkp-c142a)$(docker volume ls -q --filter name=dkp-c142a)$(docker images -q --filter 'reference=dkp-c142a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c142a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c142a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Redis giữ mã đăng nhập, ba mã đã được gửi / Redis keeps login codes, three of them have been sent
docker run -d --name dkp-c142a-redis --label dkp.lab=c142a --tmpfs /data:size=32m redis:8-alpine >/dev/null
until docker exec dkp-c142a-redis redis-cli ping 2>/dev/null | grep -q PONG; do sleep 0.3; done
cat > send-code.sh <<'TXT'
# bash send-code.sh <name> <code>   ghi mã đăng nhập mới / store a new login code
docker exec dkp-c142a-redis redis-cli SET "code:$1" "$2"
TXT
docker exec dkp-c142a-redis redis-cli SET code:linh 4821 EX 60 >/dev/null
for x in 'linh 5930' 'minh 7714' 'thao 2046'; do bash send-code.sh $x >/dev/null; done
