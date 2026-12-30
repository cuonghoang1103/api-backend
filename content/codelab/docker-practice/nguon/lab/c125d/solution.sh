#!/usr/bin/env bash
set -eu
docker inspect dkp-c125d-old -f '{{.State.Status}} {{.State.ExitCode}} {{.State.OOMKilled}} {{.HostConfig.Memory}} {{.HostConfig.MemorySwap}}'
docker logs dkp-c125d-old
sed '/^const buffers=/d; /buffers.push(data)/d' export.js > edited
cat edited > export.js
bash retry.sh
docker logs dkp-c125d-new
cat > incident.txt <<'END_FILE'
OOMKilled=true. Bộ đệm bị giữ lại. Kiểm đủ 10 lô dưới trần 64 MiB.
Buffers retained. Test all ten batches at 64 MiB.
END_FILE
