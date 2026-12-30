#!/usr/bin/env bash
set -eu
grep -B 2 -A 6 'Cannot find module' failed.txt | head -12
docker build --label dkp.lab=c124a -q --target src -t dkp-c124a:src report
docker run --rm --name dkp-c124a-look --label dkp.lab=c124a dkp-c124a:src ls /app
sed 's|Totals|totals|' report/build.js > build.new && cat build.new > report/build.js
docker build --label dkp.lab=c124a -q -t dkp-c124a:final report
docker run --rm --name dkp-c124a-look --label dkp.lab=c124a dkp-c124a:final
