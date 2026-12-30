#!/usr/bin/env bash
set -eu
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Missing image or Docker is down. Run: docker pull $anh"
  exit 1
}
for tag in dkp-c67a:test dkp-c67a:prod; do
  if nhan=$(docker image inspect "$tag" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null); then
    [ "$nhan" = c67a ] || { echo "Giữ $tag vì thiếu nhãn / Foreign image: $tag"; exit 1; }
  fi
done
mkdir ctx
cat > ctx/prices <<'EOF'
3
1
2
EOF
cat > ctx/expected <<'EOF'
1
2
3
EOF
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20 AS prep
COPY prices /prices
RUN dd if=/dev/zero of=/fixture bs=1024 count=512 && sort /prices > /out
EOF
