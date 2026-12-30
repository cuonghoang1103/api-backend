#!/usr/bin/env bash
set -eu
docker exec -i dkp-c74b-app sh -c 'umask 077; cat > /keys/token' < sample.key
docker exec dkp-c74b-app ls -l /keys/token
docker diff dkp-c74b-app
