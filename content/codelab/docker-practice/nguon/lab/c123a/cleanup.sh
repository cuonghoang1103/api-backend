#!/usr/bin/env bash
set -eu
docker ps -a --filter label=dkp.lab=c123a
docker network ls --filter label=dkp.lab=c123a
docker volume ls --filter label=dkp.lab=c123a
docker images --filter label=dkp.lab=c123a
if [ "${1:-}" != --yes ]; then
  echo "Xem lại danh sách rồi chạy bash cleanup.sh --yes / Review the list then run bash cleanup.sh --yes"
  exit 0
fi
for type in container network volume; do
  case $type in
    container) names=$(docker ps -a --filter label=dkp.lab=c123a --format '{{.Names}}') ;;
    *) names=$(docker "$type" ls --filter label=dkp.lab=c123a --format '{{.Name}}') ;;
  esac
  for name in $names; do
    case "$name" in dkp-c123a|dkp-c123a-*) ;; *) continue ;; esac
    field='{{index .Labels "dkp.lab"}}'
    if [ "$type" = container ]; then field='{{index .Config.Labels "dkp.lab"}}'; fi
    [ "$(docker "$type" inspect "$name" -f "$field")" = c123a ] || continue
    case $type in
      container) docker rm -f "$name" ;;
      *) docker "$type" rm "$name" ;;
    esac
  done
done
