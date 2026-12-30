#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
docker volume create --label dkp.lab=c72a dkp-c72a-queue
docker run --name dkp-c72a-worker -v dkp-c72a-queue:/queue alpine:3.20 true
} >&2
khoi doc
im 'docker volume create --label dkp.lab=c72a dkp-c72a-photos'
chay "docker volume inspect dkp-c72a-photos -f '{{.Driver}} {{.Scope}} {{.Mountpoint}}'"
khoi doan
chay 'docker volume ls -q --filter name=dkp-c72a-queue --filter dangling=true | wc -l'
im 'docker rm dkp-c72a-worker'
chay 'docker volume ls -q --filter name=dkp-c72a-queue --filter dangling=true | wc -l'
im 'docker volume rm dkp-c72a-photos dkp-c72a-queue'
hoc
