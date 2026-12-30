#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
printf '#!/bin/sh\r\necho OK\r\n' > start.sh
cat > .gitattributes <<'END_FILE'
*.sh text eol=crlf
END_FILE
