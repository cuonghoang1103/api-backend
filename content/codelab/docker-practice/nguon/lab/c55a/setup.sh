#!/usr/bin/env bash
set -eu
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Missing image or Docker is down. Run: docker pull $anh"
  exit 1
}
for tag in dkp-c55a:ok; do
  if nhan=$(docker image inspect "$tag" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null); then
    [ "$nhan" = c55a ] || { echo "Giữ $tag vì thiếu nhãn / Foreign image: $tag"; exit 1; }
  fi
done
mkdir ctx
printf '%s\n' 'card' > ctx/card
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
RUN echo "$SOURCE"
COPY $SOURCE /card
CMD ["cat","/card"]
EOF
