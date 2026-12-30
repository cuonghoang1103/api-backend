#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
echo sample | docker exec -i dkp-c74b-test sh -c 'umask 077; cat > /keys/token'
docker exec dkp-c74b-test cat /keys/token
docker diff dkp-c74b-test
