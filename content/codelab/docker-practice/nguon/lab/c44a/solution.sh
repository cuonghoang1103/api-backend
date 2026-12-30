#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
ARG ISSUE=1
RUN echo "$ISSUE" > /issue
ENV DISPLAY=desk
CMD ["sh","-c","cat /issue; echo \"$DISPLAY\""]
EOF
docker build --progress=plain --label dkp.lab=c44a -t dkp-c44a:ok --build-arg ISSUE=8 ctx
docker run --rm --pull=never --name dkp-c44a-run --label dkp.lab=c44a dkp-c44a:ok
docker run --rm --pull=never --name dkp-c44a-run --label dkp.lab=c44a -e DISPLAY=hall dkp-c44a:ok
