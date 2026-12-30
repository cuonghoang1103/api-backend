#!/usr/bin/env bash
set -eu
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Missing image or Docker is down. Run: docker pull $anh"
  exit 1
}
for tag in dkp-c41b:ok; do
  if nhan=$(docker image inspect "$tag" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null); then
    [ "$nhan" = c41b ] || { echo "Giữ $tag vì thiếu nhãn / Foreign image: $tag"; exit 1; }
  fi
done
mkdir ctx
mkdir ctx/public
printf '%s\n' 'ready' > ctx/public/open
printf '%s\n' 'draft' > ctx/notes.log
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
WORKDIR /desk
COPY . .
CMD ["find",".","-type","f"]
EOF
