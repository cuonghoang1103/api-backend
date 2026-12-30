#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker ps -a --filter label=dkp.lab=c75b
docker network ls --filter label=dkp.lab=c75b
docker volume ls --filter label=dkp.lab=c75b

if [ "${1:-}" != --yes ]; then
  echo "Chưa xoá gì / Preview only. bash cleanup.sh --yes"
  exit 0
fi
for ten in $(docker ps -a --format '{{.Names}}' --filter label=dkp.lab=c75b); do
  case "$ten" in dkp-c75b|dkp-c75b-*) ;; *) continue ;; esac
  nhan=$(docker container inspect "$ten" --format '{{index .Config.Labels "dkp.lab"}}') || exit 1
  [ "$nhan" = c75b ] || continue
  docker rm -f "$ten"
done
for ten in $(docker network ls --format '{{.Name}}' --filter label=dkp.lab=c75b); do
  case "$ten" in dkp-c75b|dkp-c75b-*) ;; *) continue ;; esac
  nhan=$(docker network inspect "$ten" --format '{{index .Labels "dkp.lab"}}') || exit 1
  [ "$nhan" = c75b ] || continue
  docker network rm "$ten"
done
for ten in $(docker volume ls --format '{{.Name}}' --filter label=dkp.lab=c75b); do
  case "$ten" in dkp-c75b|dkp-c75b-*) ;; *) continue ;; esac
  nhan=$(docker volume inspect "$ten" --format '{{index .Labels "dkp.lab"}}') || exit 1
  [ "$nhan" = c75b ] || continue
  docker volume rm "$ten"
done
