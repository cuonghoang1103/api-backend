#!/usr/bin/env bash
set -eu
docker ps -a --filter label=dkp.lab=c51a
docker images --filter label=dkp.lab=c51a
if [ "${1:-}" != --yes ]; then
  echo "Chưa xoá gì. Kiểm danh sách rồi chạy bash cleanup.sh --yes"
  echo "Preview only. Check the list, then run bash cleanup.sh --yes"
  exit 0
fi
for anh in dkp-c51a:one dkp-c51a:two; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || continue
  if [ "$nhan" = c51a ]; then docker image rm "$anh"; fi
done
