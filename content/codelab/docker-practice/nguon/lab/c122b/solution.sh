#!/usr/bin/env bash
set -eu
docker logs dkp-c122b-old
ls -ld rate.txt rates.txt
sed 's|/rate.txt|/rates.txt|' run.sh > run.new && cat run.new > run.sh
docker rm dkp-c122b-old
rmdir rate.txt
bash run.sh fixed
