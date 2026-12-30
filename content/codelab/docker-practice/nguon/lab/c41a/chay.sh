#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir -p shop/ops hall/calls
echo "latte 45000" > shop/price.txt
echo "latte 10000 (test)" > shop/ops/price.txt
printf 'FROM alpine:3.20\nCOPY price.txt /price.txt\nCMD ["cat", "/price.txt"]\n' > shop/ops/Dockerfile
head -c 60000000 /dev/urandom > hall/calls/2026.wav
echo "Welcome" > hall/greeting.txt
printf 'FROM alpine:3.20\nCOPY greeting.txt /greeting.txt\n' > hall/Dockerfile
} >&2
khoi doc
chay 'head shop/price.txt shop/ops/price.txt'
chay 'cat shop/ops/Dockerfile'
chay 'docker build -q -t dkp-c41a:menu -f shop/ops/Dockerfile shop'
chay 'docker run --rm dkp-c41a:menu'
khoi doan
chay 'du -sh hall/calls'
chay "docker build --progress=plain -t dkp-c41a:hall hall 2>&1 | grep 'transferring context'"
im 'bash setup.sh; true'
im 'docker image rm dkp-c41a:menu dkp-c41a:hall'
im 'bash setup.sh'
khoi hong
chay 'docker build -t dkp-c41a:ok work/api 2>&1 | tail -1'
im 'bash cleanup.sh --yes'
hoc
