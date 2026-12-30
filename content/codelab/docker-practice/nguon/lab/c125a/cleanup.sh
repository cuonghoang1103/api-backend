#!/usr/bin/env bash
# bash cleanup.sh        chỉ xem những gì sẽ xoá / preview only
# bash cleanup.sh --yes  xoá thật / delete
set -eu
docker ps -a --filter label=dkp.lab=c125a
docker network ls --filter label=dkp.lab=c125a
docker images -a --filter label=dkp.lab=c125a
if [ "${1:-}" != --yes ]; then
  echo "Chưa xoá gì. Đọc lại danh sách, đúng rồi thì chạy: bash cleanup.sh --yes"
  echo "Nothing deleted yet. Check the list, then run: bash cleanup.sh --yes"
  exit 0
fi
for ten in $(docker ps -a --filter label=dkp.lab=c125a --format '{{.Names}}'); do docker rm -f -v "$ten"; done
con=$(docker ps -a --filter name=dkp-c125a --format '{{.Names}}')
[ -z "$con" ] || printf '%s\n' "Các container dưới đây thiếu nhãn dkp.lab=c125a nên được giữ lại. Của bạn thì tự xoá bằng docker rm -f:" "These have no lab label and stay. If they are yours, remove them with docker rm -f:" "$con"
for ten in $(docker network ls --filter label=dkp.lab=c125a --format '{{.Name}}'); do docker network rm "$ten"; done
for ma in $(docker images -aq --filter label=dkp.lab=c125a | sort -u); do docker image rm -f "$ma"; done
