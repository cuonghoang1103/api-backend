#!/usr/bin/env bash
set -u
fail() { echo "CHƯA ĐẠT · $1"; echo "Not yet  · $2"; exit 1; }
docker compose -f compose.yaml -f prod.yaml up -d >/dev/null 2>&1 || fail "docker compose với hai tệp không lên được" "docker compose with the two files does not come up"
muon='proxy: memory=67108864 restart=unless-stopped log=10mx3
api: memory=268435456 restart=unless-stopped log=10mx3
cache: memory=134217728 restart=unless-stopped log=10mx3'
ra=$(bash look.sh)
if [ "$ra" != "$muon" ]; then
  sai=$(printf '%s\n' "$ra" | while IFS= read -r d; do printf '%s\n' "$muon" | grep -qxF "$d" || { printf '%s' "$d"; break; }; done)
  fail "Docker đang áp dụng: $sai" "Docker applies: $sai"
fi
cp prod.yaml prod.cu; [ "$(grep -c 'max-size' prod.yaml)" = 1 ] || { rm prod.cu; fail "max-size chỉ nên viết một lần rồi dùng lại" "max-size should be written once and reused"; }; rm prod.cu
[ "$(docker compose config --format json | grep -cE '"(restart|mem_limit|logging)"')" = 0 ] || fail "compose.yaml không được dính thiết lập của máy chủ" "compose.yaml must not contain settings for the server"
printf '%s\n' "$ra"
echo ĐẠT
