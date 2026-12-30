#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
ban() { docker compose exec -T "$1" wget -qO- -T 2 http://127.0.0.1:8000/ 2>/dev/null; }
ra=$(bash watch.sh 7) || fail "roll.sh 7 kết thúc bằng lỗi, đọc roll.log" "roll.sh 7 ends with an error, read roll.log"
case $ra in *'failed: 0') ;; *) fail "Trong lúc đổi bản, khách thấy: $ra" "During the change the visitors got: $ra" ;; esac
[ "$(ban web1)$(ban web2)" = 'release 7release 7' ] || fail "web1 báo '$(ban web1)', web2 báo '$(ban web2)', đáng lẽ đều là 7" "web1 says '$(ban web1)', web2 says '$(ban web2)', both should be 7"
hong=$(bash watch.sh broken) && fail "Bản broken không bật được mà roll.sh vẫn báo thành công" "The release broken does not start, but roll.sh reports success"
[ "$(ban web2)" = 'release 7' ] || fail "web1 đã hỏng mà roll.sh vẫn đi tiếp sang web2" "web1 had failed, and roll.sh still went on to web2"
case $hong in *'failed: 0') ;; *) fail "Bản hỏng lọt ra tới khách: $hong" "The broken release reached the visitors: $hong" ;; esac
bash roll.sh 7 >/dev/null 2>&1; rm -f roll.log
echo "release 7: $ra"
echo "release broken: stopped at web1, web2 still on release 7"
echo ĐẠT
