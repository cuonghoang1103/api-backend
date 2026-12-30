#!/usr/bin/env bash
set -eu
docker ps -a --filter label=dkp.lab=c64b
docker images --filter label=dkp.lab=c64b
if [ "${1:-}" != --yes ]; then
  echo "Chưa xoá gì. Kiểm danh sách rồi chạy bash cleanup.sh --yes"
  echo "Preview only. Check the list, then run bash cleanup.sh --yes"
  exit 0
fi
for ten in dkp-c64b-job; do
  nhan=$(docker container inspect "$ten" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || continue
  if [ "$nhan" = c64b ]; then docker rm -f "$ten"; fi
done
for anh in dkp-c64b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || continue
  if [ "$nhan" = c64b ]; then docker image rm "$anh"; fi
done
