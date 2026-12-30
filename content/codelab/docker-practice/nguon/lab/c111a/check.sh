#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect dkp-c111a-batch --format "$1" 2>/dev/null; }
[ -n "$(xem '{{.Id}}')" ] || fail "Chưa có container dkp-c111a-batch" "There is no container dkp-c111a-batch yet"
[ "$(xem '{{.HostConfig.RestartPolicy.Name}}:{{.HostConfig.RestartPolicy.MaximumRetryCount}}')" = on-failure:3 ] || fail "Chính sách đang là: $(xem '{{.HostConfig.RestartPolicy.Name}}:{{.HostConfig.RestartPolicy.MaximumRetryCount}}')" "The policy is: $(xem '{{.HostConfig.RestartPolicy.Name}}:{{.HostConfig.RestartPolicy.MaximumRetryCount}}')"
for i in 1 2 3 4 5; do [ "$(xem '{{.State.Status}}')" = exited ] && break; sleep 1; done
[ "$(xem '{{.State.Status}} {{.State.ExitCode}}')" = 'exited 7' ] || fail "Trạng thái đang là: $(xem '{{.State.Status}} {{.State.ExitCode}}')" "The state is: $(xem '{{.State.Status}} {{.State.ExitCode}}')"
luot=$(docker logs dkp-c111a-batch 2>/dev/null | grep -cx convert)
[ "$luot" = 4 ] || fail "Trong log có $luot lượt chạy, phải là 4" "The log shows $luot runs, it must be 4"
echo "status $(xem '{{.State.Status}}'), exit code $(xem '{{.State.ExitCode}}'), runs in the log $luot"
echo ĐẠT
