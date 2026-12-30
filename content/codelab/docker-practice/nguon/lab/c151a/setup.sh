#!/usr/bin/env bash
set -eu
# 1. Ảnh bài này cần, và tên chưa ai dùng / The images this lab needs, and free names
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Chưa dựng được: máy bạn thiếu ảnh $anh, hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
    echo "Cannot start: the image $anh is missing, or Docker is not running. Run: docker pull $anh"
    exit 1
  }
done
if [ -n "$(docker ps -aq --filter name=dkp-c151a)$(docker network ls -q --filter name=dkp-c151a)$(docker volume ls -q --filter name=dkp-c151a)$(docker images -q --filter 'reference=dkp-c151a:*')" ]; then
  echo "Đã có thứ mang tên dkp-c151a từ lần trước. Hãy chạy: bash cleanup.sh --yes"
  echo "Something named dkp-c151a is left from an earlier try. Run: bash cleanup.sh --yes"
  exit 1
fi
# 2. Hai ảnh của tiệm hoa và một tệp Bake / Two images of a flower shop and one Bake file
for ten in api web; do
  mkdir -p "$ten"
  cat > "$ten/Dockerfile" <<'DOCKER'
FROM alpine:3.20
ARG APP_VERSION=unknown
RUN echo "$APP_VERSION" > /version
CMD ["cat", "/version"]
DOCKER
done
cat > docker-bake.hcl <<'TXT'
variable "TAG" {
  default = "dev"
}

group "default" {
  targets = ["api"]
}

target "_common" {
  args   = { APP_VERSION = TAG }
  labels = { "dkp.lab" = "c151a" }
}

target "api" {
  inherits = ["_common"]
  context  = "api"
  tags     = ["dkp-c151a:api-${TAG}"]
}

target "web" {
  inherits = ["_common"]
  context  = "web"
  tags     = ["dkp-c151a:web-dev"]
}
TXT
