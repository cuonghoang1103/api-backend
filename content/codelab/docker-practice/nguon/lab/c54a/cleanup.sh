#!/usr/bin/env bash
set -eu
docker ps -a --filter label=dkp.lab=c54a
docker images --filter label=dkp.lab=c54a
if [ -f dkp-c54a-cache/index.json ]; then echo "dkp-c54a-cache/ (OCI)"; fi
if [ "${1:-}" != --yes ]; then
  echo "Chưa xoá gì. Kiểm danh sách rồi chạy bash cleanup.sh --yes"
  echo "Preview only. Check the list, then run bash cleanup.sh --yes"
  exit 0
fi
for anh in dkp-c54a:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || continue
  if [ "$nhan" = c54a ]; then docker image rm "$anh"; fi
done
if [ -f dkp-c54a-owner ] && [ "$(cat dkp-c54a-owner)" = dkp.lab=c54a ] && [ -f dkp-c54a-cache/index.json ] && [ -d dkp-c54a-cache/blobs/sha256 ] && [ ! -L dkp-c54a-cache ]; then
  rm -r dkp-c54a-cache
  rm dkp-c54a-owner
fi
