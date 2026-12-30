#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
khoi thua
chay 'docker run --rm --name dkp-c134a-disk --label dkp.lab=c134a alpine:3.20 sh -c "truncate -s 40G /tmp/disk.raw; dd if=/dev/urandom of=/tmp/disk.raw bs=1M count=6 conv=notrunc 2>/dev/null; ls -lh /tmp/disk.raw; du -h /tmp/disk.raw"'
hoc
im 'docker run --rm --name dkp-c134a-sweep2 --label dkp.lab=c134a -v "$PWD/src:/app" node:22-alpine sh -c "rmdir /app/cache || true"'
