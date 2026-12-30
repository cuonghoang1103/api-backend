#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
xem() { docker container inspect dkp-c122b-fixed --format "$1" 2>/dev/null; }
[ -n "$(xem '{{.Id}}')" ] || fail "Chưa có container dkp-c122b-fixed" "There is no container dkp-c122b-fixed yet"
[ "$(xem '{{range .Mounts}}{{.Type}} {{.Destination}} {{.RW}}{{end}}')" = 'bind /rates.txt false' ] || fail "Chỗ gắn đang là: $(xem '{{range .Mounts}}{{.Type}} {{.Destination}} {{.RW}}{{end}}')" "The mount is: $(xem '{{range .Mounts}}{{.Type}} {{.Destination}} {{.RW}}{{end}}')"
[ "$(docker logs dkp-c122b-fixed 2>&1)" = 'box 260' ] || fail "Lượt mới in ra: $(docker logs dkp-c122b-fixed 2>&1)" "The new run prints: $(docker logs dkp-c122b-fixed 2>&1)"
[ ! -e rate.txt ] || fail "Thư mục rate.txt Docker tạo nhầm vẫn còn" "The folder rate.txt that Docker made by mistake is still there"
docker inspect dkp-c122b-fixed -f '{{range .Mounts}}{{.Destination}}{{end}} is read-only and holds:'
docker logs dkp-c122b-fixed
echo ĐẠT
