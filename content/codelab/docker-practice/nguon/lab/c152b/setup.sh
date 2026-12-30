#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
cat > compose.yaml <<'END_FILE'
name: dkp-c152b
services:
  app:
    image: alpine:3.20
    labels: {dkp.lab: c152b}
    pull_policy: never
    user: "0:0"
    cap_drop: [CHOWN]
    read_only: false
    security_opt: ["no-new-privileges:true"]
networks:
  default:
    name: dkp-c152b-net
    labels: {dkp.lab: c152b}
END_FILE
