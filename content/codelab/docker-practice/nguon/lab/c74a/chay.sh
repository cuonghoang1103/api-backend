#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
docker volume create --label dkp.lab=c74a dkp-c74a-files
docker run -d --name dkp-c74a-app --read-only --tmpfs /tmp:size=8m -v dkp-c74a-files:/files alpine:3.20 sleep 1d
docker run -d --name dkp-c74a-pad --tmpfs /scratch:size=8m alpine:3.20 sleep 1d
docker exec dkp-c74a-pad sh -c 'echo draft > /scratch/page; echo plan > /plan'
} >&2
khoi doc
chay 'docker exec dkp-c74a-app touch /tmp/a'
chay 'docker exec dkp-c74a-app touch /files/a'
chay 'docker exec dkp-c74a-app touch /etc/a'
chay "docker inspect dkp-c74a-app -f '{{.HostConfig.Tmpfs}} {{range .Mounts}}{{.Type}} {{.Destination}}{{end}}'"
khoi doan
chay 'docker restart -t 1 dkp-c74a-pad'
chay 'docker exec dkp-c74a-pad ls /scratch | wc -l'
chay 'docker exec dkp-c74a-pad cat /plan'
im 'docker rm -f dkp-c74a-pad dkp-c74a-app'
im 'docker volume rm dkp-c74a-files'
hoc
