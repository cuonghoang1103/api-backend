#!/usr/bin/env bash
set -eu
docker exec dkp-c142a-cache redis-cli get plan
docker exec dkp-c142a-cache redis-cli set plan evening EX 3600
docker exec dkp-c142a-cache redis-cli ttl plan
