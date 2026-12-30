#!/usr/bin/env bash
set -eu
cat > cafe/Dockerfile <<'DOCKER'
FROM alpine:3.20 AS build
WORKDIR /src
COPY . .
RUN sh build.sh

FROM nginx:1.27-alpine
COPY --from=build /src/dist /usr/share/nginx/html
DOCKER
docker build --label dkp.lab=c45a -t dkp-c45a:ok cafe
docker run --rm dkp-c45a:ok ls -A /usr/share/nginx/html
