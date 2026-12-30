#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
COPY dict /dict
RUN --mount=type=cache,id=dkp-c57b,target=/store if ! cmp -s /dict /store/word; then cp /dict /store/word; fi; cp /store/word /out
ARG JOB
LABEL job=$JOB
CMD ["cat","/out"]
EOF
docker build --progress=plain --label dkp.lab=c57b -t dkp-c57b:ok --build-arg JOB=one ctx
docker build --progress=plain --label dkp.lab=c57b -t dkp-c57b:ok --build-arg JOB=two ctx
printf '%s\n' 'green' > ctx/dict
docker build --progress=plain --label dkp.lab=c57b -t dkp-c57b:ok --build-arg JOB=two ctx
docker run --rm --pull=never --name dkp-c57b-run --label dkp.lab=c57b dkp-c57b:ok
