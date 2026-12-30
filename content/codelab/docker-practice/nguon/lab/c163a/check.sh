#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
dang() { curl -s -m 5 http://127.0.0.1:28165/seats; }
bash deploy.sh v1 >/dev/null 2>&1; sleep 1
bash deploy.sh v2 >/dev/null 2>&1 || fail "deploy.sh v2 kết thúc bằng lỗi, mà v2 là bản tốt" "deploy.sh v2 ends with an error, but v2 is a good release"
[ "$(dang)" = 'release v2' ] || fail "Sau khi lên v2, trang trả về: $(dang)" "After deploying v2 the page says: $(dang)"
for v in v3:'không bật được':'does not start' v4:'bật được nhưng trang của khách bị lỗi 500':'starts, but the page gives an error 500' v9:'không có ảnh':'has no image'; do
  tag=${v%%:*}; r=${v#*:}; truoc=$(docker inspect dkp-c163a-api-1 -f '{{.Id}}')
  if bash deploy.sh "$tag" >/dev/null 2>&1; then fail "$tag ${r%%:*}, vậy mà deploy.sh báo thành công" "$tag ${r#*:}, and yet deploy.sh reports success"; fi
  [ "$(dang)" = 'release v2' ] || fail "Sau khi $tag hỏng, trang trả về: $(dang)" "After $tag failed, the page says: $(dang)"
  [ "$(cat .env)" = TAG=v2 ] || fail "Sau khi $tag hỏng, .env ghi $(cat .env)" "After $tag failed, .env says $(cat .env)"
  [ "$tag" != v9 ] || [ "$(docker inspect dkp-c163a-api-1 -f '{{.Id}}')" = "$truoc" ] || fail "Không có ảnh v9 mà container đang chạy vẫn bị thay" "There is no image v9, and still the running container was replaced"
done
echo "v2 is up, v3 v4 v9 were refused, still running: $(dang)"
echo ĐẠT
