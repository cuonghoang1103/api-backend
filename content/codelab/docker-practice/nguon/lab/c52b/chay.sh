#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir -p dict
printf 'moon\nbee\n' > dict/words.txt
cat > dict/Dockerfile <<'DOCKER'
FROM alpine:3.20
RUN --mount=type=bind,source=words.txt,target=/dict/words.txt \
    sort /dict/words.txt > /index.txt
CMD ["cat", "/index.txt", "/dict/words.txt"]
DOCKER
docker build -q -t dkp-c52b:dict dict
} >&2
khoi loi
chay 'cat dict/Dockerfile'
chay 'docker run --rm dkp-c52b:dict'
im 'docker image rm dkp-c52b:dict'
hoc
