#!/usr/bin/env bash
set -eu
moi=$(printf %s demo-only | base64)
awk -v moi="$moi" '$1 == "password:" { print "  password: " moi; next } { print }' secret.yaml > moi.yaml && cat moi.yaml > secret.yaml && rm moi.yaml
bash pod.sh
