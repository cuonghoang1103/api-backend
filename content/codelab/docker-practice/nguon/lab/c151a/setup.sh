#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
[ -d api ] || mkdir api
[ -d web ] || mkdir web
cat > docker-bake.hcl <<'END_FILE'
variable "TAG" {
  default = "1"
}
group "default" {
  targets = ["api"]
}
target "_common" {
  platforms = ["linux/amd64", "linux/arm64"]
}
target "api" {
  inherits = ["_common"]
  context = "./api"
  tags = ["dkp-c151a-api:${TAG}"]
}
target "web" {
  context = "./web"
  tags = ["dkp-c151a-web:${TAG}"]
}
END_FILE
