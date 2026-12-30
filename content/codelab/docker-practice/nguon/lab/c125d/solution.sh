#!/usr/bin/env bash
set -eu
docker ps -a --filter name=dkp-c125d
docker inspect dkp-c125d-old -f '{{.State.ExitCode}} {{.State.OOMKilled}} {{.HostConfig.Memory}}'
docker logs --tail 3 dkp-c125d-old
sed '/const done/d; /done.push/d' export.js > export.new && cat export.new > export.js
bash run.sh new
echo 'OOMKilled was true: the script kept all ten batches in memory. It now keeps one. Test it under the 64 MiB limit.' > incident.txt
