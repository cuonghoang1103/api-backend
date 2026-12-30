#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { [ "$(docker image inspect "$1" --format '{{index .Config.Labels "dkp.lab"}}' 2>/dev/null)" = c47a ] || fail "Chưa có ảnh $1 mang nhãn dkp.lab=c47a" "There is no image $1 with the label dkp.lab=c47a yet"; }
# Dựng thử trên một bản sao, để không đụng tới thư mục của bạn / Test builds use a copy of your folder
dung() { docker build --progress=plain --label dkp.lab=c47a -t dkp-c47a:thu "$@" 2>&1; }
don() { rm -rf .thu; docker image rm dkp-c47a:thu >/dev/null 2>&1; }
trap don EXIT
rm -rf .thu; cp -r notice .thu
co dkp-c47a:ok
[ -z "$(docker run --rm dkp-c47a:ok find / -name price.html -not -path '/proc/*')" ] || fail "Bản nháp price.html vẫn nằm trong ảnh" "The draft price.html is still in the image"
[ "$(docker image inspect dkp-c47a:ok --format '{{index .Config.Labels "release"}}')" = preview ] || fail "Ảnh chưa có nhãn release=preview" "The image does not have the label release=preview"
printf 'FROM nginx:1.27-alpine\nCOPY . /ctx\n' > .thu/Dockerfile
dung .thu > .thu/log || fail "Bản dựng thử bị lỗi" "The test build fails"
[ -z "$(docker run --rm dkp-c47a:thu find /ctx -name price.html)" ] || fail "notice/.dockerignore chưa loại được drafts" "notice/.dockerignore does not keep drafts out yet"
xem() { docker container inspect dkp-c47a-web --format "$1" 2>/dev/null; }
[ "$(xem '{{.Config.Image}} {{.State.Running}}')" = "dkp-c47a:ok true" ] || fail "Container dkp-c47a-web chưa chạy từ ảnh dkp-c47a:ok" "The container dkp-c47a-web does not run from dkp-c47a:ok yet"
[ "$(xem '{{index .Config.Labels "dkp.lab"}}')" = c47a ] || fail "Container thiếu nhãn dkp.lab=c47a" "The container has no label dkp.lab=c47a"
for lan in 1 2 3 4 5 6; do khoe=$(xem '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}'); [ "$khoe" != starting ] || { sleep 1; continue; }; break; done
[ "$khoe" = healthy ] || fail "Tình trạng sức khoẻ đang là $khoe, phải là healthy" "The health state is $khoe, it must be healthy"
trang=$(curl -fsS -m 3 http://127.0.0.1:28471/) || fail "Máy bạn chưa mở được cổng 28471" "Your computer does not reach port 28471 yet"
[ "$trang" = "<h1>Version 3 is out</h1>" ] || fail "Trang chủ đang trả: $trang" "The page returns: $trang"
echo "$trang"
echo "health: $khoe"
echo ĐẠT
