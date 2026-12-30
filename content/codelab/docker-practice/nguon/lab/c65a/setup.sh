#!/usr/bin/env bash
set -eu
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Missing image or Docker is down. Run: docker pull $anh"
  exit 1
}
for tag in dkp-c65a:ok; do
  if nhan=$(docker image inspect "$tag" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null); then
    [ "$nhan" = c65a ] || { echo "Giữ $tag vì thiếu nhãn / Foreign image: $tag"; exit 1; }
  fi
done
mkdir ctx
cat > ctx/list <<'EOF'
one tiny 1 /app/tiny
one tiny-tools 2 /tools/extra
two tiny 2 /tools/tiny
EOF
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
COPY list /list
CMD ["cat","/list"]
EOF
