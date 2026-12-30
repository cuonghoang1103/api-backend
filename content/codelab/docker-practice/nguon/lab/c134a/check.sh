#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ ! -e src/cache/part0.js ] || fail "Cache vẫn nằm trong src trên máy bạn, xoá src/cache rồi dựng lại" "The cache is still in src on your machine, delete src/cache and build again"
cp src/title.txt cu.txt
echo 'Check line' > src/title.txt
ra=$(docker compose run --rm -T build 2>/dev/null)
cat cu.txt > src/title.txt; rm cu.txt
case $ra in 'Check line'*) ;; *) fail "Sửa src/title.txt mà bước dựng không thấy" "The build does not see a change in src/title.txt" ;; esac
[ ! -e src/cache/part0.js ] || fail "Lượt dựng lại ghi cache vào src" "The build writes its cache into src again"
v=$(docker volume ls -q --filter label=dkp.lab=c134a)
[ -n "$v" ] || fail "Chưa có volume nào mang nhãn của bài" "There is no volume with the label of this lab"
so=$(docker run --rm --name dkp-c134a-count --label dkp.lab=c134a -v "$v:/c:ro" node:22-alpine sh -c 'ls /c | wc -l')
[ "$so" = 2000 ] || fail "Volume có $so tệp thay vì 2000" "The volume holds $so files, not 2000"
echo "$v holds $so files, src on the machine holds $(ls src | wc -l | tr -d ' ') entries"
echo ĐẠT
