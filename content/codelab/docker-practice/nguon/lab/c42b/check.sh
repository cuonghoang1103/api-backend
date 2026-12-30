#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c42b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c42b" "There is no image $1 with the label dkp.lab=c42b yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c42b -t dkp-c42b:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c42b:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r orders .thu
co dkp-c42b:ok
[ "$(docker run --rm dkp-c42b:ok cat /orders.txt)" = "$(sort orders/orders.txt)" ] || fail "/orders.txt trong ảnh chưa có đủ ba đơn đã sắp" "/orders.txt in the image does not hold the three sorted orders yet"
docker run --rm dkp-c42b:ok
# Bỏ dòng COPY đi thì lượt dựng phải hỏng, không được báo xong / Without the COPY line the build must fail
sed '/^COPY/d' orders/Dockerfile > .thu/Dockerfile
if dung --no-cache .thu > .thu/log; then fail "Thiếu orders.txt mà vẫn dựng xong. Khối RUN chưa dừng khi có lỗi" "The build still succeeds without orders.txt. The RUN block does not stop at an error"; fi
echo "without orders.txt: $(grep -o 'exit code: [0-9]*' .thu/log | tail -1)"
echo ĐẠT
