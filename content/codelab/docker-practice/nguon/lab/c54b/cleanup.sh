#!/usr/bin/env bash
set -eu
docker ps -a --filter label=dkp.lab=c54b
docker images --filter label=dkp.lab=c54b
if [ -f dkp-c54b-cache/index.json ]; then echo "dkp-c54b-cache/ (OCI)"; fi
if [ "${1:-}" != --yes ]; then
  echo "Chưa xoá gì. Kiểm danh sách rồi chạy bash cleanup.sh --yes"
  echo "Preview only. Check the list, then run bash cleanup.sh --yes"
  exit 0
fi
for anh in dkp-c54b:seed dkp-c54b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || continue
  if [ "$nhan" = c54b ]; then docker image rm "$anh"; fi
done
if [ -f dkp-c54b-owner ] && [ "$(cat dkp-c54b-owner)" = dkp.lab=c54b ] && [ -f dkp-c54b-cache/index.json ] && [ -d dkp-c54b-cache/blobs/sha256 ] && [ ! -L dkp-c54b-cache ]; then
  rm -r dkp-c54b-cache
  rm dkp-c54b-owner
fi
