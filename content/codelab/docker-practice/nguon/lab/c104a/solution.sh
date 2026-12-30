#!/usr/bin/env bash
set -eu
docker build --label dkp.lab=c104a --build-arg NEXT_PUBLIC_API_URL=https://new.example -t dkp-c104a:new shop
docker run --rm dkp-c104a:new cat .next/static/page.js
