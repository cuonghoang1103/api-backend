#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
docker volume create --label dkp.lab=c75a dkp-c75a-record
docker run --label dkp.lab=c75a --name dkp-c75a-src -d -v dkp-c75a-record:/data alpine:3.20 sleep 1d
docker exec dkp-c75a-src sh -c 'echo x >/data/record; echo y >/data/list; echo 1 >/data/.index'
docker rm -f dkp-c75a-src
docker run --label dkp.lab=c75a --name dkp-c75a-src -d -v dkp-c75a-record:/data:ro alpine:3.20 sleep 1d
khoi doc
chay 'docker exec dkp-c75a-src sh -c '\''cd /data && tar -czf /tmp/a.tgz * && tar -tzf /tmp/a.tgz'\'''
chay 'docker exec dkp-c75a-src sh -c '\''tar -C /data -czf /tmp/b.tgz . && tar -tzf /tmp/b.tgz'\'''
khoi doan
chay 'docker exec dkp-c75a-src cat /data/record > raw'
chay 'docker exec -t dkp-c75a-src cat /data/record > tty'
chay 'wc -c raw tty'
im 'docker rm -f dkp-c75a-src'
im 'docker volume rm dkp-c75a-record'
hoc
