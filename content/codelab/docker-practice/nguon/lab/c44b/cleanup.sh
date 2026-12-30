#!/usr/bin/env bash
# bash cleanup.sh        chỉ xem những gì sẽ xoá / preview only
# bash cleanup.sh --yes  xoá thật / delete
set -eu
docker ps -a --filter label=dkp.lab=c44b
docker images -a --filter label=dkp.lab=c44b
if [ "${1:-}" != --yes ]; then
  echo "Chưa xoá gì. Đọc lại danh sách, đúng rồi thì chạy: bash cleanup.sh --yes"
  echo "Nothing deleted yet. Check the list, then run: bash cleanup.sh --yes"
  exit 0
fi
for ten in $(docker ps -a --filter label=dkp.lab=c44b --format '{{.Names}}'); do docker rm -f -v "$ten"; done
for ma in $(docker images -aq --filter label=dkp.lab=c44b | sort -u); do docker image rm -f "$ma"; done
con=$(docker ps -a --filter name=dkp-c44b --format '{{.Names}}'; docker images --filter 'reference=dkp-c44b:*' --format '{{.Repository}}:{{.Tag}}')
[ -z "$con" ] || printf '%s\n' "Những thứ dưới đây thiếu nhãn dkp.lab=c44b nên được giữ lại. Của bạn thì tự xoá bằng docker rm -f hoặc docker image rm:" "These have no lab label and stay. If they are yours, remove them with docker rm -f or docker image rm:" "$con"
