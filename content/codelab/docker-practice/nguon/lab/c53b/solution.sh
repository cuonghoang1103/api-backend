#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
RUN --mount=type=cache,id=dkp-c53b,target=/one echo hello > /one/word
RUN --mount=type=cache,id=dkp-c53b,target=/two cat /two/word > /out
CMD ["cat","/out"]
EOF
docker build --progress=plain --label dkp.lab=c53b -t dkp-c53b:ok --no-cache ctx
docker run --rm --pull=never --name dkp-c53b-run --label dkp.lab=c53b dkp-c53b:ok
