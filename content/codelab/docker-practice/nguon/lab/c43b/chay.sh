#!/usr/bin/env bash
source "$(dirname "$0")/../_chay.sh"
{
mkdir report
printf '#!/bin/sh\r\necho "report ready"\r\n' > report/start.sh
printf 'FROM alpine:3.20\nCOPY --chmod=755 start.sh /start.sh\nCMD ["/start.sh"]\n' > report/Dockerfile
docker build -q -t dkp-c43b:report report
} >&2
khoi loi
chay 'docker run --rm dkp-c43b:report'
chay 'docker run --rm dkp-c43b:report ls -l /start.sh'
chay 'head -1 report/start.sh | od -c'
im 'docker image rm dkp-c43b:report'
im 'bash setup.sh'
khoi truoc
chay "docker run --rm dkp-c43b:old printf '<%s>' \"two pages\"; echo"
im 'bash cleanup.sh --yes'
hoc
