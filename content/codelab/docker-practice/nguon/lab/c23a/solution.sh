#!/usr/bin/env bash
set -eu
docker exec dkp-c23a-batch ls -l /app
docker cp dkp-c23a-batch:/app/orders.csv orders.csv
cat orders.csv
