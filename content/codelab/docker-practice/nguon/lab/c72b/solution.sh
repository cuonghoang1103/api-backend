#!/usr/bin/env bash
set -eu
docker inspect dkp-c72b-writer -f '{{range .Mounts}}{{.Name}}{{end}}'
docker run -d --name dkp-c72b-reader --label dkp.lab=c72b -v dkp-c72b-cargo:/in:ro alpine:3.20 sleep 1d
docker exec dkp-c72b-writer sh -c 'echo box2 >> /out/list'
docker exec dkp-c72b-reader cat /in/list
docker exec dkp-c72b-reader touch /in/test || true
