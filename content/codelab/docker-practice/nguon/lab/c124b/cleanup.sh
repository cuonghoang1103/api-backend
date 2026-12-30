#!/usr/bin/env bash
set -eu
docker ps -a --filter label=dkp.lab=c124b
docker network ls --filter label=dkp.lab=c124b
docker volume ls --filter label=dkp.lab=c124b
docker images --filter label=dkp.lab=c124b
if [ "${1:-}" != --yes ]; then
  echo "Xem lại danh sách rồi chạy bash cleanup.sh --yes / Review the list then run bash cleanup.sh --yes"
  exit 0
fi
for type in container network volume; do
  case $type in
    container) names=$(docker ps -a --filter label=dkp.lab=c124b --format '{{.Names}}') ;;
    *) names=$(docker "$type" ls --filter label=dkp.lab=c124b --format '{{.Name}}') ;;
  esac
  for name in $names; do
    case "$name" in dkp-c124b|dkp-c124b-*) ;; *) continue ;; esac
    field='{{index .Labels "dkp.lab"}}'
    if [ "$type" = container ]; then field='{{index .Config.Labels "dkp.lab"}}'; fi
    [ "$(docker "$type" inspect "$name" -f "$field")" = c124b ] || continue
    case $type in
      container) docker rm -f "$name" ;;
      *) docker "$type" rm "$name" ;;
    esac
  done
done
for anh in dkp-c124b:final; do
  nhan=$(docker image inspect "$anh" -f '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || continue
  if [ "$nhan" = c124b ]; then docker image rm "$anh"; fi
done
