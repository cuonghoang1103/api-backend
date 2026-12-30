#!/usr/bin/env bash
set -eu
source "$(dirname "$0")/../_chay.sh"
mkdir -p probe
docker run --label dkp.lab=c73b --name dkp-c73b-probe -d -v "$PWD/probe:/out:ro" alpine:3.20 sleep 1d
khoi loi
chay 'docker exec dkp-c73b-probe touch /out/day'
chay 'docker inspect dkp-c73b-probe -f '\''{{range .Mounts}}RW={{.RW}}{{end}}'\'''
im 'docker rm -f dkp-c73b-probe'
hoc
