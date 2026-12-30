#!/usr/bin/env bash
set -eu
echo 42 > src/price.txt
docker restart dkp-c132a-price
docker logs dkp-c132a-price
