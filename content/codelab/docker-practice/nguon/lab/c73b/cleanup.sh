#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker ps -a --filter label=dkp.lab=c73b
docker network ls --filter label=dkp.lab=c73b
docker volume ls --filter label=dkp.lab=c73b
echo "Thư mục drafts / Restore owner of drafts"
if [ "${1:-}" != --yes ]; then
  echo "Chưa xoá gì / Preview only. bash cleanup.sh --yes"
  exit 0
fi
for ten in $(docker ps -a --format '{{.Names}}' --filter label=dkp.lab=c73b); do
  case "$ten" in dkp-c73b|dkp-c73b-*) ;; *) continue ;; esac
  nhan=$(docker container inspect "$ten" --format '{{index .Config.Labels "dkp.lab"}}') || exit 1
  [ "$nhan" = c73b ] || continue
  docker rm -f "$ten"
done
for ten in $(docker network ls --format '{{.Name}}' --filter label=dkp.lab=c73b); do
  case "$ten" in dkp-c73b|dkp-c73b-*) ;; *) continue ;; esac
  nhan=$(docker network inspect "$ten" --format '{{index .Labels "dkp.lab"}}') || exit 1
  [ "$nhan" = c73b ] || continue
  docker network rm "$ten"
done
for ten in $(docker volume ls --format '{{.Name}}' --filter label=dkp.lab=c73b); do
  case "$ten" in dkp-c73b|dkp-c73b-*) ;; *) continue ;; esac
  nhan=$(docker volume inspect "$ten" --format '{{index .Labels "dkp.lab"}}') || exit 1
  [ "$nhan" = c73b ] || continue
  docker volume rm "$ten"
done
if [ -d drafts ] && [ -f .prepared ]; then
  docker run --label dkp.lab=c73b --name dkp-c73b-return --rm -v "$PWD/drafts:/out" alpine:3.20 sh -c "if test -f /out/result; then chown $(id -u):$(id -g) /out/result; fi; chown $(id -u):$(id -g) /out && chmod 700 /out"
  rm .prepared
fi
