#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
docker volume create --label dkp.lab=c74a dkp-c74a-store
docker run --label dkp.lab=c74a --name dkp-c74a-view -d --read-only --tmpfs /tmp:size=8m -v dkp-c74a-store:/store alpine:3.20 sleep 1d
docker run --label dkp.lab=c74a --name dkp-c74a-pad -d --tmpfs /tmp:size=8m alpine:3.20 sleep 1d
docker exec dkp-c74a-pad sh -c 'echo a >/tmp/a; echo b >/b'
khoi doc
chay 'docker inspect dkp-c74a-view -f '\''read-only={{.HostConfig.ReadonlyRootfs}} {{.HostConfig.Tmpfs}} {{range .Mounts}}{{.Type}} {{.Destination}} {{.RW}}{{end}}'\'''
khoi doan
chay 'docker restart dkp-c74a-pad'
chay 'docker exec dkp-c74a-pad ls /tmp'
chay 'docker exec dkp-c74a-pad cat /b'
im 'docker rm -f dkp-c74a-pad dkp-c74a-view'
im 'docker volume rm dkp-c74a-store'
hoc
