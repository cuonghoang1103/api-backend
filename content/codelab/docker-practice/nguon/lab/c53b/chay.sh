#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir index
printf 'moon\nbee\n' > index/words.txt
cat > index/Dockerfile <<'DOCKER'
FROM alpine:3.20
COPY words.txt /words.txt
RUN --mount=type=cache,id=dkp-c53b-index,target=/out \
    sort /words.txt > /out/index.txt && ls /out
CMD ["cat", "/out/index.txt"]
DOCKER
} >&2
khoi loi
chay 'cat index/Dockerfile'
chay "docker build --no-cache --progress=plain -t dkp-c53b:index index 2>&1 | grep -E '^#[0-9]+ [0-9.]+ [a-z]'"
chay 'docker run --rm dkp-c53b:index'
im 'docker image rm dkp-c53b:index'
im 'bash setup.sh'
khoi hong
chay "docker build --progress=plain -t dkp-c53b:ok visit 2>&1 | grep -E '^#[0-9]+ [0-9.]+ '"
im 'bash cleanup.sh --yes'
hoc
