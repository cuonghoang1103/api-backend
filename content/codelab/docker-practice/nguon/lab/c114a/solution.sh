#!/usr/bin/env bash
set -eu
cat > deploy.sh <<'END_FILE'
set -eu
old=$(cat deployed.txt)
case $1 in good|bad) ;; *) exit 2 ;; esac
if TAG=$1 docker compose --project-name dkp-c114a up -d --pull never --no-build --wait; then
  echo "$1" > deployed.txt
  exit 0
fi
TAG=$old docker compose --project-name dkp-c114a up -d --pull never --no-build --wait
echo restored > result.txt
exit 1
END_FILE
if bash deploy.sh bad; then exit 1; fi
