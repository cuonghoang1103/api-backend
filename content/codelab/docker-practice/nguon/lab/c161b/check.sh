#!/usr/bin/env bash
set -eu
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet · $2"; exit 1; }
grep -Fxq -- 'node_modules' .dockerignore || fail 'Kiểm node_modules' 'Check node_modules'
grep -Fxq -- 'dist' .dockerignore || fail 'Kiểm dist' 'Check dist'
grep -Fxq -- '.env*' .dockerignore || fail 'Kiểm .env*' 'Check .env*'
grep -Fxq -- '!.env.example' .dockerignore || fail 'Kiểm !.env.example' 'Check !.env.example'
grep -Fxq -- '.git' .dockerignore || fail 'Kiểm .git' 'Check .git'
grep -Fxq -- 'Dockerfile*' .dockerignore || fail 'Kiểm Dockerfile*' 'Check Dockerfile*'
echo ĐẠT
