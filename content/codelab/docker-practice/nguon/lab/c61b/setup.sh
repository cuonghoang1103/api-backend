#!/usr/bin/env bash
set -eu
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Missing image or Docker is down. Run: docker pull $anh"
  exit 1
}
for tag in dkp-c61b:dev dkp-c61b:prod; do
  if nhan=$(docker image inspect "$tag" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null); then
    [ "$nhan" = c61b ] || { echo "Giữ $tag vì thiếu nhãn / Foreign image: $tag"; exit 1; }
  fi
done
mkdir ctx
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20 AS base
RUN echo result > /out
FROM alpine:3.20 AS dev
RUN echo sample > /sample
FROM alpine:3.20 AS prod
COPY --from=base /out /out
CMD ["cat","/out"]
EOF
