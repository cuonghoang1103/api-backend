#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c141a)$(docker network ls -q --filter name=dkp-c141a)$(docker volume ls -q --filter name=dkp-c141a)$(docker images -q --filter 'reference=dkp-c141a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c141a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c141a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Danh sách khách mời, và script mượn lệnh sort của Alpine / A guest list and a script that borrows sort from Alpine
mkdir -p 'wedding guests'
cat > 'wedding guests/guests.txt' <<'TXT'
Trang, table 4
Bao, table 2
Trang, table 4
Kim, table 1
TXT
cat > sort.sh <<'TXT'
cd "wedding guests"
docker run -it --name dkp-c141a-sort --label dkp.lab=c141a -v $PWD:/w -w /w alpine:3.20 sort -u guests.txt -o seated.txt
TXT
bash sort.sh < /dev/null || true
