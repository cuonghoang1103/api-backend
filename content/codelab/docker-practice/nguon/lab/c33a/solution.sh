#!/usr/bin/env bash
set -eu
docker tag dkp-c33a.example:5000/shpo/web:1.0 dkp-c33a.example:5000/shop/web:1.0
docker image rm dkp-c33a.example:5000/shpo/web:1.0
docker images --filter 'reference=dkp-c33a.example:5000/*/*'
