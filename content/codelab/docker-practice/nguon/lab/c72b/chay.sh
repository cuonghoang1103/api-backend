#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
docker volume create --label dkp.lab=c72b dkp-c72b-trial
docker run --name dkp-c72b-import -v dkp-c72b-trial:/data alpine:3.20 true
} >&2
khoi loi
chay 'docker volume rm dkp-c72b-trial'
chay 'docker ps --filter volume=dkp-c72b-trial'
chay "docker ps -a --filter volume=dkp-c72b-trial --format '{{.Names}} · {{.Status}}'"
im 'docker rm dkp-c72b-import'
im 'docker volume rm dkp-c72b-trial'
hoc
