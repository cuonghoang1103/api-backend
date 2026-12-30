#!/usr/bin/env bash
# bash cleanup.sh        chỉ xem những gì sẽ xoá / preview only
# bash cleanup.sh --yes  xoá thật / delete
set -eu
docker ps -a --filter label=dkp.lab=c12
docker images --filter 'reference=dkp-c12'
if [ "${1:-}" != --yes ]; then
  echo "Chưa xoá gì. Đọc lại danh sách, đúng rồi thì chạy: bash cleanup.sh --yes"
  echo "Nothing deleted yet. Check the list, then run: bash cleanup.sh --yes"
  exit 0
fi
for ten in dkp-c12-base; do
  nhan=$(docker container inspect "$ten" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || continue
  if [ "$nhan" = c12 ]; then docker rm -f "$ten"
  else echo "Giữ $ten vì thiếu nhãn dkp.lab=c12 / kept, no lab label"; fi
done
for anh in dkp-c12:motd; do
  if docker image inspect "$anh" >/dev/null 2>&1; then docker image rm "$anh"; fi
done
