#!/usr/bin/env bash
set -eu
cat > judge.sh <<'TXT'
# bash judge.sh <bài nộp / submission>
docker run --rm --name dkp-c152b-judge --label dkp.lab=c152b \
  --network none \
  -u 1000:1000 --cap-drop ALL --security-opt no-new-privileges \
  --read-only --pids-limit 50 --memory 128m \
  -v "$PWD/in/$1:/code.js:ro" \
  node:22-alpine timeout 5 node /code.js
TXT
for x in sum snoop scribble crowd; do bash judge.sh "$x.js"; done
