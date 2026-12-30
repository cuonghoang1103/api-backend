#!/usr/bin/env bash
set -eu
anh=alpine:3.20
docker image inspect "$anh" >/dev/null 2>&1 || {
  echo "Thiếu ảnh hoặc Docker chưa bật. Hãy chạy: docker pull $anh"
  echo "Missing image or Docker is down. Run: docker pull $anh"
  exit 1
}
for tag in dkp-c57b:ok; do
  if nhan=$(docker image inspect "$tag" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null); then
    [ "$nhan" = c57b ] || { echo "Giữ $tag vì thiếu nhãn / Foreign image: $tag"; exit 1; }
  fi
done
mkdir ctx
printf '%s\n' 'blue' > ctx/dict
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
ARG JOB
COPY dict /dict
RUN --mount=type=cache,id=dkp-c57b,target=/store cp /dict /store/word
LABEL job=$JOB
CMD ["cat","/out"]
EOF
