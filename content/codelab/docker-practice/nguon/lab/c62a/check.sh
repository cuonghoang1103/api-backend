#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c62a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c62a" "There is no image $1 with the label dkp.lab=c62a yet"; }
co dkp-c62a:ok
ra=$(docker run --rm dkp-c62a:ok 2>&1)
[ "$ra" = "hello from an empty image" ] || fail "Ảnh đang trả: $ra" "The image answers: $ra"
tep=$(docker run --rm dkp-c62a:ok /busybox find / -type f -not -path '/proc/*' -not -path '/sys/*' -not -path '/dev/*' -not -path '/etc/*' -not -name .dockerenv | LC_ALL=C sort | paste -sd ' ' -)
grep -Eq '^/busybox /lib/ld-musl-[a-z0-9_]+\.so\.1$' <<< "$tep" || fail "Ngoài /busybox chỉ cần thêm một tệp trình nạp trong /lib, đang có: $tep" "Besides /busybox the image needs only the loader in /lib, now: $tep"
! grep -Eq 'x86_64|aarch64' mini/Dockerfile || fail "Đừng ghi cứng tên CPU trong Dockerfile, đồng nghiệp dùng máy khác sẽ hỏng" "Do not write the processor into the Dockerfile, it breaks on other machines"
echo "$ra"
echo "files: $tep"
docker images dkp-c62a:ok --format 'size: {{.Size}}'
echo ĐẠT
