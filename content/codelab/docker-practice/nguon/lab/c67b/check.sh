#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c67b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c67b" "There is no image $1 with the label dkp.lab=c67b yet"; }
co dkp-c67b:ok
chat="--read-only --cap-drop=ALL --security-opt no-new-privileges"
ra=$(docker run --rm $chat dkp-c67b:ok 2>&1)
[ "$ra" = 10001 ] || fail "Chạy với đủ ba cờ siết quyền phải in 10001, đang ra: $ra" "With the three flags it must print 10001, it prints: $ra"
[ "$(docker image inspect dkp-c67b:ok --format '{{index .Config.Labels "component"}}')" = busybox ] || fail "Ảnh chưa có nhãn component=busybox" "The image does not have the label component=busybox"
! grep -Eq 'x86_64|aarch64' checker/Dockerfile || fail "Đừng ghi cứng tên CPU trong Dockerfile" "Do not write the processor into the Dockerfile"
[ -s inventory.txt ] || fail "Chưa có inventory.txt" "inventory.txt is missing"
can="$(docker image inspect dkp-c67b:ok --format '{{.Id}}') busybox"
[ "$(cat inventory.txt)" = "$can" ] || fail "inventory.txt phải là một dòng: mã ảnh hiện tại, dấu cách, busybox. Dựng lại ảnh thì phải ghi lại tệp" "inventory.txt must be one line: the current image ID, a space, busybox. After a new build write it again"
echo "user: $ra"
echo "loader: $(docker run --rm $chat dkp-c67b:ok /busybox ls /lib)"
echo "inventory.txt matches the image"
echo ĐẠT
