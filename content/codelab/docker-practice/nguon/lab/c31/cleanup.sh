#!/usr/bin/env bash
# bash cleanup.sh        chỉ xem những gì sẽ xoá / preview only
# bash cleanup.sh --yes  xoá thật / delete
set -eu
docker images --filter 'reference=dkp-c31'
docker images --filter 'reference=dkp-c31.example:5000/shop/api'
if [ "${1:-}" != --yes ]; then
  echo "Chưa xoá gì. Đọc lại danh sách, đúng rồi thì chạy: bash cleanup.sh --yes"
  echo "Nothing deleted yet. Check the list, then run: bash cleanup.sh --yes"
  exit 0
fi
for anh in dkp-c31:v1 dkp-c31.example:5000/shop/api:rc2; do
  if docker image inspect "$anh" >/dev/null 2>&1; then docker image rm "$anh"; fi
done
