#!/usr/bin/env bash
set -eu
cat > docker-bake.hcl <<'TXT'
variable "TAG" {
  default = "dev"
}

group "default" {
  targets = ["api", "web"]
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
  tags     = ["dkp-c151a:web-${TAG}"]
}
TXT
TAG=3.1 docker buildx bake --print
TAG=3.1 docker buildx bake
