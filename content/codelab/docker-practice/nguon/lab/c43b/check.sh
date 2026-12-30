#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c43b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c43b" "There is no image $1 with the label dkp.lab=c43b yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c43b -t dkp-c43b:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c43b:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r worker .thu
co dkp-c43b:ok
mac=$(docker run --rm dkp-c43b:ok 2>/dev/null)
[ "$mac" = "default job" ] || fail "stdout của lượt chạy trơn phải chỉ có default job, đang là: $mac" "A plain run must write only default job to stdout, now: $mac"
docker run --rm dkp-c43b:ok 2>&1 >/dev/null | grep -q starting || fail "Câu starting phải ra stderr" "The line starting must go to stderr"
cach=$(docker run --rm dkp-c43b:ok printf '<%s>' "two pages" one 2>/dev/null)
[ "$cach" = "<two pages><one>" ] || fail "Tham số có dấu cách bị tách: $cach" "An argument with a space is split: $cach"
pid=$(docker run --rm dkp-c43b:ok sh -c 'echo $$' 2>/dev/null)
[ "$pid" = 1 ] || fail "Lệnh của người dùng đang là tiến trình số $pid, phải là 1. Script chưa trao chỗ của nó" "The command runs as process $pid, it must be 1. The script does not hand over its place"
: > .thu/job.conf
dung .thu > .thu/log || fail "Bản dựng thử bị lỗi" "The test build fails"
if docker run --rm dkp-c43b:thu >/dev/null 2>&1; then fail "job.conf trống mà container vẫn chạy như thường" "With an empty job.conf the container still runs"; fi
echo "stdout: $mac"
echo "arguments: $cach"
echo "process number of the command: $pid"
echo ĐẠT
