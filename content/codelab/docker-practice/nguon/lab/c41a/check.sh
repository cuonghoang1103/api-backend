#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c41a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c41a" "There is no image $1 with the label dkp.lab=c41a yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c41a -t dkp-c41a:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c41a:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r work .thu
co dkp-c41a:ok
ra=$(docker run --rm dkp-c41a:ok 2>&1)
[ "$ra" = "tax 8%" ] || fail "Container phải in tax 8%, đang in: $ra" "The container must print tax 8%, it prints: $ra"
# Mức thuế đổi thì ảnh mới phải đổi theo / A new tax rate must reach a new image
echo 10 > .thu/shared/tax.txt
dung -f .thu/api/Dockerfile .thu > .thu/log || fail "Dựng từ thư mục work với -f work/api/Dockerfile chưa được. Xem lại các đường dẫn sau COPY" "The build from the folder work with -f work/api/Dockerfile fails. Look at the paths after COPY"
sau=$(docker run --rm dkp-c41a:thu)
[ "$sau" = "tax 10%" ] || fail "Đổi shared/tax.txt thành 10 mà ảnh mới vẫn in: $sau" "With 10 in shared/tax.txt a new image still prints: $sau"
echo "shared/tax.txt = 8  -> $ra"
echo "shared/tax.txt = 10 -> $sau"
echo ĐẠT
