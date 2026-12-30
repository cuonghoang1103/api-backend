#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in nginx:1.27-alpine node:22-alpine redis:8-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c162b)$(docker network ls -q --filter name=dkp-c162b)$(docker volume ls -q --filter name=dkp-c162b)$(docker images -q --filter 'reference=dkp-c162b:*')" ]; then
  echo "Đã có thứ mang tên dkp-c162b từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c162b is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Phần dùng chung đã xong, tệp cho máy chủ còn trống / The shared part is done, the file for the server is still empty
cat > compose.yaml <<'YAML'
name: dkp-c162b

services:
  proxy:
    image: nginx:1.27-alpine
    labels: [dkp.lab=c162b]
  api:
    image: node:22-alpine
    labels: [dkp.lab=c162b]
    init: true
    command: ["node", "-e", "setInterval(() => {}, 1000)"]
  cache:
    image: redis:8-alpine
    labels: [dkp.lab=c162b]
    tmpfs: ["/data:size=20m"]

networks:
  default:
    labels: [dkp.lab=c162b]
YAML
cat > prod.yaml <<'YAML'
# Chỉ dùng trên máy chủ / Only for the server
services:
  proxy: {}
  api: {}
  cache: {}
YAML
cat > look.sh <<'TXT'
# Hỏi Docker xem nó thật sự áp dụng gì / Asks Docker what it really applied
for s in proxy api cache; do
  docker inspect "dkp-c162b-$s-1" -f "$s: memory={{.HostConfig.Memory}} restart={{.HostConfig.RestartPolicy.Name}} log={{index .HostConfig.LogConfig.Config \"max-size\"}}x{{index .HostConfig.LogConfig.Config \"max-file\"}}"
done
TXT
docker compose -f compose.yaml -f prod.yaml up -d
