#!/usr/bin/env bash
set -eu
cat > ctx/check-engine <<'EOF'
#!/bin/sh
set -e
ls /lib/ld-musl-* >/dev/null
test -f /engine/musl
test ! -e /engine/debian
echo ok
EOF
cat > ctx/Dockerfile <<'EOF'
FROM alpine:3.20
RUN mkdir /engine && touch /engine/musl
COPY check-engine /check
CMD ["sh","/check"]
EOF
docker build --progress=plain --label dkp.lab=c62b -t dkp-c62b:ok ctx
docker run --rm --pull=never --name dkp-c62b-run --label dkp.lab=c62b dkp-c62b:ok
