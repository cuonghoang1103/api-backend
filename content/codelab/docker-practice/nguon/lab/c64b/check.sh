#!/usr/bin/env bash
set -u
set -o pipefail
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
for anh in dkp-c64b:ok; do
  nhan=$(docker image inspect "$anh" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null) || fail "Chưa có ảnh $anh" "Missing image $anh"
  [ "$nhan" = c64b ] || fail "Sai nhãn $anh" "Wrong label on $anh"
done
[ "$(docker container inspect dkp-c64b-job --format '{{.HostConfig.ReadonlyRootfs}} {{.HostConfig.Memory}} {{.HostConfig.NanoCpus}} {{.HostConfig.PidsLimit}} {{.State.ExitCode}}')" = "true 67108864 500000000 32 0" ] || fail "Kiểm giới hạn và mã thoát" "Check limits and exit code"
[ "$(docker container inspect dkp-c64b-job --format '{{index .HostConfig.Tmpfs "/tmp"}}')" = "rw,noexec,nosuid,size=8m" ] || fail "Kiểm tmpfs" "Check tmpfs"
[ "$(docker logs dkp-c64b-job)" = "page" ] || fail "Chưa in trang" "Missing page"
[ "$(docker inspect dkp-c64b-job --format '{{index .Config.Labels "dkp.lab"}}')" = c64b ] || fail "Sai nhãn container" "Check container label"
echo ĐẠT
