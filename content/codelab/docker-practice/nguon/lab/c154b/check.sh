#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
b64=$(awk '$1 == "password:" { print $2 }' secret.yaml)
grep -q '^data:' secret.yaml && [ -n "$b64" ] || fail "secret.yaml phải giữ khoá password dưới data" "secret.yaml has to keep the key password under data"
printf %s "$b64" | base64 -d >/dev/null 2>&1 || fail "password không phải base64 hợp lệ" "password is not valid base64"
ra=$(bash pod.sh 2>&1) || fail "Vẫn chưa đăng nhập được: $(printf '%s' "$ra" | tail -1)" "The login still fails: $(printf '%s' "$ra" | tail -1)"
docker run --rm --name dkp-c154b-old --label dkp.lab=c154b --network dkp-c154b-net -e PGPASSWORD=demo-only postgres:17-alpine psql -h dkp-c154b-db -U postgres -Atc 'select 1' >/dev/null 2>&1 || fail "Đừng đổi mật khẩu của Postgres, chỗ sai nằm ở Secret" "Do not change the password of Postgres, the fault is in the Secret"
echo "$ra"
echo ĐẠT
