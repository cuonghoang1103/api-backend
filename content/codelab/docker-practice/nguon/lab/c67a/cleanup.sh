#!/usr/bin/env bash
set -eu
docker ps -a --filter label=dkp.lab=c67a
docker images --filter label=dkp.lab=c67a
if [ "${1:-}" != --yes ]; then
  echo "Chưa xoá gì. Kiểm danh sách rồi chạy bash cleanup.sh --yes"
  echo "Preview only. Check the list, then run bash cleanup.sh --yes"
  exit 0
fi
for anh in dkp-c67a:test dkp-c67a:prod; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || continue
  if [ "$nhan" = c67a ]; then docker image rm "$anh"; fi
done
