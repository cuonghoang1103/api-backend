#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker inspect dkp-c72b-writer -f '{{range .Mounts}}{{.Name}}{{end}}'
docker exec dkp-c72b-writer cat /out/list
docker run --label dkp.lab=c72b --name dkp-c72b-reader -d -v dkp-c72b-load:/in:ro alpine:3.20 sleep 1d
docker exec dkp-c72b-writer sh -c 'echo box2 >> /out/list'
docker exec dkp-c72b-reader cat /in/list
