#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c51a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c51a" "There is no image $1 with the label dkp.lab=c51a yet"; }
co dkp-c51a:old; co dkp-c51a:new
cu=$(docker run --rm dkp-c51a:old) moi=$(docker run --rm dkp-c51a:new)
[ "$(head -1 <<< "$cu")" = "$(head -1 <<< "$moi")" ] || fail "Stage catalog đã chạy lại, giờ của nó phải giữ nguyên" "The stage catalog ran again, its time must stay the same"
[ "$(tail -1 <<< "$cu")" != "$(tail -1 <<< "$moi")" ] || fail "Dấu giờ của stage stamp vẫn là giờ cũ" "The time of the stage stamp is still the old one"
printf 'dkp-c51a:old\n%s\ndkp-c51a:new\n%s\n' "$cu" "$moi"
echo ĐẠT
