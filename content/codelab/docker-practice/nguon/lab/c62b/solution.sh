#!/usr/bin/env bash
set -eu
cat > api/check-engine.sh <<'TXT'
#!/bin/sh
# exit 0: engine và libc của ảnh hợp nhau / engine and libc fit together
# exit 1: không hợp, hoặc thiếu engine / they do not, or there is no engine
set -eu
if ls /lib/ld-musl-* >/dev/null 2>&1; then can=linux-musl; else can=debian; fi
for tep in /engine/libquery_engine-*; do
  case $tep in
    /engine/libquery_engine-$can-*) echo "ok: $tep" ;;
    *) echo "this image needs $can, found $tep" >&2; exit 1 ;;
  esac
done
TXT
cat > api/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS build
RUN mkdir /engine && touch /engine/libquery_engine-debian-openssl-3.0.x.so.node

FROM alpine:3.20
COPY --from=build /engine /engine
COPY check-engine.sh /check-engine.sh
RUN sh /check-engine.sh
CMD ["ls", "/engine"]
DOCKER
docker build --label dkp.lab=c62b -t dkp-c62b:ok api || echo "Phép kiểm chặn đúng chỗ / the check stops it"
sed 's/debian-openssl/linux-musl-openssl/' api/Dockerfile > api/Dockerfile.new
mv api/Dockerfile.new api/Dockerfile
docker build --label dkp.lab=c62b -t dkp-c62b:ok api
docker run --rm dkp-c62b:ok
