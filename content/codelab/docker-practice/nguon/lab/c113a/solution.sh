#!/usr/bin/env bash
set -eu
sed 's|--log-driver json-file|--log-driver json-file --log-opt max-size=1m --log-opt max-file=2|g' write.sh > edited
cat edited > write.sh
bash write.sh
docker logs dkp-c113a-writer | sed -n '1p;$p'
