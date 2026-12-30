#!/usr/bin/env bash
set -eu
docker ps -a --filter label=dkp.lab=c131b
docker network ls --filter label=dkp.lab=c131b
docker volume ls --filter label=dkp.lab=c131b
docker images --filter label=dkp.lab=c131b
if [ "${1:-}" != --yes ]; then
  echo "Xem lại danh sách rồi chạy bash cleanup.sh --yes / Review the list then run bash cleanup.sh --yes"
  exit 0
fi
for type in container network volume; do
  case $type in
    container) names=$(docker ps -a --filter label=dkp.lab=c131b --format '{{.Names}}') ;;
    *) names=$(docker "$type" ls --filter label=dkp.lab=c131b --format '{{.Name}}') ;;
  esac
  for name in $names; do
    case "$name" in dkp-c131b|dkp-c131b-*) ;; *) continue ;; esac
    field='{{index .Labels "dkp.lab"}}'
    if [ "$type" = container ]; then field='{{index .Config.Labels "dkp.lab"}}'; fi
    [ "$(docker "$type" inspect "$name" -f "$field")" = c131b ] || continue
    case $type in
      container) docker rm -f "$name" ;;
      *) docker "$type" rm "$name" ;;
    esac
  done
done
