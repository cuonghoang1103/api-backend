#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir notes
printf 'FROM alpine:3.20\nUSER 1001\nRUN mkdir /var/lib/notes\nCMD ["ls", "/var/lib/notes"]\n' > notes/Dockerfile
} >&2
khoi loi
chay 'docker build --progress=plain -t dkp-c42b:notes notes 2>&1 | tail -12'
im 'bash setup.sh'
khoi truoc
chay 'docker run --rm dkp-c42b:old'
im 'bash cleanup.sh --yes'
hoc
