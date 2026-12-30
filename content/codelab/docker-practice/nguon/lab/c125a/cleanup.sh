#!/usr/bin/env bash
set -eu
docker ps -a --filter label=dkp.lab=c125a
docker network ls --filter label=dkp.lab=c125a
docker volume ls --filter label=dkp.lab=c125a
docker images --filter label=dkp.lab=c125a
if [ "${1:-}" != --yes ]; then
  echo "Xem lại danh sách rồi chạy bash cleanup.sh --yes / Review the list then run bash cleanup.sh --yes"
  exit 0
fi
for type in container network volume; do
  case $type in
    container) names=$(docker ps -a --filter label=dkp.lab=c125a --format '{{.Names}}') ;;
    *) names=$(docker "$type" ls --filter label=dkp.lab=c125a --format '{{.Name}}') ;;
  esac
  for name in $names; do
    case "$name" in dkp-c125a|dkp-c125a-*) ;; *) continue ;; esac
    field='{{index .Labels "dkp.lab"}}'
    if [ "$type" = container ]; then field='{{index .Config.Labels "dkp.lab"}}'; fi
    [ "$(docker "$type" inspect "$name" -f "$field")" = c125a ] || continue
    case $type in
      container) docker rm -f "$name" ;;
      *) docker "$type" rm "$name" ;;
    esac
  done
done
for anh in dkp-c125a:v1 dkp-c125a:v2; do
  nhan=$(docker image inspect "$anh" -f '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || continue
  if [ "$nhan" = c125a ]; then docker image rm "$anh"; fi
done
