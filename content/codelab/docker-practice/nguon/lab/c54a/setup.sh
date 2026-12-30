#!/usr/bin/env bash
set -eu
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Missing image or Docker is down. Run: docker pull $anh"
  exit 1
}
for tag in dkp-c54a:ok; do
  if nhan=$(docker image inspect "$tag" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null); then
    [ "$nhan" = c54a ] || { echo "Giữ $tag vì thiếu nhãn / Foreign image: $tag"; exit 1; }
  fi
done
[ ! -e dkp-c54a-cache ] || { echo "Thư mục cache đã có / cache already exists"; exit 1; }
mkdir ctx
printf "%s\n" dkp.lab=c54a > dkp-c54a-owner
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
RUN echo label > /label
FROM alpine:3.20
COPY --from=0 /label /label
CMD ["cat","/label"]
EOF
