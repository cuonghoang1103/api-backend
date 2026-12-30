#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
co() { docker image inspect "dkp-c124a:$1" >/dev/null 2>&1; }
co src || fail "Chưa có ảnh dkp-c124a:src dựng tới tầng src" "There is no image dkp-c124a:src built up to the stage src"
co final || fail "Chưa có ảnh dkp-c124a:final" "There is no image dkp-c124a:final yet"
grep -q '^RUN node build.js' report/Dockerfile || fail "Dockerfile phải giữ dòng RUN node build.js" "The Dockerfile must keep the line RUN node build.js"
ra=$(docker run --rm --name dkp-c124a-try --label dkp.lab=c124a dkp-c124a:final)
[ "$ra" = 'sum 42' ] || fail "Ảnh in ra: $ra" "The image prints: $ra"
echo "dkp-c124a:final prints: $ra"
echo ĐẠT
