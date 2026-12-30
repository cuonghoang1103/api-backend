#!/usr/bin/env bash
set -eu
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Missing image or Docker is down. Run: docker pull $anh"
  exit 1
}
for tag in dkp-c51a:one dkp-c51a:two; do
  if nhan=$(docker image inspect "$tag" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null); then
    [ "$nhan" = c51a ] || { echo "Giữ $tag vì thiếu nhãn / Foreign image: $tag"; exit 1; }
  fi
done
mkdir ctx
printf '%s\n' 'card' > ctx/list
chmod 644 ctx/list
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
COPY list /list
CMD ["ls","-l","/list"]
EOF
