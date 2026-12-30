#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c44b ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c44b" "There is no image $1 with the label dkp.lab=c44b yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c44b -t dkp-c44b:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c44b:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r gate .thu
co dkp-c44b:ok
[ "$(docker run --rm dkp-c44b:ok)" = approved ] || fail "Container phải in approved" "The container must print approved"
if docker history dkp-c44b:ok --no-trunc --format '{{.CreatedBy}}' | grep -q demo-permit; then fail "Mã duyệt vẫn nằm trong lịch sử ảnh" "The permit is still in the history of the image"; fi
if docker run --rm dkp-c44b:ok grep -rqs demo-permit /etc /home /root /run /srv /tmp /usr/local /var /status.txt; then fail "Mã duyệt vẫn nằm trong một tệp của ảnh" "The permit is still in a file of the image"; fi
if dung --no-cache .thu > .thu/log; then fail "Không đưa mã duyệt mà vẫn dựng xong" "The build succeeds without the permit"; fi
echo "history of dkp-c44b:old: $(docker history dkp-c44b:old --no-trunc --format '{{.CreatedBy}}' | grep -c demo-permit) lines with the permit"
echo "history of dkp-c44b:ok:  0 lines with the permit"
echo "build without --secret: refused"
echo ĐẠT
