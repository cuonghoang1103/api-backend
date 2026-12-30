#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
[ -f api/node_modules/engine/built-for ] && [ "$(cat api/node_modules/engine/built-for)" = darwin ] || fail "Giữ nguyên api/node_modules trên máy, đồng nghiệp còn dùng" "Leave api/node_modules on the laptop alone, it is still in use"
[ -f api/.env ] && [ -f api/.env.example ] || fail "Đừng xoá .env hay .env.example" "Do not delete .env or .env.example"
docker build -q --label dkp.lab=c161a -t dkp-c161a:api api >/dev/null 2>&1 || fail "docker build bị lỗi" "docker build fails"
ra=$(docker run --rm --name dkp-c161a-try --label dkp.lab=c161a dkp-c161a:api 2>&1) || fail "Chương trình báo: $ra" "The program says: $ra"
co=$(docker run --rm --name dkp-c161a-look --label dkp.lab=c161a dkp-c161a:api ls -A /app | tr '\n' ' ')
case " $co" in *' .env '*) fail "Trong ảnh có .env" ".env is in the image" ;; *' .git '*) fail "Trong ảnh có .git" ".git is in the image" ;; esac
case " $co" in *' .env.example '*) ;; *) fail "Trong ảnh thiếu .env.example" ".env.example is missing in the image" ;; esac
echo "$ra"
echo "/app: $co"
echo ĐẠT
