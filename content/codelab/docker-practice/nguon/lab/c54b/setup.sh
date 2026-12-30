#!/usr/bin/env bash
set -eu
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Missing image or Docker is down. Run: docker pull $anh"
  exit 1
}
for tag in dkp-c54b:seed dkp-c54b:ok; do
  if nhan=$(docker image inspect "$tag" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null); then
    [ "$nhan" = c54b ] || { echo "Giữ $tag vì thiếu nhãn / Foreign image: $tag"; exit 1; }
  fi
done
[ ! -e dkp-c54b-cache ] || { echo "Thư mục cache đã có / cache already exists"; exit 1; }
mkdir ctx
printf "%s\n" dkp.lab=c54b > dkp-c54b-owner
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
RUN echo sheet > /sheet
CMD ["cat","/sheet"]
EOF
docker build --progress=plain --label dkp.lab=c54b -t dkp-c54b:seed --cache-to type=local,dest=dkp-c54b-cache,mode=max ctx
