#!/usr/bin/env bash
set -eu
docker exec dkp-c14-lan cat /tmp/banner.txt
docker run -d --name dkp-c14-minh --label dkp.lab=c14 alpine:3.20 sleep 1d
docker exec dkp-c14-minh sh -c 'echo "Buy 2 get 1" > /tmp/banner.txt'
docker exec dkp-c14-minh cat /tmp/banner.txt
docker exec dkp-c14-lan cat /tmp/banner.txt
