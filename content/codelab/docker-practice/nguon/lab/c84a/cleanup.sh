#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker ps -a --filter label=dkp.lab=c84a
docker network ls --filter label=dkp.lab=c84a
docker volume ls --filter label=dkp.lab=c84a

if [ "${1:-}" != --yes ]; then
  echo "Chưa xoá gì / Preview only. bash cleanup.sh --yes"
  exit 0
fi
for ten in $(docker ps -a --format '{{.Names}}' --filter label=dkp.lab=c84a); do
  case "$ten" in dkp-c84a|dkp-c84a-*) ;; *) continue ;; esac
  nhan=$(docker container inspect "$ten" --format '{{index .Config.Labels "dkp.lab"}}') || exit 1
  [ "$nhan" = c84a ] || continue
  docker rm -f "$ten"
done
for ten in $(docker network ls --format '{{.Name}}' --filter label=dkp.lab=c84a); do
  case "$ten" in dkp-c84a|dkp-c84a-*) ;; *) continue ;; esac
  nhan=$(docker network inspect "$ten" --format '{{index .Labels "dkp.lab"}}') || exit 1
  [ "$nhan" = c84a ] || continue
  docker network rm "$ten"
done
for ten in $(docker volume ls --format '{{.Name}}' --filter label=dkp.lab=c84a); do
  case "$ten" in dkp-c84a|dkp-c84a-*) ;; *) continue ;; esac
  nhan=$(docker volume inspect "$ten" --format '{{index .Labels "dkp.lab"}}') || exit 1
  [ "$nhan" = c84a ] || continue
  docker volume rm "$ten"
done
