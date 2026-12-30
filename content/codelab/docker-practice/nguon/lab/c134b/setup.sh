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
if [ -n "$(docker ps -aq --filter name=dkp-c134b)$(docker network ls -q --filter name=dkp-c134b)$(docker volume ls -q --filter name=dkp-c134b)$(docker images -q --filter 'reference=dkp-c134b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c134b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c134b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Kho mã của cả nhóm, và bản lấy về trên Windows / The team's repository, and a checkout as Windows makes it
command -v git >/dev/null || { echo "Bài này cần git trên máy bạn / This lab needs git on your machine"; exit 1; }
rm -rf team laptop-win
git init -q -b main team
cd team
git config user.name practice
git config user.email practice@example.com
git config core.autocrlf false
printf '#!/bin/sh\necho "labels printed: $1"\n' > print.sh
printf 'Run print.sh in the container.\n' > README.txt
chmod +x print.sh
git add . && git commit -qm 'label printer'
cd ..
# 3. checkout.sh lấy mã về đúng như Git trên Windows / checkout.sh gets the code the way Git for Windows does
cat > checkout.sh <<'TXT'
rm -rf laptop-win
git clone -q -c core.autocrlf=true team laptop-win
docker run --rm --name dkp-c134b-run --label dkp.lab=c134b -v "$PWD/laptop-win:/w:ro" alpine:3.20 /w/print.sh 12
TXT
bash checkout.sh || true
