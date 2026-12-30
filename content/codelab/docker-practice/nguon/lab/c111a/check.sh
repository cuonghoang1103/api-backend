#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
docker inspect dkp-c111a-batch -f '{{.RestartCount}} {{.State.Status}} {{.State.ExitCode}} {{.HostConfig.RestartPolicy.MaximumRetryCount}}' | grep -x '3 exited 7 3' || fail "Cần ba lượt thử lại và mã 7" "Need three retries and exit 7"
[ "$(docker logs dkp-c111a-batch | grep -cx convert)" = 4 ] || fail "Cần bốn lượt" "Need four attempts"
echo ĐẠT
