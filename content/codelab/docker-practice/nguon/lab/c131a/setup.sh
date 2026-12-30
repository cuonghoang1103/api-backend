#!/usr/bin/env bash
set -eu
for anh in node:22-alpine; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
mkdir -p .devcontainer
cat > .devcontainer/devcontainer.json <<'END_FILE'
{
  "image": "node:22-bookworm-slim",
  "runArgs": ["--name","dkp-c131a","--label","dkp.lab=c131a"],
  "forwardPorts": [3000]
}
END_FILE
