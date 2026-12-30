#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
docker volume create --label dkp.lab=c72b dkp-c72b-tool
docker run --label dkp.lab=c72b --name dkp-c72b-job -v dkp-c72b-tool:/d alpine:3.20 true
khoi loi
chay 'docker volume rm dkp-c72b-tool'
chay 'docker ps -a --filter volume=dkp-c72b-tool --format '\''{{.Names}} {{.Status}}'\'''
im 'docker rm dkp-c72b-job'
im 'docker volume rm dkp-c72b-tool'
hoc
