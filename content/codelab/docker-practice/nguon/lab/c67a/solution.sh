#!/usr/bin/env bash
set -eu
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20 AS prep
COPY prices /prices
RUN dd if=/dev/zero of=/fixture bs=1024 count=512 && sort /prices > /out
FROM prep AS test
COPY expected /expected
RUN cmp /expected /out
FROM alpine:3.20 AS prod
COPY --from=test --chown=10001:10001 /out /out
USER 10001:10001
CMD ["cat","/out"]
EOF
docker build --progress=plain --label dkp.lab=c67a -t dkp-c67a:test --target test ctx
docker build --progress=plain --label dkp.lab=c67a -t dkp-c67a:prod ctx
docker history dkp-c67a:test
docker history dkp-c67a:prod
docker run --rm --pull=never --name dkp-c67a-run --label dkp.lab=c67a --read-only --cap-drop=ALL dkp-c67a:prod
