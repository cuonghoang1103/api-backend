#!/usr/bin/env bash
set -eu
docker build --network=none --pull=false --label dkp.lab=c104a -t dkp-c104a:new --build-arg NEXT_PUBLIC_API_URL=https://new.example .
docker run --label dkp.lab=c104a --pull=never --memory 128m --cpus 0.5 --name dkp-c104a-test --rm -e NEXT_PUBLIC_API_URL=https://other.example dkp-c104a:new
