#!/usr/bin/env bash
set -eu
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Missing image or Docker is down. Run: docker pull $anh"
  exit 1
}
for tag in dkp-c52b:ok; do
  if nhan=$(docker image inspect "$tag" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null); then
    [ "$nhan" = c52b ] || { echo "Giữ $tag vì thiếu nhãn / Foreign image: $tag"; exit 1; }
  fi
done
mkdir ctx
printf '%s\n' 'north' > ctx/plan
printf '%s\n' 'day1' > ctx/stamp
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
COPY stamp /stamp
COPY plan /plan
RUN tr a-z A-Z < /plan > /route
CMD ["cat","/route","/stamp"]
EOF
