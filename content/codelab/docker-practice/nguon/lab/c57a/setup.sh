#!/usr/bin/env bash
set -eu
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Missing image or Docker is down. Run: docker pull $anh"
  exit 1
}
for tag in dkp-c57a:ok; do
  if nhan=$(docker image inspect "$tag" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null); then
    [ "$nhan" = c57a ] || { echo "Giữ $tag vì thiếu nhãn / Foreign image: $tag"; exit 1; }
  fi
done
mkdir ctx
cat > ctx/prices <<'EOF'
3
1
2
EOF
printf '%s\n' 'summer' > ctx/description
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
COPY . /data/
RUN sort /data/prices > /sorted
CMD ["cat","/sorted","/data/description"]
EOF
