#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
goc=http://127.0.0.1:28106
for i in 1 2 3 4 5; do trang=$(curl -s "$goc/"); [[ $trang == *'href="/api/info"'* ]] && break; sleep 1; done
[[ $trang == *'href="/api/info"'* ]] || fail "Liên kết trong trang vẫn dùng địa chỉ mà trình duyệt không tới được" "The link in the page still uses an address the browser cannot reach"
[[ $trang == *'answered 200'* ]] || fail "Máy chủ web không còn gọi được API" "The web server cannot call the API any more"
tin=$(curl -s -H 'Host: shop.example' -H 'X-Forwarded-For: 192.0.2.1' "$goc/api/info")
[[ $tin == *' | '* ]] || fail "Gọi /api/info qua nginx đang trả: $tin" "/api/info through nginx returns: $tin"
[[ $tin == 'shop.example | '* ]] || fail "API chưa nhận đúng tên miền khách gọi" "The API does not receive the host name the visitor used"
[[ $tin == *' | http | '* ]] || fail "API chưa nhận X-Forwarded-Proto" "The API does not receive X-Forwarded-Proto"
[[ $tin == *'| 192.0.2.1, '* ]] || fail "X-Forwarded-For phải giữ phần cũ và nối thêm địa chỉ bên gọi" "X-Forwarded-For must keep the old part and append the caller"
curl -sI "$goc/_next/static/teas.4f1c.js" | grep -qi 'immutable' || fail "Tệp trong /_next/static/ chưa được cache lâu" "Files in /_next/static/ are not cached for long yet"
! curl -sI "$goc/" | grep -qi 'immutable' || fail "Trang HTML vẫn bị cache một năm" "The HTML page is still cached for a year"
echo "$trang"
echo '/api/info   host, protocol and caller arrive'
echo '/_next/     cached for a year, the page is not'
echo ĐẠT
