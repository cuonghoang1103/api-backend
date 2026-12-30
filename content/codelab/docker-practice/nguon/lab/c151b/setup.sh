#!/usr/bin/env bash
set -eu
for anh in alpine:3.20; do
  docker image inspect "$anh" >/dev/null 2>&1 || {
    echo "Thiếu ảnh hoặc Docker chưa bật / Missing image or Docker is down"
    echo "docker pull $anh"
    exit 1
  }
done
cat > Dockerfile <<'END_FILE'
# check=error=false
FROM alpine:3.20 as base
ENV APP_ENV production
RUN --mount=type=secret,id=token,env=TOKEN,required=true test -n "$TOKEN"
CMD ["true"]
END_FILE
