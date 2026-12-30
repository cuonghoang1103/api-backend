#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
docker volume create --label dkp.lab=c75a dkp-c75a-shop
docker run -d --name dkp-c75a-src -v dkp-c75a-shop:/data alpine:3.20 sleep 1d
docker exec dkp-c75a-src sh -c 'echo x > /data/list.csv; echo 1 > /data/.index; printf "a\nb\nc\n" > /data/dump.bin'
} >&2
khoi doc
chay "docker exec dkp-c75a-src sh -c 'cd /data && tar -czf /tmp/one.tgz * && tar -tzf /tmp/one.tgz'"
chay "docker exec dkp-c75a-src sh -c 'tar -C /data -czf /tmp/two.tgz . && tar -tzf /tmp/two.tgz'"
khoi doan
chay 'docker exec dkp-c75a-src cat /data/dump.bin > plain.bin'
chay 'docker exec -t dkp-c75a-src cat /data/dump.bin > tty.bin'
chay 'wc -c plain.bin tty.bin'
im 'docker rm -f dkp-c75a-src'
im 'docker volume rm dkp-c75a-shop'
hoc
