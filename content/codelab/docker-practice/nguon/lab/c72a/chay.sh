#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
docker volume create --label dkp.lab=c72a dkp-c72a-queue
docker run --label dkp.lab=c72a --name dkp-c72a-holder -v dkp-c72a-queue:/q alpine:3.20 true
khoi doc
im 'docker volume create --label dkp.lab=c72a dkp-c72a-desk'
chay 'docker volume inspect dkp-c72a-desk -f '\''{{.Name}} {{.Driver}} {{.Scope}} {{.Mountpoint}}'\'''
khoi doan
chay 'docker volume ls -q --filter name=dkp-c72a-queue --filter dangling=true'
chay 'docker volume ls -q --filter name=dkp-c72a-queue --filter dangling=false'
im 'docker rm dkp-c72a-holder'
im 'docker volume rm dkp-c72a-desk dkp-c72a-queue'
hoc
