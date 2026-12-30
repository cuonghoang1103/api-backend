#!/usr/bin/env bash
# bash cleanup.sh        chỉ xem những gì sẽ xoá / preview only
# bash cleanup.sh --yes  xoá thật / delete
set -eu
docker ps -a --filter label=dkp.lab=c32a
docker images --filter 'reference=dkp-c32a'
if [ "${1:-}" != --yes ]; then
  echo "Chưa xoá gì. Đọc lại danh sách, đúng rồi thì chạy: bash cleanup.sh --yes"
  echo "Nothing deleted yet. Check the list, then run: bash cleanup.sh --yes"
  exit 0
fi
for ten in dkp-c32a-app; do
  nhan=$(docker container inspect "$ten" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || continue
  if [ "$nhan" = c32a ]; then docker rm -f "$ten"
  else echo "Giữ $ten vì thiếu nhãn dkp.lab=c32a / kept, no lab label"; fi
done
for anh in dkp-c32a:v1 dkp-c32a:latest; do
  if docker image inspect "$anh" >/dev/null 2>&1; then docker image rm "$anh"; fi
done
