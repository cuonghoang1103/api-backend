#!/usr/bin/env bash
set -eu
cat > docker-bake.hcl <<'END_FILE'
variable "TAG" {
  default = "1"
}
group "default" {
  targets = ["api", "web"]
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
  inherits = ["_common"]
  context = "./web"
  tags = ["dkp-c151a-web:${TAG}"]
}
END_FILE
