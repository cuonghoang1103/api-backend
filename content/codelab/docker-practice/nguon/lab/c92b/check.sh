#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
fail() { echo "CHƯA ĐẠT · $1"; exit 1; }

[ "$(docker inspect dkp-c92b-batch-1 -f '{{.HostConfig.RestartPolicy.Name}}')" = unless-stopped ] || fail 'Sai restart / Check restart'
[ "$(docker inspect dkp-c92b-batch-1 -f '{{.HostConfig.Memory}} {{.HostConfig.NanoCpus}}')" = '134217728 500000000' ] || fail 'Sai hạn mức / Check limits'
[ "$(cat limits.txt)" = '134217728 500000000' ] || fail 'Sai limits.txt / Check limits.txt'
echo ĐẠT
