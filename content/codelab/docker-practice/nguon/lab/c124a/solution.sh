#!/usr/bin/env bash
set -eu
bash inspect.sh
sed 's|Totals|totals|g' index.js > edited
cat edited > index.js
bash build.sh
