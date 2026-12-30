#!/usr/bin/env bash
set -eu
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Missing image or Docker is down. Run: docker pull $anh"
  exit 1
}
for tag in dkp-c55b:ok; do
  if nhan=$(docker image inspect "$tag" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null); then
    [ "$nhan" = c55b ] || { echo "Giữ $tag vì thiếu nhãn / Foreign image: $tag"; exit 1; }
  fi
done
mkdir ctx
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
RUN sleep 1 && echo left > /left
FROM alpine:3.20 AS right
COPY --from=0 /left /unused
RUN sleep 1 && echo right > /right
FROM alpine:3.20
COPY --from=0 /left /left
COPY --from=right /right /right
CMD ["cat","/left","/right"]
EOF
