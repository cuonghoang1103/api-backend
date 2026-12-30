#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
docker network inspect dkp-c81a-net dkp-c81a-side -f '{{range .Containers}}{{.Name}}{{end}}'
docker network connect dkp-c81a-net dkp-c81a-reader
docker exec dkp-c81a-reader getent hosts dkp-c81a-book
