#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect dkp-c64b-job --format "$1" 2>/dev/null; }
xem '{{.Name}}' >/dev/null || fail "Không thấy container dkp-c64b-job" "The container dkp-c64b-job is missing"
[ "$(xem '{{.HostConfig.ReadonlyRootfs}}')" = true ] || fail "Hệ thống tệp gốc vẫn ghi được, thiếu --read-only" "The root file system is writable, --read-only is missing"
tmp=$(xem '{{index .HostConfig.Tmpfs "/tmp"}}')
for co in noexec nosuid size=8m; do grep -q "$co" <<< "$tmp" || fail "tmpfs ở /tmp thiếu $co, đang có: ${tmp:-không có gì}" "The tmpfs on /tmp has no $co, it has: ${tmp:-nothing}"; done
[ "$(xem '{{.HostConfig.PidsLimit}}')" = 32 ] || fail "Giới hạn số tiến trình phải là 32" "The process limit must be 32"
[ "$(xem '{{.HostConfig.Memory}}')" = 67108864 ] || fail "Giới hạn RAM phải là 64m" "The memory limit must be 64m"
[ "$(xem '{{.State.ExitCode}}')" = 0 ] || { docker logs dkp-c64b-job; fail "Việc in thoát với mã $(xem '{{.State.ExitCode}}')" "The job exits with $(xem '{{.State.ExitCode}}')"; }
docker logs dkp-c64b-job
docker logs dkp-c64b-job 2>&1 | grep -q 'read-only' || fail "Thư mục chương trình vẫn ghi được" "The program folder is still writable"
echo "/tmp: $tmp"
echo ĐẠT
